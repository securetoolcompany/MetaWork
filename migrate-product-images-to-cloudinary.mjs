// scripts/migrate-product-images-to-cloudinary.mjs
//
// Join chain:
//   export.xml  (WP product → dc:creator login → _thumbnail_id → wp:attachment_url)
//       ↓ login
//   users-export.json  (login → user_email)
//       ↓ email
//   MongoDB users  (email → _id)
//       ↓ normalised title / description
//   MongoDB products  → update thumbnailUrl, image, images[0], mockupImages[0]
//
// Usage:
//   node --experimental-vm-modules scripts/migrate-product-images-to-cloudinary.mjs --dry-run
//   node --experimental-vm-modules scripts/migrate-product-images-to-cloudinary.mjs --limit=10
//   node --experimental-vm-modules scripts/migrate-product-images-to-cloudinary.mjs
//
// Required files in project root: export.xml, users-export.json
// Required env: MONGODB_URI, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { XMLParser } from 'fast-xml-parser';
import { MongoClient } from 'mongodb';
import { v2 as cloudinary } from 'cloudinary';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

// Load .env.local first, then .env as fallback
dotenv.config({ path: path.join(ROOT, '.env.local') });
dotenv.config({ path: path.join(ROOT, '.env') });

// ── CLI args ────────────────────────────────────────────────────
const args     = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const limitArg = args.find(a => a.startsWith('--limit='));
const limit    = limitArg ? parseInt(limitArg.split('=')[1]) : null;
const xmlArg   = args.find(a => a.startsWith('--xml='));
const usersArg = args.find(a => a.startsWith('--users='));
const XML_PATH   = xmlArg   ? xmlArg.split('=')[1]   : path.join(ROOT, 'export.xml');
const USERS_PATH = usersArg ? usersArg.split('=')[1] : path.join(ROOT, 'users-export.json');

// ── Cloudinary ──────────────────────────────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const stats = { total: 0, migrated: 0, skipped: 0, failed: 0, errors: [] };

// ── Helpers ─────────────────────────────────────────────────────
function normalise(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function stripHtml(str) {
  if (!str) return '';
  return str.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function downloadBuffer(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'MetaWork-migrator/1.0', 'Accept': 'image/*' },
    timeout: 20000,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
  return res.buffer();
}

async function uploadToCloudinary(buffer, publicId) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { public_id: publicId, resource_type: 'image', overwrite: false },
      (err, result) => err ? reject(err) : resolve(result.secure_url)
    );
    stream.end(buffer);
  });
}

// ── Step 1: Parse XML ───────────────────────────────────────────
function parseXml(xmlPath) {
  console.log(`📄 Parsing XML: ${xmlPath}`);
  const raw = fs.readFileSync(xmlPath, 'utf8');

  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    cdataPropName: '__cdata',
    isArray: (name) => ['item', 'wp:postmeta', 'category'].includes(name),
    parseTagValue: false,
  });

  const items = parser.parse(raw)?.rss?.channel?.item || [];
  const attachmentById = new Map();
  const wpProducts = [];

  for (const item of items) {
    const postType = item['wp:post_type']?.__cdata || item['wp:post_type'] || '';
    const status   = item['wp:status']?.__cdata   || item['wp:status']   || '';

    if (postType === 'attachment') {
      const id  = String(item['wp:post_id'] || '');
      const url = item['wp:attachment_url']?.__cdata || item['wp:attachment_url'] || '';
      if (id && url) attachmentById.set(id, url);
      continue;
    }

    if (postType !== 'product' || status === 'trash') continue;

    const title       = item.title?.__cdata || item.title || '';
    const description = item['content:encoded']?.__cdata || '';
    const creator     = item['dc:creator']?.__cdata || item['dc:creator'] || '';
    const metaArr     = Array.isArray(item['wp:postmeta']) ? item['wp:postmeta'] : [];

    let thumbnailId = null;
    const galleryIds = [];

    for (const m of metaArr) {
      const key = m['wp:meta_key']?.__cdata   || m['wp:meta_key']   || '';
      const val = m['wp:meta_value']?.__cdata || m['wp:meta_value'] || '';
      if (key === '_thumbnail_id') thumbnailId = String(val);
      if (key === '_product_image_gallery') {
        String(val).split(',').map(s => s.trim()).filter(Boolean).forEach(id => galleryIds.push(id));
      }
    }

    wpProducts.push({
      title,
      description: stripHtml(description),
      creator,
      thumbnailId,
      galleryIds
    });
  }

  console.log(`  ✅ ${wpProducts.length} WP products, ${attachmentById.size} attachments\n`);
  return { wpProducts, attachmentById };
}

// ── Step 2: Load users-export.json ──────────────────────────────
function loadWpUsers(usersPath) {
  console.log(`👤 Loading WP users: ${usersPath}`);
  const raw = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
  const arr = Array.isArray(raw) ? raw : (raw.users || raw.data || Object.values(raw));
  const loginToEmail = new Map();
  for (const u of arr) {
    const login = u.user_login || u.login || u.username || '';
    const email = u.user_email || u.email || '';
    if (login && email) loginToEmail.set(login.toLowerCase(), email.toLowerCase());
  }
  console.log(`  ✅ ${loginToEmail.size} WP login→email mappings\n`);
  return loginToEmail;
}

// ── Step 3: MongoDB lookups ──────────────────────────────────────
async function loadMongoData(db) {
  console.log('🍃 Loading MongoDB...');
  const users = await db.collection('users').find({}, { projection: { email: 1 } }).toArray();
  const emailToMongoId = new Map();
  for (const u of users) {
    if (u.email) emailToMongoId.set(u.email.toLowerCase(), u._id.toString());
  }

  const allProducts = await db.collection('products').find({}).toArray();
  const titleIndex  = new Map();
  for (const p of allProducts) {
    const key = normalise(p.name || p.title || '');
    if (key && !titleIndex.has(key)) titleIndex.set(key, p);
  }

  console.log(`  ✅ ${emailToMongoId.size} users, ${allProducts.length} products\n`);
  return { emailToMongoId, titleIndex, allProducts };
}

// ── Match WP product → MongoDB product ──────────────────────────
function findMongoProduct(wp, titleIndex, allProducts) {
  const normTitle = normalise(wp.title);

  // 1. Exact title match
  if (normTitle && titleIndex.has(normTitle)) return titleIndex.get(normTitle);

  // 2. Partial title match (either direction)
  if (normTitle) {
    for (const [key, p] of titleIndex) {
      if (key.includes(normTitle) || normTitle.includes(key)) return p;
    }
  }

  // 3. Description snippet match (first 60 chars)
  const descSnippet = normalise(wp.description).slice(0, 60);
  if (descSnippet.length > 10) {
    for (const p of allProducts) {
      if (normalise(p.description || '').includes(descSnippet)) return p;
    }
  }

  return null;
}

// ── Main migration ───────────────────────────────────────────────
async function migrate(db) {
  const { wpProducts, attachmentById } = parseXml(XML_PATH);
  const loginToEmail = loadWpUsers(USERS_PATH);
  const { emailToMongoId, titleIndex, allProducts } = await loadMongoData(db);

  const productsCol = db.collection('products');
  const candidates  = limit ? wpProducts.slice(0, limit) : wpProducts;
  stats.total = candidates.length;

  console.log(`🚀 Processing ${stats.total} WP products${isDryRun ? ' [DRY RUN]' : ''}...\n`);

  for (let i = 0; i < candidates.length; i++) {
    const wp = candidates[i];
    console.log(`[${i + 1}/${candidates.length}] "${wp.title}"`);

    // Resolve image URL from XML attachments
    let imageUrl = wp.thumbnailId ? attachmentById.get(wp.thumbnailId) || null : null;
    if (!imageUrl && wp.galleryIds.length) imageUrl = attachmentById.get(wp.galleryIds[0]) || null;

    if (!imageUrl) {
      console.log(`  ⚠️  No attachment URL found — skipping\n`);
      stats.skipped++;
      stats.errors.push({ wp: wp.title, reason: 'no_image_url', creator: wp.creator });
      continue;
    }

    // Resolve WP login → email → MongoDB _id
    const email   = loginToEmail.get(wp.creator.toLowerCase()) || null;
    const mongoId = email ? emailToMongoId.get(email) || null : null;

    if (!mongoId) {
      console.log(`  ⚠️  "${wp.creator}" → email="${email}" → no mongoId — skipping\n`);
      stats.skipped++;
      stats.errors.push({ wp: wp.title, reason: 'no_mongo_user', creator: wp.creator, email });
      continue;
    }

    // Find matching MongoDB product by title/description
    const mongoProduct = findMongoProduct(wp, titleIndex, allProducts);

    if (!mongoProduct) {
      console.log(`  ⚠️  No matching MongoDB product — skipping\n`);
      stats.skipped++;
      stats.errors.push({ wp: wp.title, reason: 'no_mongo_product', creator: wp.creator, mongoId });
      continue;
    }

    const printfulId      = mongoProduct.printfulProductId || mongoProduct.legacyProductId || mongoProduct._id.toString();
    const cloudinaryPubId = `MetaWork/users/${mongoId}/products/mockups/${printfulId}/mockup_0`;

    console.log(`  👤 ${wp.creator} → ${email} → ${mongoId}`);
    console.log(`  📦 Mongo: "${mongoProduct.name || mongoProduct.title}"`);
    console.log(`  🖼️  VPS:  ${imageUrl}`);
    console.log(`  ☁️  Path: ${cloudinaryPubId}`);

    if (isDryRun) {
      console.log(`  [DRY RUN] Would upload + update DB\n`);
      stats.migrated++;
      continue;
    }

    try {
      // Skip if already on Cloudinary
      const existing = mongoProduct.thumbnailUrl || (mongoProduct.mockupImages || [])[0] || '';
      if (existing.includes('cloudinary.com')) {
        console.log(`  ✅ Already on Cloudinary — skipping\n`);
        stats.skipped++;
        continue;
      }

      console.log(`  📥 Downloading...`);
      const buffer = await downloadBuffer(imageUrl);

      console.log(`  ⬆️  Uploading to Cloudinary...`);
      const secureUrl = await uploadToCloudinary(buffer, cloudinaryPubId);
      console.log(`  ✅ ${secureUrl}`);

      await productsCol.updateOne(
        { _id: mongoProduct._id },
        { $set: {
            thumbnailUrl:       secureUrl,
            image:              secureUrl,
            'images.0':         secureUrl,
            'mockupImages.0':   secureUrl,
        }}
      );
      console.log(`  💾 DB updated\n`);
      stats.migrated++;

    } catch (err) {
      stats.failed++;
      stats.errors.push({ wp: wp.title, reason: 'upload_error', error: err.message, imageUrl });
      console.error(`  ❌ ${err.message}\n`);
    }

    // Rate limit — don't hammer VPS or Cloudinary
    await new Promise(r => setTimeout(r, 300));
  }

  // ── Summary ──────────────────────────────────────────────────
  console.log('='.repeat(60));
  console.log(`✅ Migrated: ${stats.migrated}  ⚠️ Skipped: ${stats.skipped}  ❌ Failed: ${stats.failed}`);

  if (stats.errors.length) {
    const errFile = path.join(__dirname, 'migrate-errors.json');
    fs.writeFileSync(errFile, JSON.stringify(stats.errors, null, 2));
    console.log(`📋 ${stats.errors.length} issues written to scripts/migrate-errors.json`);
  }

  if (isDryRun) console.log('\n⚠️  DRY RUN — no changes made');
  console.log('='.repeat(60) + '\n');
}

// ── Entry point ──────────────────────────────────────────────────
async function main() {
  const missing = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET', 'MONGODB_URI']
    .filter(k => !process.env[k]);
  if (missing.length) {
    console.error(`❌ Missing: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (!fs.existsSync(XML_PATH)) {
    console.error(`❌ XML not found: ${XML_PATH}\n   Export from WP Admin → Tools → Export → All content`);
    process.exit(1);
  }
  if (!fs.existsSync(USERS_PATH)) {
    console.error(`❌ users-export.json not found: ${USERS_PATH}\n   Run: node scripts/extract-users.cjs`);
    process.exit(1);
  }

  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB\n');
    await migrate(client.db(process.env.DB_NAME || undefined));
  } catch (err) {
    console.error('❌ Fatal:', err);
    process.exit(1);
  } finally {
    await client.close();
    console.log('👋 Disconnected from MongoDB');
  }
}

main();
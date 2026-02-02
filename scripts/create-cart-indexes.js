/**
 * MongoDB Index Creation Script for Cart System
 * 
 * Run this script once to create the necessary indexes for optimal cart performance.
 * 
 * Usage:
 *   node scripts/create-cart-indexes.js
 * 
 * Or via package.json script:
 *   yarn create-cart-indexes
 */

const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'metawork_db';

async function createCartIndexes() {
  const client = new MongoClient(uri);
  
  try {
    console.log('🔗 Connecting to MongoDB...');
    await client.connect();
    
    const db = client.db(dbName);
    const collection = db.collection('carts');
    
    console.log('📊 Creating indexes for carts collection...');
    
    // Index on userId for fast lookup of user carts
    await collection.createIndex(
      { userId: 1 },
      { 
        name: 'idx_userId',
        background: true,
        sparse: true // Only index documents that have userId
      }
    );
    console.log('  ✅ Created index: idx_userId');
    
    // Index on sessionId for fast lookup of guest carts
    await collection.createIndex(
      { sessionId: 1 },
      { 
        name: 'idx_sessionId',
        background: true,
        sparse: true // Only index documents that have sessionId
      }
    );
    console.log('  ✅ Created index: idx_sessionId');
    
    // TTL index on expiresAt for automatic cleanup of expired guest carts
    await collection.createIndex(
      { expiresAt: 1 },
      { 
        name: 'idx_expiresAt_ttl',
        expireAfterSeconds: 0, // MongoDB will use the expiresAt value directly
        background: true
      }
    );
    console.log('  ✅ Created TTL index: idx_expiresAt_ttl');
    
    // Compound index for efficient item lookups within cart
    await collection.createIndex(
      { userId: 1, 'items.productId': 1, 'items.variationId': 1 },
      { 
        name: 'idx_user_items',
        background: true,
        sparse: true
      }
    );
    console.log('  ✅ Created compound index: idx_user_items');
    
    await collection.createIndex(
      { sessionId: 1, 'items.productId': 1, 'items.variationId': 1 },
      { 
        name: 'idx_session_items',
        background: true,
        sparse: true
      }
    );
    console.log('  ✅ Created compound index: idx_session_items');
    
    // List all indexes
    console.log('\n📋 Current indexes on carts collection:');
    const indexes = await collection.indexes();
    indexes.forEach(index => {
      console.log(`  - ${index.name}: ${JSON.stringify(index.key)}`);
    });
    
    console.log('\n✅ All cart indexes created successfully!');
    
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run if called directly
if (require.main === module) {
  createCartIndexes();
}

module.exports = { createCartIndexes };

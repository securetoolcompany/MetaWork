import { NextResponse } from 'next/server';
import { connectToDatabase, normalizeIds } from '@/lib/mongodb';

export async function GET() {
  try {
    const { db } = await connectToDatabase();

    // 1. Fetch source data
    // Note: We still fetch products/ipAssets for the other "Shop By" tabs
    const [products, usersWithAisles, ipAssets] = await Promise.all([
      db.collection('products').find({ isDraft: { $ne: true } }).toArray(),
      db.collection('users').find({ aisleSettings: { $exists: true } }).toArray(),
      db.collection('ip_assets').find({}).toArray()
    ]);

    // 2. Map Users into Aisles using the "aisleSections" snapshots
    const formattedUserAisles = usersWithAisles.map(user => {
      const settings = user.aisleSettings || {};
      
      // Extract all items pinned by the user in their sections
      const allPinnedItems = (settings.aisleSections || []).flatMap(section => section.items || []);
      
      // Separate by the 'itemType' field seen in your inspection results
      const aisleProducts = allPinnedItems.filter(item => item.itemType === 'products');
      const aisleIPs = allPinnedItems.filter(item => item.itemType === 'ip');

      // Prepare 3 random items for the modal gallery
      const randomProducts = [...aisleProducts].sort(() => 0.5 - Math.random()).slice(0, 3);
      const randomIPs = [...aisleIPs].sort(() => 0.5 - Math.random()).slice(0, 3);

      return {
        id: user._id.toString(),
        type: 'aisle',
        username: user.username,
        displayName: settings.title || user.profile?.displayName || user.name || user.username,
        bio: settings.description || user.bio || '',
        headerImage: settings.heroImage || user.banner,
        avatar: settings.logo || user.avatar,
        aisleSettings: settings,
        
        // Feed these to the CreatorCard stats
        totalProducts: aisleProducts.length,
        totalIPAssets: aisleIPs.length,

        // Feed these to the AisleDetailDialog gallery
        featuredProduct: settings.featuredItemData || null,
        galleryProducts: randomProducts.map(p => ({
          id: p.id,
          name: p.title,
          image: p.imageUrl,
          price: p.price
        })),
        galleryIPs: randomIPs.map(ip => ({
          id: ip.id,
          title: ip.title,
          image: ip.imageUrl
        })),
        
        source: 'user_collection'
      };
    });

    const normalizedData = [
      ...normalizeIds(products).map(p => ({ ...p, type: 'product' })),
      ...formattedUserAisles,
      ...normalizeIds(ipAssets).map(i => ({ ...i, type: 'ip' }))
    ];

    return NextResponse.json(normalizedData);
  } catch (error) {
    console.error("❌ SHOWROOM API ERROR:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
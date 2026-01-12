import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const uri = process.env.MONGODB_URI;
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db('metawork_db');
    const collection = db.collection('blank_product');

    const rawProducts = await collection.find({ isActive: true }).toArray();

    const products = rawProducts.map((p) => {
      const variants = p.variants || [];

      const fallbackImage =
        p.printfulImage ||
        p.printfulThumbnail ||
        variants[0]?.image ||
        variants[0]?.files?.[0]?.preview_url ||
        '';

      const derivedColors =
        p.availableColors?.length
          ? p.availableColors
          : [...new Set(variants.map((v) => v.color).filter(Boolean))];

      return {
        ...p,
        printfulImage: p.printfulImage || fallbackImage,
        thumbnailUrl: p.thumbnailUrl || p.printfulImage || fallbackImage,
        description: p.description || 'No description available.',
        availableColors: derivedColors,
      };
    });

    return NextResponse.json(
      { success: true, products },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      },
    );
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await client.close();
  }
}
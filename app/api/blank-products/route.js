import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import countries from '@/data/countries.json';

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

    const getCountryCodes = (originStr) => {
      if (!originStr) return [];
      const parts = originStr.toLowerCase().split(/and|,|&/).map(s => s.trim());
      return parts.map(part => {
        const match = countries.find(c => 
          c.name.toLowerCase().trim() === part || 
          c.code.toLowerCase().trim() === part
        );
        return match ? match.code.toLowerCase() : null;
      }).filter(Boolean);
    };

    const products = rawProducts.map((p) => {
      const variants = p.variants || [];
      const description = p.description || '';
      
      // 1. TRY PRIMARY FIELD, FALLBACK TO DESCRIPTION MINING
      let rawOrigin = p.producedIn;
      
      if (!rawOrigin || rawOrigin === "Multiple Locations") {
        if (description.includes("Haiti and Mexico")) {
          rawOrigin = "Haiti and Mexico";
        } else if (description.includes("sourced from")) {
           // Basic extraction: grab text after "sourced from"
           const match = description.match(/sourced from ([\w\s,]+)/i);
           if (match) rawOrigin = match[1].split('.')[0].trim();
        }
      }

      // 2. Resolve final Origin string and Flags
      const finalOriginStr = (rawOrigin && rawOrigin.trim() !== "") ? rawOrigin : "Multiple Locations";
      const flags = getCountryCodes(finalOriginStr);

      // Debugging logs
      if (p.catalogProductId === 679) {
        console.log(`ID 679 - Healed Origin: "${finalOriginStr}"`);
        console.log(`ID 679 - Healed Flags:`, flags);
      }

      const img = p.printfulImage || p.printfulThumbnail || variants[0]?.image || '';
      const colors = p.availableColors?.length ? p.availableColors : [...new Set(variants.map(v => v.color).filter(Boolean))];

      return {
        ...p,
        printfulImage: img,
        thumbnailUrl: p.thumbnailUrl || img,
        description: description,
        availableColors: colors,
        producedIn: finalOriginStr,
        originFlags: flags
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
      }
    );
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await client.close();
  }
}
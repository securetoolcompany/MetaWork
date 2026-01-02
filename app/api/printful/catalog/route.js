import { NextResponse } from 'next/server';

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_BASE_URL = 'https://api.printful.com';

// Curated list of product categories to show
const CURATED_PRODUCT_IDS = [
  // T-Shirts
  71,   // Unisex Staple T-Shirt
  145,  // Women's Relaxed T-Shirt
  380,  // Unisex Premium T-Shirt
  // Hoodies
  146,  // Unisex Heavy Blend Hoodie
  320,  // Unisex Pullover Hoodie
  // Hats
  312,  // Trucker Cap
  506,  // Snapback Hat
  // Mugs
  19,   // Ceramic Mug 11oz
  281,  // Enamel Mug
  // Posters
  1,    // Enhanced Matte Paper Poster
  171,  // Premium Luster Photo Paper Poster
  // Phone Cases
  56,   // iPhone Case
  233,  // Samsung Case
  // Bags
  83,   // Tote Bag
  // Stickers
  358,  // Kiss Cut Stickers
];

/**
 * GET /api/printful/catalog
 * Fetch curated Printful products for the blank catalog picker
 * Accessible by anonymous AND authenticated users
 */
export async function GET(request) {
  try {
    // Get query params for filtering
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const fetchAll = searchParams.get('all') === 'true';

    // Fetch all products from Printful
    const response = await fetch(`${PRINTFUL_BASE_URL}/products`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Printful API Error:', response.status, errorText);
      return NextResponse.json(
        { error: 'Failed to fetch Printful catalog', details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    let products = data.result || [];

    // If not fetching all, filter to curated products
    if (!fetchAll) {
      products = products.filter(p => CURATED_PRODUCT_IDS.includes(p.id));
    }

    // Apply category filter
    if (category) {
      products = products.filter(p => 
        p.type_name?.toLowerCase().includes(category.toLowerCase()) ||
        p.main_category_id?.toString() === category
      );
    }

    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      products = products.filter(p =>
        p.title?.toLowerCase().includes(searchLower) ||
        p.type_name?.toLowerCase().includes(searchLower)
      );
    }

    // Map to a compact response format
    const catalogProducts = products.map(product => ({
      catalogProductId: product.id,
      name: product.title || product.type_name,
      thumbnailUrl: product.image || product.thumbnail_url,
      mainCategory: product.type_name,
      type: product.type_name,
      variantCount: product.variant_count || 0,
      isAccessory: product.is_accessory || false,
      avgPrice: product.avg_price || null,
      techSpecs: product.tech_specs || null,
      description: product.description || ''
    }));

    // Get unique categories for filtering UI
    const categories = [...new Set(products.map(p => p.type_name).filter(Boolean))];

    return NextResponse.json({
      success: true,
      products: catalogProducts,
      categories,
      totalCount: catalogProducts.length
    });

  } catch (error) {
    console.error('Catalog API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

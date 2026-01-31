import { getDatabase } from '@/lib/mongodb';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const ownerUsername = searchParams.get('owner');
  
  try {
    const db = await getDatabase();
    
    const query = ownerUsername 
      ? { ownerUsername } 
      : {};
    
    const ipAssets = await db.collection('ip_assets')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();
    
    return Response.json({ 
      success: true, 
      ipAssets 
    });
  } catch (error) {
    console.error('Error fetching IP assets:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
}

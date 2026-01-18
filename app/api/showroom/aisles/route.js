import { getDatabase } from '@/lib/mongodb';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    
    const db = await getDatabase();
    
    // Build filter
    const filter = {
      isActive: true
    };
    
    if (query) {
      filter.$or = [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ];
    }
    
    // Fetch aisles
    const aisles = await db.collection('aisles')
      .find(filter)
      .toArray();
    
    // Populate with user data
    const aislesWithUsers = await Promise.all(
      aisles.map(async (aisle) => {
        const user = await db.collection('users').findOne({ id: aisle.userId });
        return { ...aisle, user };
      })
    );
    
    return Response.json({ aisles: aislesWithUsers });
  } catch (error) {
    console.error('Error fetching aisles:', error);
    return Response.json(
      { error: 'Failed to fetch aisles', details: error.message },
      { status: 500 }
    );
  }
}

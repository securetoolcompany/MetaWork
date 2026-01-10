import { NextResponse } from 'next/server';

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_BASE_URL = 'https://api.printful.com';

/**
 * GET /api/printful/generate-mockup?taskId=...
 * v2 Status Polling using query parameter ID
 */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get('taskId');

    if (!taskId) {
      return NextResponse.json({ error: 'Missing taskId' }, { status: 400 });
    }

    // Corrected Path: v2 uses query param for task retrieval
    const response = await fetch(`${PRINTFUL_BASE_URL}/v2/mockup-tasks?id=${taskId}`, {
      headers: { 'Authorization': `Bearer ${PRINTFUL_API_KEY}` },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch v2 task status from Printful');
    }

    const data = await response.json();
    
    // v2 returns a list in data.data; we need the first (only) match
    const task = data.data?.[0];

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    if (task.status === 'completed') {
      // Corrected extraction: use catalog_variant_mockups
      const variantMockups = task.catalog_variant_mockups || [];
      const mockupUrl = variantMockups[0]?.mockup_url || variantMockups[0]?.extra?.[0]?.url;
      
      return NextResponse.json({
        success: true,
        status: 'completed',
        mockupUrl
      });
    }

    // Returns 'pending' or 'failed'
    return NextResponse.json({
      success: true,
      status: task.status,
      message: task.status === 'pending' ? 'Mockup is still processing.' : 'Generation failed.'
    });

  } catch (error) {
    console.error('[MOCKUP v2 STATUS ERROR]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
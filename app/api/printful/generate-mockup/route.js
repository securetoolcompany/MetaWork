import { NextResponse } from 'next/server';

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_BASE_URL = 'https://api.printful.com';

/**
 * GET /api/printful/generate-mockup?taskId=...
 * Non-blocking status check for a specific mockup task.
 */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get('taskId');

    if (!taskId) {
      return NextResponse.json({ error: 'Missing taskId' }, { status: 400 });
    }

    const pollResponse = await fetch(`${PRINTFUL_BASE_URL}/mockup-generator/task?task_key=${taskId}`, {
      headers: { 'Authorization': `Bearer ${PRINTFUL_API_KEY}` },
    });

    const pollData = await pollResponse.json();
    const result = pollData.result;

    if (result.status === 'completed') {
      const mockups = result.mockups || [];
      const mockupUrl = mockups[0]?.mockup_url || mockups[0]?.extra?.[0]?.url;
      
      return NextResponse.json({
        success: true,
        status: 'completed',
        mockupUrl
      });
    }

    return NextResponse.json({
      success: true,
      status: result.status, // 'pending' or 'generating'
      message: 'Mockup is still processing.'
    });

  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
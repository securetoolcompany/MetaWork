import { NextResponse } from 'next/server';

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_BASE_URL = 'https://api.printful.com';

/**
 * POST /api/printful/generate-mockup
 * Body: { templateId: string, productId: number }
 * * This route triggers the Printful Mockup Generator and waits for the result.
 */
export async function POST(req) {
  try {
    const { templateId, productId } = await req.json();

    if (!templateId || !productId) {
      return NextResponse.json({ error: 'Missing templateId or productId' }, { status: 400 });
    }

    // 1. Create the Mockup Generation Task
    // Reference:
    const createTaskResponse = await fetch(`${PRINTFUL_BASE_URL}/mockup-generator/create-task/${productId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: templateId,
        format: 'jpg', // High-quality compressed format
      }),
    });

    if (!createTaskResponse.ok) {
      const errorData = await createTaskResponse.text();
      throw new Error(`Printful Task Error: ${errorData}`);
    }

    const { result: taskResult } = await createTaskResponse.json();
    const taskId = taskResult.task_key;

    // 2. Poll for the Result
    // Mockup generation is not instant. We poll until the status is 'completed'.
    let mockupUrl = null;
    let attempts = 0;
    const maxAttempts = 10; // Fail after ~20 seconds

    while (!mockupUrl && attempts < maxAttempts) {
      // Wait 2 seconds between polls
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      const pollResponse = await fetch(`${PRINTFUL_BASE_URL}/mockup-generator/task?task_key=${taskId}`, {
        headers: { 'Authorization': `Bearer ${PRINTFUL_API_KEY}` },
      });

      const pollData = await pollResponse.json();
      const status = pollData.result.status;

      if (status === 'completed') {
        // Find the first available high-resolution mockup
        const mockups = pollData.result.mockups || [];
        mockupUrl = mockups[0]?.extra?.find(m => m.option === 'default')?.url || mockups[0]?.mockup_url;
        break;
      } else if (status === 'failed') {
        throw new Error('Printful mockup generation failed.');
      }

      attempts++;
    }

    if (!mockupUrl) {
      throw new Error('Timeout: Mockup generation took too long.');
    }

    return NextResponse.json({
      success: true,
      mockupUrl: mockupUrl,
      taskId: taskId
    });

  } catch (error) {
    console.error('[MOCKUP GEN ERROR]:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
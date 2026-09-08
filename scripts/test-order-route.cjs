// scripts/test-order-route.cjs

require('dotenv').config({ path: '.env.local' });
const fetchModule = require('node-fetch');
const fetch = fetchModule.default;

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_STORE_ID = process.env.PRINTFUL_STORE_ID;

// Large (L) Flaming Tiger variant id
const FLAMING_TIGER_LARGE_VARIANT_ID = 16843;

// Use a real design file URL for the front print.
// Replace this with the actual art file you want printed, not just a mockup if you have one.
const FLAMING_TIGER_FRONT_URL =
  process.env.FLAMING_TIGER_FRONT_URL ||
  'https://res.cloudinary.com/dplnacuyy/image/upload/v1783548514/MetaWork/users/6976ba9474b6ffa77d502a25/mockups/vqx0a7ul5c7ydt8s4zu8.png';

async function callPrintful(endpoint, options = {}) {
  if (!PRINTFUL_API_KEY) {
    throw new Error('Missing PRINTFUL_API_KEY');
  }

  const url = `https://api.printful.com${endpoint}`;
  const res = await fetch(url, {
    method: options.method || 'POST',
    headers: {
      Authorization: `Bearer ${PRINTFUL_API_KEY}`,
      'Content-Type': 'application/json',
      ...(PRINTFUL_STORE_ID ? { 'X-PF-Store-Id': String(PRINTFUL_STORE_ID) } : {}),
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let json = null;
  try {
    json = await res.json();
  } catch (e) {
    // ignore
  }

  if (!res.ok) {
    console.error('[Printful order error]', res.status, json || await res.text());
    throw new Error(`Printful order error ${res.status}`);
  }

  return json;
}

async function main() {
  try {
    if (!PRINTFUL_API_KEY) {
      throw new Error('PRINTFUL_API_KEY is not set');
    }

    console.log('Creating Printful draft order for AP FLAMING TIGER (L)...');

    const orderPayload = {
      recipient: {
        name: process.env.TEST_ORDER_NAME || 'Test Order Recipient',
        address1: process.env.TEST_ORDER_ADDRESS1 || '123 Test Street',
        city: process.env.TEST_ORDER_CITY || 'Los Angeles',
        state_code: process.env.TEST_ORDER_STATE || 'CA',
        country_code: process.env.TEST_ORDER_COUNTRY || 'US',
        zip: process.env.TEST_ORDER_ZIP || '90001',
      },
      items: [
        {
          variant_id: FLAMING_TIGER_LARGE_VARIANT_ID,
          quantity: Number(process.env.TEST_ORDER_QTY || 1),
          options: [
            {
              id: 'stitch_color',
              value: 'white'
            }
          ],
          files: [
            {
              type: 'front',
              url: FLAMING_TIGER_FRONT_URL
            }
            // If you need back/sleeves:
            // { type: 'back', url: '<back art url>' },
            // { type: 'sleeve_right', url: '<right sleeve art url>' },
            // { type: 'sleeve_left', url: '<left sleeve art url>' }
          ]
        }
      ],
      confirm: false
    };

    console.log('Payload:', JSON.stringify(orderPayload, null, 2));

    const printfulResponse = await callPrintful('/orders', {
      method: 'POST',
      body: orderPayload,
    });

    console.log('✅ Created draft order:');
    console.log(JSON.stringify(printfulResponse, null, 2));
  } catch (err) {
    console.error('❌ Failed to create draft order:', err.message);
    process.exit(1);
  }
}

main();
import Stripe from 'stripe';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(req) {
  console.log('\n=============================================');
  console.log('[DEBUG] 🔵 WEBHOOK RECEIVED');
  
  const payload = await req.text();
  const sig = req.headers.get('stripe-signature');

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      payload,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
    console.log(`[DEBUG] ✅ Signature Verified! Event Type: ${event.type}`);
  } catch (err) {
    console.error(`[DEBUG] ❌ Signature Verification Failed:`, err.message);
    return NextResponse.json(
      { error: `Webhook Error: ${err.message}` },
      { status: 400 }
    );
  }

  if (event.type !== 'payment_intent.succeeded') {
    console.log(`[DEBUG] ⏭️ Ignoring event type: ${event.type}`);
    return NextResponse.json({ received: true });
  }

  const paymentIntent = event.data.object;
  const { order_id } = paymentIntent.metadata || {};
  console.log(`[DEBUG] 📦 Order ID from Stripe Metadata:`, order_id);

  try {
    const { db } = await connectToDatabase();

    // 1. Idempotency Check
    try {
      const webhookCheck = await db.collection('processed_webhooks').updateOne(
        { _id: event.id },
        {
          $setOnInsert: {
            processedAt: new Date(),
            type: event.type,
            orderId: order_id || null,
            paymentIntentId: paymentIntent.id,
          },
        },
        { upsert: true }
      );

      if (!webhookCheck.upsertedId) {
        console.log(`[DEBUG] 🛑 Webhook ${event.id} already processed. Halting.`);
        return NextResponse.json({ received: true });
      }
    } catch (e) {
      if (e?.code === 11000) {
        console.log(`[DEBUG] 🛑 Webhook ${event.id} duplicate race condition caught. Halting.`);
        return NextResponse.json({ received: true });
      }
      throw e;
    }

    if (!order_id) throw new Error('No order_id found in Stripe metadata');

    const orderData = await db.collection('orders').findOne({ _id: new ObjectId(order_id) });
    
    if (!orderData) {
      console.error(`[DEBUG] ❌ Order ${order_id} NOT FOUND in MongoDB!`);
      throw new Error('Order not found in database');
    }
    console.log(`[DEBUG] ✅ Order found in DB. Current status: ${orderData.status}`);

    if (orderData.status === 'paid') {
      console.log(`[DEBUG] 🛑 Order already marked paid. Halting.`);
      return NextResponse.json({ received: true });
    }

    // 2. Prepare items for Printful
    console.log(`[DEBUG] 🛒 Raw Cart Items from DB:`, JSON.stringify(orderData.items, null, 2));

    const printfulItems = (orderData.items || [])
      .filter((item) => item.sync_variant_id || item.printfulVariantId || item.variationId)
      .map((item) => ({
        //sync_variant_id: item.sync_variant_id || item.printfulVariantId || item.variationId,
        sync_variant_id: '5026369530',
        quantity: item.quantity,
      }));
      
    console.log(`[DEBUG] 👕 Mapped Printful Items:`, JSON.stringify(printfulItems, null, 2));

    let printfulOrderId = null;
    let fulfillmentStatus = 'failed';
    let printfulError = null;

    if (printfulItems.length === 0) {
      printfulError = 'Order paid, but no valid Printful sync_variant_id values were found.';
      console.error(`[DEBUG] ❌ ${printfulError}`);
    } else {
      const printfulPayload = {
        //confirm: true, 
        recipient: {
          name: orderData.shippingInfo?.name,
          email: orderData.email,
          address1: orderData.shippingInfo?.address1,
          city: orderData.shippingInfo?.city,
          state_code: orderData.shippingInfo?.state_code,
          country_code: orderData.shippingInfo?.country_code,
          zip: orderData.shippingInfo?.zip,
        },
        items: printfulItems,
      };

      console.log(`[DEBUG] 🚀 Sending to Printful...Payload:`, JSON.stringify(printfulPayload, null, 2));
      console.log(`[DEBUG] 🔍 Vercel sees Store ID:`, process.env.PRINTFUL_STORE_ID || 'UNDEFINED');
      try {
        const headers = {
          Authorization: `Bearer ${process.env.PRINTFUL_API_KEY}`,
          'Content-Type': 'application/json',
        };

        const storeId = process.env.PRINTFUL_STORE_ID;
        if (storeId) {
          headers['X-PF-Store-Id'] = storeId;
        }

        const apiUrl = storeId 
          ? `https://api.printful.com/orders?store_id=${storeId}` 
          : 'https://api.printful.com/orders';

        const pfRes = await fetch('https://api.printful.com/orders', {
          method: 'POST',
          headers,
          body: JSON.stringify(printfulPayload),
        });

        console.log(`[DEBUG] 📥 Printful Response Status: ${pfRes.status}`);

        if (pfRes.ok) {
          const pfData = await pfRes.json();
          printfulOrderId = pfData?.result?.id ?? null;
          fulfillmentStatus = 'awaiting_approval';
          console.log(`[DEBUG] ✅ Printful Order Created! ID: ${printfulOrderId}`);
        } else {
          fulfillmentStatus = 'failed';
          printfulError = await pfRes.text();
          console.error(`[DEBUG] ❌ Printful API Error: ${printfulError}`);
        }
      } catch (networkErr) {
        fulfillmentStatus = 'failed';
        printfulError = `Network error connecting to Printful: ${networkErr.message}`;
        console.error(`[DEBUG] ❌ ${printfulError}`);
      }
    }

    // 4. Update MongoDB
    console.log(`[DEBUG] 💾 Updating MongoDB Order Document...`);
    await db.collection('orders').updateOne(
      { _id: new ObjectId(order_id) },
      {
        $set: {
          status: 'paid',
          fulfillmentStatus,
          printfulError,
          stripePaymentId: paymentIntent.id,
          stripeTaxCalculationId: paymentIntent.metadata?.stripe_tax_calculation_id || null,
          printfulOrderId,
          paidAt: new Date(),
        },
      }
    );
    console.log(`[DEBUG] ✅ MongoDB Updated.`);

    // 5. Stripe Tax
    if (paymentIntent.metadata?.stripe_tax_calculation_id) {
      console.log(`[DEBUG] 💸 Recording Stripe Tax Transaction...`);
      try {
        const taxTx = await stripe.tax.transactions.createFromCalculation({
          calculation: paymentIntent.metadata.stripe_tax_calculation_id,
          reference: order_id, 
        });
        
        await db.collection('orders').updateOne(
          { _id: new ObjectId(order_id) },
          {
            $set: {
              stripeTaxTransactionId: taxTx.id,
              stripeTaxTransactionRecorded: true,
              stripeTaxTransactionError: null,
            },
          }
        );
        console.log(`[DEBUG] ✅ Stripe Tax transaction recorded.`);
      } catch (taxErr) {
        await db.collection('orders').updateOne(
          { _id: new ObjectId(order_id) },
          {
            $set: {
              stripeTaxTransactionRecorded: false,
              stripeTaxTransactionError: taxErr.message,
            },
          }
        );
        console.error(`[DEBUG] ❌ Failed to record tax transaction:`, taxErr.message);
      }
    }
    
    console.log(`[DEBUG] 🎉 WEBHOOK FINISHED SUCCESSFULLY.`);
    console.log('=============================================\n');

  } catch (error) {
    console.error(`[DEBUG] 💥 CATASTROPHIC WEBHOOK ERROR:`, error);
  }

  return NextResponse.json({ received: true });
}
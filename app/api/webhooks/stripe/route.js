import Stripe from 'stripe';
import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { distributeRoyalties } from '@/lib/algorand';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(req) {
  const payload = await req.text();
  const sig = req.headers.get('stripe-signature');

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      payload, 
      sig, 
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // 1. CHANGE: Listen for payment_intent.succeeded instead of checkout session
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    
    // Grab the metadata we attached in app/api/checkout/route.js
    const { customer_email, customer_name, order_id } = paymentIntent.metadata;

    try {
      const client = await clientPromise;
      const db = client.db('metawork');

      // 2. FETCH THE PENDING ORDER FROM DB
      // Note: You must ensure /api/checkout saves the cart items as a "pending" order 
      // in MongoDB and passes that ObjectId into the Stripe metadata as 'order_id'.
      // Stripe metadata is too small to hold an entire array of shopping cart items.
      /*
      const { ObjectId } = require('mongodb');
      const orderData = await db.collection('orders').findOne({ _id: new ObjectId(order_id) });
      */

      // --- MOCK DATA FOR TESTING PURPOSES ---
      // Replace this with your actual orderData from the DB fetch above
      const orderData = {
        orderNumber: paymentIntent.id.slice(-6).toUpperCase(), // e.g. "A7B9C2"
        items: [], // The products they bought
      };
      // -------------------------------------

      // 3. SEND ORDER TO PRINTFUL
      // We map the Stripe shipping data and your DB cart items to Printful's format
      const printfulPayload = {
        recipient: {
          name: customer_name || paymentIntent.shipping?.name,
          email: customer_email,
          address1: paymentIntent.shipping?.address?.line1,
          city: paymentIntent.shipping?.address?.city,
          state_code: paymentIntent.shipping?.address?.state,
          country_code: paymentIntent.shipping?.address?.country,
          zip: paymentIntent.shipping?.address?.postal_code,
        },
        // items: orderData.items.map(item => ({ sync_variant_id: item.printfulVariantId, quantity: item.quantity }))
        items: [] // Placeholder
      };

      let printfulOrderId = null;

      // UNCOMMENT THIS WHEN YOUR PRINTFUL API KEY IS READY
      /*
      const pfRes = await fetch('https://api.printful.com/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.PRINTFUL_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(printfulPayload)
      });
      
      if (pfRes.ok) {
        const pfData = await pfRes.json();
        printfulOrderId = pfData.result.id; // This is what the /track page needs!
      } else {
        console.error("Printful API Rejected Order:", await pfRes.text());
      }
      */

      // 4. SAVE COMPLETED ORDER TO MONGODB
      // This allows the /track page to actually find it!
      await db.collection('orders').updateOne(
        { orderNumber: orderData.orderNumber }, // If you generated a number earlier
        { 
          $set: {
            status: 'paid',
            stripePaymentId: paymentIntent.id,
            printfulOrderId: printfulOrderId || 'testing-12345',
            paidAt: new Date(),
          }
        },
        { upsert: true } // If no pending order existed, create it now
      );

      // 5. DISTRIBUTE ALGORAND ROYALTIES
      // Your existing royalty logic, using the parsed orderData
      await distributeRoyalties(orderData);

    } catch (error) {
      console.error("WEBHOOK FULFILLMENT ERROR:", error);
      // Important: Do not return a 500 error here if the payment succeeded.
      // If you do, Stripe will keep retrying and you might fulfill the order 5 times.
      // In production, send yourself an email or Slack alert if this catch block fires.
    }
  }

  return NextResponse.json({ received: true });
}
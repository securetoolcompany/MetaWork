import Stripe from 'stripe';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { distributeRoyalties } from '@/lib/algorand';
import { ObjectId } from 'mongodb'; // <-- Added this to query by ID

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

  // 1. Listen for successful custom checkout payments
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    
    // Grab the metadata we attached in app/api/checkout/route.js
    const { customer_email, customer_name, order_id } = paymentIntent.metadata;

    try {
      const { db } = await connectToDatabase();

      // 2. FETCH THE REAL PENDING ORDER FROM DB
      if (!order_id) throw new Error("No order_id found in Stripe metadata");
      
      const orderData = await db.collection('orders').findOne({ _id: new ObjectId(order_id) });
      if (!orderData) throw new Error("Order not found in database");

      // 3. SEND ORDER TO PRINTFUL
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
        // Map the real cart items to Printful's required format
        // Note: Ensure your cart items have the 'printfulVariantId' property 
        items: orderData.items.map(item => ({ 
          sync_variant_id: item.printfulVariantId || item.id, 
          quantity: item.quantity 
        }))
      };

      let printfulOrderId = null;

      // UNCOMMENT THIS ONCE YOUR PRINTFUL API KEY IS IN YOUR .ENV FILE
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
        printfulOrderId = pfData.result.id; // Saves the live tracking ID!
      } else {
        console.error("Printful API Rejected Order:", await pfRes.text());
      }
      */

      // 4. SAVE COMPLETED ORDER TO MONGODB
      // Update the pending order to 'paid' and attach the new Printful ID
      await db.collection('orders').updateOne(
        { _id: new ObjectId(order_id) }, 
        { 
          $set: {
            status: 'paid',
            stripePaymentId: paymentIntent.id,
            printfulOrderId: printfulOrderId || 'testing-12345',
            paidAt: new Date(),
          }
        }
      );

      // 5. DISTRIBUTE ALGORAND ROYALTIES
      // Now orderData.items actually contains the products with their IP owners!
      await distributeRoyalties(orderData);

    } catch (error) {
      console.error("WEBHOOK FULFILLMENT ERROR:", error);
      // We do not return a 500 error here. If we do, Stripe thinks the payment 
      // failed to record and will keep pinging this webhook for 3 days.
    }
  }

  return NextResponse.json({ received: true });
}
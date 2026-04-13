import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function POST(req) {
  try {
    const { email, orderNumber } = await req.json();

    if (!email || !orderNumber) {
      return NextResponse.json({ error: "Email and Order Number are required." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db('metawork'); // Make sure this matches your DB name

    // 1. Verify the order exists in your database and the email matches
    // Note: Adjust the field names if your DB uses different keys (e.g. 'order_id' instead of 'orderNumber')
    const order = await db.collection('orders').findOne({
      email: email.toLowerCase().trim(),
      orderNumber: orderNumber 
    });

    if (!order) {
      return NextResponse.json({ error: "We couldn't find an order matching that email and number." }, { status: 404 });
    }

    if (!order.printfulOrderId) {
      // If it hasn't been sent to Printful yet, it's still processing locally
      return NextResponse.json({ 
        orderNumber: order.orderNumber,
        status: "processing", 
        tracking: [],
        items: [] 
      });
    }

    // 2. Fetch live data from Printful using your API key
    const printfulRes = await fetch(`https://api.printful.com/orders/${order.printfulOrderId}`, {
      headers: {
        'Authorization': `Bearer ${process.env.PRINTFUL_ACCESS_TOKEN}`,
      },
    });

    const printfulData = await printfulRes.json();

    if (!printfulRes.ok) {
      console.error("Printful Error:", printfulData);
      return NextResponse.json({ error: "Could not connect to the fulfillment center." }, { status: 500 });
    }

    const pfOrder = printfulData.result;

    // 3. Extract the shipments array (this contains the FedEx/USPS links)
    const trackingInfo = pfOrder.shipments && pfOrder.shipments.length > 0
      ? pfOrder.shipments.map(s => ({
          carrier: s.carrier,
          trackingNumber: s.tracking_number,
          trackingUrl: s.tracking_url,
          shipDate: s.ship_date
        }))
      : [];

    // Return the cleaned data to the frontend
    return NextResponse.json({
      orderNumber: order.orderNumber,
      date: order.createdAt || pfOrder.created,
      status: pfOrder.status, // e.g., 'pending', 'inprocess', 'fulfilled'
      tracking: trackingInfo,
      items: pfOrder.items.map(item => ({
         name: item.name,
         quantity: item.quantity
      }))
    });

  } catch (error) {
    console.error("TRACKING API ERROR:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
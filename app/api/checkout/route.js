import Stripe from 'stripe';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(req) {
  try {
    const body = await req.json();
    const { items, shippingInfo, shippingCost, promoCode } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No items in cart" }, { status: 400 });
    }

    // 1. Calculate Base Subtotal & Discounts
    const itemsSubtotal = items.reduce((acc, item) => {
      return acc + (parseFloat(item.priceSnapshot || item.price) * item.quantity);
    }, 0);

    let discountAmount = 0;
    if (promoCode) {
      if (promoCode === 'SAVE10') discountAmount = 10.00;
      else if (promoCode === 'HALFOFF') discountAmount = itemsSubtotal * 0.5;
    }

    const discountedSubtotal = Math.max(itemsSubtotal - discountAmount, 0);
    const baseTotal = discountedSubtotal + parseFloat(shippingCost || 0);

    // 2. ASK STRIPE FOR THE EXACT TAX AMOUNT (International & Domestic)
    const taxCalculation = await stripe.tax.calculations.create({
      currency: 'usd',
      customer_details: {
        address: {
          line1: shippingInfo.address1,
          city: shippingInfo.city,
          state: shippingInfo.state_code,
          postal_code: shippingInfo.zip,
          country: shippingInfo.country_code, 
        },
        address_source: 'shipping',
      },
      line_items: [
        {
          amount: Math.round(baseTotal * 100), 
          reference: 'Cart Total',
          tax_behavior: 'exclusive',
        }
      ],
    });

    const finalAmountInCents = taxCalculation.amount_total;
    const exactTaxAmount = taxCalculation.tax_amount_exclusive / 100;

    // 3. CREATE PENDING ORDER IN MONGODB
    // FIX: Add parentheses to call the function and destructure 'db' from the result
    const { db } = await connectToDatabase(); 
    
    // Generate a clean 6-digit order number for the user
    const generatedOrderNumber = Math.floor(100000 + Math.random() * 900000).toString();
    
    const pendingOrder = {
      orderNumber: generatedOrderNumber,
      email: shippingInfo.email.toLowerCase().trim(),
      shippingInfo: shippingInfo,
      items: items, // Contains Printful IDs and Royalties for the webhook
      subtotal: itemsSubtotal,
      discount: discountAmount,
      shippingCost: parseFloat(shippingCost || 0),
      tax: exactTaxAmount,
      total: finalAmountInCents / 100,
      status: 'pending', // Webhook will change this to 'paid'
      createdAt: new Date(),
    };

    const insertResult = await db.collection('orders').insertOne(pendingOrder);
    const orderId = insertResult.insertedId.toString();

    // 4. CREATE THE PAYMENT INTENT
    const paymentIntent = await stripe.paymentIntents.create({
      amount: finalAmountInCents,
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
      metadata: {
        customer_email: shippingInfo.email,
        customer_name: shippingInfo.name,
        order_id: orderId, // Crucial: Gives the Webhook the DB reference
        shipping_country: shippingInfo.country_code,
        applied_promo: promoCode || 'none',
        discount_amount: discountAmount.toFixed(2),
        stripe_tax_calculation_id: taxCalculation.id, 
        tax_collected: exactTaxAmount.toFixed(2)
      },
    });

    // Return the secret to the frontend so it can render the card inputs safely
    return NextResponse.json({ 
      clientSecret: paymentIntent.client_secret,
      exactTax: exactTaxAmount,
      orderNumber: generatedOrderNumber
    });

  } catch (err) {
    console.error("STRIPE BACKEND ERROR:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
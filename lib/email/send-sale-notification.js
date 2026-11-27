import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const appUrl = () => process.env.NEXT_PUBLIC_APP_URL || 'https://metawork.tools';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export async function sendSaleNotificationEmail({ to, name, kind, itemTitle, amountText, orderId }) {
  const isLicense = kind === 'license';
  const subject = isLicense ? 'Your IP has been used!' : 'You have a sale!';
  const headline = isLicense ? 'Your IP has been licensed' : 'You made a sale';
  const body = isLicense
    ? `Your IP <strong>${esc(itemTitle)}</strong> was just used in a new order.`
    : `<strong>${esc(itemTitle)}</strong> just sold.`;

  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || 'MetaWork <notifications@metawork.tools>',
    to: [to],
    subject,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
        <h2>${headline}</h2>
        <p>Hi ${esc(name || 'there')},</p>
        <p>${body}</p>
        ${amountText ? `<p>Your share: <strong>${esc(amountText)}</strong> (pending settlement)</p>` : ''}
        <a href="${appUrl()}/earnings" style="display:inline-block;padding:12px 24px;background:#01696f;color:#fff;border-radius:6px;text-decoration:none;font-weight:600;">View earnings</a>
        <p style="margin-top:24px;color:#888;font-size:13px;">Order ${esc(orderId)}</p>
      </div>`,
  });
}

// Never throws: email failure must not break fulfillment.
export async function notifyOrderRecipients({ db, order, ledgerRows }) {
  try {
    if (order.sellerNotifiedAt) return;

    const byUser = new Map();
    for (const row of ledgerRows || []) {
      // ADJUST these field names to match your ledger row shape
      const userId = String(row.recipientUserId ?? row.userId ?? row.ownerUserId ?? '');
      if (!userId) continue;
      const kind = row.sourceType === 'license' || row.kind === 'license' ? 'license' : 'product';
      const key = `${userId}:${kind}`;
      const cents = Number(row.amountCents ?? row.recipientAmountCents ?? 0);
      const prev = byUser.get(key) || { userId, kind, cents: 0, title: row.title || row.productTitle || 'your item' };
      prev.cents += cents;
      byUser.set(key, prev);
    }

    const { ObjectId } = await import('mongodb');
    for (const g of byUser.values()) {
      if (!ObjectId.isValid(g.userId)) continue;
      const user = await db.collection('users').findOne({ _id: new ObjectId(g.userId) });
      if (!user?.email) continue;
      await sendSaleNotificationEmail({
        to: user.email,
        name: user.displayName || user.name || user.username,
        kind: g.kind,
        itemTitle: g.title,
        amountText: g.cents ? `$${(g.cents / 100).toFixed(2)}` : '',
        orderId: String(order._id),
      }).catch((e) => console.error('[notify] send failed', g.userId, e.message));
    }

    await db.collection('orders').updateOne({ _id: order._id }, { $set: { sellerNotifiedAt: new Date() } });
  } catch (e) {
    console.error('[notify] notifyOrderRecipients failed', e.message);
  }
}

import { NextResponse } from 'next/server';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (!getApps().length) {
  initializeApp({
    credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)),
  });
}

const db = getFirestore();

export async function GET(request) {
  // Block random people from triggering your cron URL
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const snapshot = await db
    .collection('letters')
    .where('sent', '==', false)
    .where('sendDate', '<=', today)
    .get();

  let sentCount = 0;

  for (const doc of snapshot.docs) {
    const { email, message, createdAt } = doc.data();

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'SendFutureLetters <onboarding@resend.dev>',
        to: email,
        subject: `A letter from ${createdAt || 'the past'} via SendFutureLetters`,
        text: message,
      }),
    });

    if (res.ok) {
      await doc.ref.update({ sent: true, deliveredAt: new Date().toISOString() });
      sentCount++;
    }
  }

  return NextResponse.json({ ok: true, sentCount });
}

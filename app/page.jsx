'use client';

import { useState, useMemo } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function SendFutureLetters() {
  // Always enforce tomorrow as the earliest selectable date
  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  const [email, setEmail] = useState('');
  const [sendDate, setSendDate] = useState(minDate);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle'); // idle | saving | sealed | error
  const [errorMsg, setErrorMsg] = useState('');

  async function handleLockLetter(e) {
    e.preventDefault();
    setErrorMsg('');

    if (sendDate < minDate) {
      setErrorMsg('Pick a date after today!');
      return;
    }
    if (!message.trim()) {
      setErrorMsg('Write something to your future self first.');
      return;
    }

    try {
      setStatus('saving');
      await addDoc(collection(db, 'letters'), {
        email: email.trim().toLowerCase(),
        message: message.trim(),
        sendDate, // stored as YYYY-MM-DD so the daily cron queries cleanly
        createdDate: new Date().toISOString().split('T')[0],
        createdAt: serverTimestamp(),
        sent: false,
      });
      setStatus('sealed');
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to seal letter. Check your Firebase rules/config.');
      setStatus('error');
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl">
        <div className="mb-6">
          <span className="text-xs font-mono uppercase tracking-widest text-indigo-400">
            100% Free Time Capsule
          </span>
          <h1 className="text-3xl font-bold mt-1">SendFutureLetters</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Write a plain-text letter to your future self, pick any date after today, and lock it in.
          </p>
        </div>

        {status === 'sealed' ? (
          <div className="bg-zinc-950 border border-emerald-500/30 rounded-xl p-6 text-center space-y-4">
            <div className="text-4xl">🔒</div>
            <h2 className="text-xl font-bold text-emerald-400">Letter Sealed & Scheduled</h2>
            <p className="text-sm text-zinc-300">
              Your letter is locked in the vault and will be emailed to{' '}
              <span className="font-mono text-white">{email}</span> on{' '}
              <span className="font-mono text-indigo-400">{sendDate}</span>.
            </p>
            <button
              onClick={() => {
                setMessage('');
                setStatus('idle');
              }}
              className="mt-2 px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium transition"
            >
              Write Another Letter
            </button>
          </div>
        ) : (
          <form onSubmit={handleLockLetter} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Your Future Self&apos;s Letter (Text Only)
              </label>
              <textarea
                rows={7}
                required
                maxLength={5000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Dear FutureMe, I hope your youtube channel isn't banned..."
                className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
              />
              <div className="text-right text-xs text-zinc-500 mt-1">
                {message.length} / 5000 chars
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Delivery Date (After Today)
                </label>
                <input
                  type="date"
                  required
                  min={minDate}
                  value={sendDate}
                  onChange={(e) => setSendDate(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Your Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg p-2.5">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'saving'}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-sm transition cursor-pointer"
            >
              {status === 'saving' ? 'Locking in vault...' : 'Send to the Future 🚀'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

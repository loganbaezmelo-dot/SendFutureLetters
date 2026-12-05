import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyD0pfCKJEfFoewavAmTIXQtWvNeRT44D1M",
  authDomain: "sendfutureletters.firebaseapp.com",
  projectId: "sendfutureletters",
  storageBucket: "sendfutureletters.firebasestorage.app",
  messagingSenderId: "82391171525",
  appId: "1:82391171525:web:95840891d1630c79cb8bac",
  measurementId: "G-3FPLF9QYKV"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const db = getFirestore(app);

// Only run Analytics in the browser so Next.js SSR never crashes
if (typeof window !== 'undefined') {
  isSupported().then((yes) => {
    if (yes) getAnalytics(app);
  });
}

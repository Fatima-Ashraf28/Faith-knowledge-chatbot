// src/firebase.jsx
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ✅ Your real Firebase config from Console
const firebaseConfig = {
  apiKey: "AIzaSyDXim6P-8aSkx_GvSchZC1LxVWUzy9_Mx8",
  authDomain: "faith-knowledge-chatbot.firebaseapp.com",
  projectId: "faith-knowledge-chatbot",
  storageBucket: "faith-knowledge-chatbot.appspot.com", // 👈 correct domain
  messagingSenderId: "85640328114",
  appId: "1:85640328114:web:082a3bb3b74468507c6aab",
  measurementId: "G-K0LBTJ4BZE",
};

console.log("🔥 Initializing Firebase app...");
const app = initializeApp(firebaseConfig);

// ✅ Export for use
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;

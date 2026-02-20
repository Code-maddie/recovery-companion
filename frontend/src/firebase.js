import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDGCQzuJRUWjnwLkNieY9phhgrhd9Dcmw0",
  authDomain: "recovery-companion-7af34.firebaseapp.com",
  projectId: "recovery-companion-7af34",
  storageBucket: "recovery-companion-7af34.firebasestorage.app",
  messagingSenderId: "208698176086",
  appId: "1:208698176086:web:ca18eb5d29dc479f6881f7"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
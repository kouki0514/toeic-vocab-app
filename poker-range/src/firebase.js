import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyD538rJL5k5jopx10HtpDFIHY9xogUNRQk",
  authDomain: "toeic-vocab-app.firebaseapp.com",
  projectId: "toeic-vocab-app",
  storageBucket: "toeic-vocab-app.firebasestorage.app",
  messagingSenderId: "347577918136",
  appId: "1:347577918136:web:9288e8ea2ff8d1e9630a4d"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)

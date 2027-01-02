// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import {getAuth, GoogleAuthProvider} from "firebase/auth"

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "ai-trip-planner-ded3d.firebaseapp.com",
  projectId: "ai-trip-planner-ded3d",
  storageBucket: "ai-trip-planner-ded3d.firebasestorage.app",
  messagingSenderId: "249614049737",
  appId: "1:249614049737:web:1ec71174e8b65b71250818"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider = new GoogleAuthProvider()

export {auth, provider}




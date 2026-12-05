// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAVff7-P-seAKWiTysTGBiTunJHIBO1lw4",
  authDomain: "revival-harvest-ministry-1beec.firebaseapp.com",
  databaseURL: "https://revival-harvest-ministry-1beec-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "revival-harvest-ministry-1beec",
  storageBucket: "revival-harvest-ministry-1beec.firebasestorage.app",
  messagingSenderId: "588684913981",
  appId: "1:588684913981:web:5f18621e753e136ce92954",
  measurementId: "G-YZFDH4CP1E"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

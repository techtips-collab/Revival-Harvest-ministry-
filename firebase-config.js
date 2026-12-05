// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBgtjUeKcsD3USQ2xc3FPKRirwUr8Ow3SE",
  authDomain: "revival-harvest-ministry.firebaseapp.com",
  projectId: "revival-harvest-ministry",
  storageBucket: "revival-harvest-ministry.firebasestorage.app",
  messagingSenderId: "412272498529",
  appId: "1:412272498529:web:85dcbd2424cf5e7a5b1720",
  measurementId: "G-C0QY1N16D7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

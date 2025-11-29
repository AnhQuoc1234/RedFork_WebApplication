import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBOZJwS6_HaHpH75Zh4hFjOUnzFhHeHDk4",
  authDomain: "redfork-5f97e.firebaseapp.com",
  projectId: "redfork-5f97e",
  storageBucket: "redfork-5f97e.firebasestorage.app",
  messagingSenderId: "728620954687",
  appId: "1:728620954687:web:1b7c41cb76c34d2053b48a",
  measurementId: "G-5DK7N5WLPT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
export { firebaseConfig };


import { getAuth, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { app, auth, db } from '../firebase/firebase.js';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            // Email and Password login
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;

            try {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                alert("Login successful!");
                window.location.href = "/";
            } catch (error) {
                console.error(error);
                alert("Login failed: " + error.message);
            }
        });
    }
    // Google Login 
    const googleBtn = document.getElementById("googleLoginBtn");
    if (googleBtn) {
        googleBtn.addEventListener('click', async () => {
            const provider = new GoogleAuthProvider();
            try {
                const result = await signInWithPopup(auth, provider);
                const user = result.user;
                alert("Logged in with Google as: " + user.displayName);
                window.location.href = "/";
            } catch (error) {
                console.error("Google login failed", error);
                alert("Google Login failed: " + error.message);
            }
        });
    }
});

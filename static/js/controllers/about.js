import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { app } from '../firebase/firebase.js';

const auth = getAuth()

document.addEventListener('DOMContentLoaded', () => {
    const ctaSection = document.querySelector(".cta-section");

    onAuthStateChanged(auth, (user) => {
        if (user && ctaSection) {
            ctaSection.style.display = "none";
        }
    });
});

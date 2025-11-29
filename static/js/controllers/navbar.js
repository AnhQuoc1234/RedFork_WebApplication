import { auth, db } from "../firebase/firebase.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
// Admin UIDs
const adminUIDs = ["AJ9Cz5RPY0dmhpulv78VVwZrPDk1"];

onAuthStateChanged(auth, (user) => {
    const authButtons = document.getElementById("authButtons");
    const userDropdownContainer = document.getElementById("userDropdownContainer");
    const adminBookingBtn = document.getElementById("adminBookingBtn");
    const adminContactBtn = document.getElementById("adminContactBtn");

    if (user) {
        //  LogIn
        if (authButtons) authButtons.classList.add("hidden");
        if (userDropdownContainer) userDropdownContainer.classList.remove("hidden");

        // Admin Only
        const isAdmin = adminUIDs.includes(user.uid);
        if (isAdmin && adminBookingBtn) adminBookingBtn.classList.remove("hidden");
        if (isAdmin && adminContactBtn) adminContactBtn.classList.remove("hidden");

        //Set user avatar in navbar
        const navAvatar = document.getElementById("navAvatar");
        if (navAvatar && user.photoURL) {
            navAvatar.src = user.photoURL;
        }

    } else {
        // Not Loggged In
        if (authButtons) authButtons.classList.remove("hidden");
        if (userDropdownContainer) userDropdownContainer.classList.add("hidden");
        if (adminBookingBtn) adminBookingBtn.classList.add("hidden");
        if (adminContactBtn) adminContactBtn.classList.add("hidden");
    }
});

// Dropdown toggle
const userMenuBtn = document.getElementById("userMenuBtn");
const userDropdown = document.getElementById("userDropdown");

if (userMenuBtn && userDropdown) {
    userMenuBtn.addEventListener("click", () => {
        userDropdown.classList.toggle("hidden");
    });

    // Click outside will hidden dropdown
    window.addEventListener("click", (e) => {
        if (!userMenuBtn.contains(e.target) && !userDropdown.contains(e.target)) {
            userDropdown.classList.add("hidden");
        }
    });
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        await signOut(auth);
        window.location.href = "/";
    });
}

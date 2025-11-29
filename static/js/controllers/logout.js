import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

const auth = getAuth();

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        const ConfirmLogout = confirm("Are you sure want log out?")
        if (!ConfirmLogout) return;

        try {
            await signOut(auth);
            alert("Logged out successfully");
            window.location.reload();
        } catch (error) {
            console.error("Logout error:", error);
            alert(" Failed to log out");
        }
    });
}
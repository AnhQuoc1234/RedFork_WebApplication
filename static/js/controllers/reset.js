import { getAuth, confirmPasswordReset } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { app } from "../firebase/firebase.js";

const auth = getAuth(app);
const params = new URLSearchParams(window.location.search);
const oobCode = params.get('oobCode');

const form = document.getElementById('resetForm');
const newPasswordInput = document.getElementById('newPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');
const messageDiv = document.getElementById('message');

//Handle submit logic
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    //New Password must = confirm Password 
    if (newPassword !== confirmPassword) {
        messageDiv.innerHTML = `<span class="text-red-600">❌ Passwords do not match.</span>`;
        return;
    }

    if (!oobCode) {
        messageDiv.innerHTML = `<span class="text-red-600">❌ Invalid or missing reset code.</span>`;
        return;
    }

    try {
        await confirmPasswordReset(auth, oobCode, newPassword);
        messageDiv.innerHTML = `<span class="text-green-600">✅ Password successfully reset! You can now <a href="/login" class="underline text-blue-600">login</a>.</span>`;
        form.reset();
    } catch (error) {
        console.error(error.message);
        messageDiv.innerHTML = `<span class="text-red-600">❌ ${error.message}</span>`;
    }
});
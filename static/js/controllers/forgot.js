import { auth } from "../firebase/firebase.js";
import {
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {
  const forgotForm = document.getElementById("forgotForm");

  //Handle submit
  forgotForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;

    if (!email) {
      alert("❌ Please enter your email.");
      return;
    }

    const actionCodeSettings = {
      url: "http://192.168.1.42:5500/reset", //reset password domain
      handleCodeInApp: false //  true for handle sign-in codes inside app
    };

    try {
      await sendPasswordResetEmail(auth, email, actionCodeSettings);
      alert("✅ Reset email sent! Please check your inbox.");
      forgotForm.reset();
    } catch (error) {
      console.error("❌ Error sending reset email:", error);
      alert("❌ " + error.message);
    }
  });
});


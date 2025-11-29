import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { app } from "../firebase/firebase.js";

const db = getFirestore(app);

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("newsletterForm");

    //Handle Submit
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("newsletterEmail").value.trim();

        if (!email) {
            alert("❗ Please enter a valid email.");
            return;
        }

        try {
            // Save subscriber info to Firestore
            await addDoc(collection(db, "newsletter_subscribers"), {
                email: email,
                subscribedAt: serverTimestamp()
            });

            // Newsletter email 
            const subject = "🎉 Welcome to RedFork Newsletter!";
            const text = `
Hi there,

Thanks for subscribing to the RedFork newsletter!
You'll now receive dining offers, culinary tips, and much more.

❤️ Stay hungry,
RedFork Team
    `.trim();

            const html = `
<div style="font-family: sans-serif; padding: 20px;">
<h2 style="color: #DA251D;">👋 Welcome to RedFork!</h2>
<p>Thanks for subscribing to our newsletter! 🍽️</p>
<img src="https://images.pexels.com/photos/7563552/pexels-photo-7563552.jpeg" 
" alt="Welcome Banner" style="max-width:100%; border-radius:8px; margin: 20px 0;" />
<p>You’ll now receive our best dining offers and culinary inspiration, right to your inbox.</p>
<p style="color: #555;">❤️ Stay hungry,<br><strong>RedFork Team</strong></p>
</div>
    `.trim();

            // Trigger email from "mail" collection
            await addDoc(collection(db, "mail"), {
                to: [email],
                message: {
                    subject: subject,
                    text: text,
                    html: html
                },
                createdAt: serverTimestamp()
            });

            alert("✅ Subscribed successfully! Please check your inbox.");
            form.reset();
        } catch (err) {
            console.error("Subscription error:", err);
            alert("❌ Failed to subscribe. Try again later.");
        }
    });
});
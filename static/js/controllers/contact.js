import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { firebaseConfig } from '../firebase/firebase.js';
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";


// Init Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const form = document.getElementById("ContactForm");

form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const auth = getAuth(app);
    const user = auth.currentUser;

    const name = form.querySelector("input[placeholder='Your name']").value.trim();
    const email = form.querySelector("input[placeholder='Your email']").value.trim();
    const phone = form.querySelector("input[placeholder='Phone number']").value.trim();
    const topic = form.querySelector("select").value;
    const message = form.querySelector("textarea").value.trim();
    const agreed = form.querySelector("input[type='checkbox']").checked;

    if (!name || !email || !message || !agreed) {
        alert("Please fill in all required fields and accept the privacy policy.");
        return;
    }

    try {
        await addDoc(collection(db, "contact_messages"), {
            name,
            email: user?.email || email,
            uid: user?.uid || "",
            phone,
            topic,
            message,
            agreed,
            timestamp: serverTimestamp()
        });

        alert("✅ Your message has been sent!");
        form.reset();
    } catch (err) {
        console.error("❌ Failed to send message:", err);
        alert("Failed to send message. Try again later.");
    }

    await addDoc(collection(db, "mail"), {
        to: "anhquoc020104@gmail.com",
        message: {
            subject: `New message from ${name}`,
            html: `
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Topic:</strong> ${topic}</p>
        <p><strong>Message:</strong><br>${message}</p>
    `
        }
    });
});
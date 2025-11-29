import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import "https://unpkg.com/html5-qrcode"; // using global Html5Qrcode

// Initialize Firebase
const firebaseConfig = {
    apiKey: "AIzaSyBOZJwS6_HaHpH75Zh4hFjOUnzFhHeHDk4",
    authDomain: "redfork-5f97e.firebaseapp.com",
    projectId: "redfork-5f97e",
    storageBucket: "redfork-5f97e.firebasestorage.app",
    messagingSenderId: "728620954687",
    appId: "1:728620954687:web:1b7c41cb76c34d2053b48a",
    measurementId: "G-5DK7N5WLPT"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Qr code scan set up
function startQRScanner() {
    const qrResult = document.getElementById("scanResult");
    const beepSound = new Audio("/static/audio/beep.mp3");

    if (typeof Html5Qrcode === "undefined") {
        console.error("❌ Html5Qrcode is not defined. Did you include the library?");
        qrResult.textContent = "❌ QR Scanner library missing!";
        return;
    }

    const html5QrCode = new Html5Qrcode("qr-reader");

    html5QrCode.start(
        { facingMode: "environment" },
        {
            fps: 15,
            qrbox: 250,
            rememberLastUsedCamera: true
        },
        async (decodedText) => {
            console.log("✅ SCANNED:", decodedText);

            // find booking ID in scanned text
            const match = decodedText.match(/bookingId[:=]([\w-]+)/i);

            if (match && match[1]) {
                const bookingId = match[1].trim();
                console.log("🎯 Extracted bookingId:", bookingId);

                try {
                    const docRef = doc(db, "bookings", bookingId);
                    const docSnap = await getDoc(docRef);

                    if (!docSnap.exists()) {
                        qrResult.textContent = `❌ Booking ID ${bookingId} not found in database.`;
                        console.warn("❌ No booking found for ID:", bookingId);
                        return;
                    }

                    // Update checkedIn status (auto create field if not exist)
                    await setDoc(docRef, { checkedIn: true }, { merge: true });

                    beepSound.play();
                    qrResult.textContent = `✅ Booking ${bookingId} checked in successfully.`;

                    await html5QrCode.pause();
                    setTimeout(() => html5QrCode.resume(), 2000);
                } catch (err) {
                    console.error("❌ Error checking in:", err);
                    qrResult.textContent = `❌ Failed to check in booking ${bookingId}.`;
                }
            } else {
                qrResult.textContent = "❌ Invalid QR code format. Must include bookingId.";
            }
        },
        (errorMessage) => {
            console.warn("⏳ Scanning...", errorMessage);
        }
    ).catch((err) => {
        console.error("❌ Failed to start QR scanner:", err);
        qrResult.textContent = "❌ Cannot access camera. Please check permission.";
    });
}

document.addEventListener("DOMContentLoaded", startQRScanner);
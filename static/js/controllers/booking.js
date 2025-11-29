import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { db } from '../firebase/firebase.js';

document.addEventListener('DOMContentLoaded', () => {
    const bookingForm = document.getElementById("bookingForm");
    const dateInput = document.getElementById("date");
    const timeSelect = document.getElementById("time");

    const allTimes = [
        "10:00", "11:00", "12:00", "13:00", "14:00",
        "15:00", "16:00", "17:00", "18:00", "19:00"
    ];

    // Set minimum date as today
    const today = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", today);

    // Filter time slots if booking today
    dateInput.addEventListener("change", () => {
        const selectedDate = dateInput.value;
        const now = new Date();

        // Reset time options
        timeSelect.innerHTML = '<option value="">Select Time</option>';
        let filteredTimes = allTimes;

        if (selectedDate === today) {
            const currentHour = now.getHours();
            const currentMinute = now.getMinutes();
            filteredTimes = allTimes.filter(timeStr => {
                const [h, m] = timeStr.split(":").map(Number);
                return h > currentHour || (h === currentHour && m > currentMinute);
            });
        }

        if (filteredTimes.length === 0) {
            const option = document.createElement("option");
            option.text = "No time slots available";
            option.disabled = true;
            timeSelect.appendChild(option);
        } else {
            filteredTimes.forEach(time => {
                const option = document.createElement("option");
                option.value = time;
                option.text = time;
                timeSelect.appendChild(option);
            });
        }
    });

    // Booking submit
    bookingForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const date = document.getElementById("date").value;
        const time = document.getElementById("time").value;
        const guests = document.getElementById("guests").value;
        const note = document.getElementById("notes").value.trim();
        const datetime = `${date} at ${time}`;

        if (!name || !email || !date || !time) {
            alert("Please fill in all required fields.");
            return;
        }

        const bookingData = {
            fullName: name,
            email: email,
            phone: phone,
            date: date,
            time: time,
            guests: guests,
            note: note || "None"
        };

        const messageText = `
👋 Hello ${name},
📅 You're booking a table at: ${datetime}
👥 Guests: ${guests}
📞 Phone: ${phone}
📝 Note: ${note || "None"}
❤️ Thanks for selecting RedFork. We will contact you soon.
`;

        try {
            // Firestore: Save booking
            await addDoc(collection(db, "bookings"), {
                ...bookingData,
                createdAt: serverTimestamp()
            });

            // Send email via Firebase Extension
            await addDoc(collection(db, "mail"), {
                to: [email],
                message: {
                    subject: "🔔 RedFork - Booking Table Accepted",
                    text: messageText,
                    html: `<p>${messageText.replace(/\n/g, "<br>")}</p>`
                },
                createdAt: serverTimestamp()
            });

            alert("✅ Booking successful! Please check your email.");
            bookingForm.reset();

            // Reset time dropdown after reset
            timeSelect.innerHTML = '<option value="">Select Time</option>';

        } catch (err) {
            console.error("Booking error:", err);
            alert("❌ There was a problem. Please try again.");
        }
    });
});
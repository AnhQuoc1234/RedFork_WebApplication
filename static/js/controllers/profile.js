import { auth, db } from "../firebase/firebase.js";
import {
    getAuth,
    onAuthStateChanged,
    updateProfile,
    updatePassword,
    reauthenticateWithCredential,
    EmailAuthProvider,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import {
    getFirestore,
    collection,
    query,
    where,
    getDocs,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import * as QRCode from "https://cdn.skypack.dev/qrcode";

// Admins UID
const adminUIDs = ["AJ9Cz5RPY0dmhpulv78VVwZrPDk1"];

// DOM Elements
const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");
const userRole = document.getElementById("userRole");
const userAvatar = document.getElementById("userAvatar");
const bookingHistory = document.getElementById("bookingHistory");
const contactMessages = document.getElementById("contactMessages");
const adminPanel = document.getElementById("adminPanel");
const editForm = document.getElementById("editProfileForm");
const cancelBtn = document.getElementById("cancelBtn");

onAuthStateChanged(auth, async (user) => {
    if (user) {
        const isAdmin = adminUIDs.includes(user.uid);

        // Set user info
        userEmail.textContent = user.email;
        userName.textContent = user.displayName || "Unknown";
        userRole.textContent = isAdmin ? "Admin" : "Customer";
        userAvatar.src = user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || user.email)}`;

        // Toggle UI
        adminPanel.classList.toggle("hidden", !isAdmin);
        bookingHistory.classList.toggle("hidden", isAdmin);
        contactMessages.classList.toggle("hidden", isAdmin);

        // If Admin -> No need to load booking/messages
        if (isAdmin) {
            return;
        }

        // If customer → load bookings/messages
        await loadUserBookings(user.uid, isAdmin, user.email);
        await loadContactMessages(user.email);
    } else {
        window.location.href = "/login"; // force login
    }
});

// Fetch Booking Info
async function loadUserBookings(uid, isAdmin, email) {
    const tableBody = document.getElementById("bookingTable");
    tableBody.innerHTML = "";

    try {
        const bookingsRef = collection(db, "bookings");
        const q = isAdmin ? bookingsRef : query(bookingsRef, where("email", "==", email));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 6;
            cell.className = "p-2 text-gray-500 text-center";
            cell.textContent = "No bookings found.";
            row.appendChild(cell);
            tableBody.appendChild(row);
            return;
        }

        snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const row = document.createElement("tr");

            // Date
            const dateTd = document.createElement("td");
            dateTd.className = "p-2";
            dateTd.textContent = data.date || "-";

            // Time
            const timeTd = document.createElement("td");
            timeTd.className = "p-2";
            timeTd.textContent = data.time || "-";

            // Guests
            const guestsTd = document.createElement("td");
            guestsTd.className = "p-2";
            guestsTd.textContent = data.guests || "-";

            // Notes
            const noteTd = document.createElement("td");
            noteTd.className = "p-2";
            noteTd.textContent = data.note || "";

            // QR Check-In
            const checkinTd = document.createElement("td");
            checkinTd.className = "p-2";

            const checkinBtn = document.createElement("button");
            checkinBtn.textContent = "Check In";
            checkinBtn.className = "bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 text-sm";

            const qrData = `bookingId:${docSnap.id}`;

            console.log("📦 QR DATA:", qrData);
            
            //Today
            const today = new Date().toISOString().split('T')[0]; //yyyy-m-d

            //If booking already check or out of date -> expired
            const isExpired = (data.date || "") < today; 
            const isCheckedIn = data.checkedIn === true;

            if (isExpired || isCheckedIn) {
                checkinBtn.disabled = true;
                checkinBtn.classList.add("bg-gray-300", "cursor-not-allowed")
                checkinBtn.classList.remove("bg-blue-500", "hover:bg-blue-600");
            } else {
                checkinBtn.addEventListener("click", () => {
                    const qrCanvas = document.getElementById("qrCanvas");
                    const qrModal = document.getElementById("qrModal");
                    qrModal.classList.remove("hidden");

                    QRCode.toCanvas(qrCanvas, qrData, function (error) {
                        if (error)
                            console.error(error);
                        return;
                    });
                    // Download QR Code
                    const downloadBtn = document.getElementById("downloadQrBtn") || document.createElement("a");
                    downloadBtn.id = "downloadQrBtn";
                    downloadBtn.className = "mt-4 inline-block bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                    downloadBtn.textContent = "Download QR Code";

                    const imageData = qrCanvas.toDataURL("image/png");
                    const safeDate = (data.date) || "date".replaceAll("/", "-");
                    const safeTime = (data.time || "time").replaceAll(":", "-");
                    downloadBtn.href = imageData;
                    downloadBtn.download = `RedFork_Booking_QR_${safeDate}_${safeTime}.png`;

                    //Append modal if not exist
                    const modalBody = document.getElementById("qrModalBody");
                    if (!document.getElementById("downloadQrBtn")) {
                        modalBody.appendChild(downloadBtn);
                    }
                });
            }
            checkinTd.appendChild(checkinBtn);
            if (data.QRCode) {
                const img = document.createElement("img");
                img.src = data.QRCode;
                img.alt = "Booking QR Code";
                img.className = "w-12 h-12 object-contain rounded";

                const downloadLink = document.createElement("a");
                downloadLink.href = data.QRCode;
                downloadLink.download = "RedFork_Booking-QR.png";
                downloadLink.appendChild(img);

                checkinTd.appendChild(downloadLink);
            }

            //Status Cell
            const statusTd = document.createElement("td");
            statusTd.className = "p-2 font-medium";

            if (isCheckedIn) {
                statusTd.textContent = "Checked In";
                statusTd.classList.add("text-green-600");
            } else if (isExpired) {
                statusTd.textContent = "Expired"
                statusTd.classList.add("text-gray-500");
            } else {
                statusTd.textContent = "Pending";
                statusTd.classList.add("text-yellow-500");
            }

            // Append all
            row.appendChild(dateTd);
            row.appendChild(timeTd);
            row.appendChild(guestsTd);
            row.appendChild(noteTd);
            row.appendChild(checkinTd);
            row.appendChild(statusTd);

            tableBody.appendChild(row);
        });

    } catch (err) {
        console.error("Error loading bookings:", err);
    }
}

// Fetch Contact Messages
async function loadContactMessages(userEmail) {
    const tbody = document.getElementById("contactTable");
    tbody.innerHTML = "";

    try {
        const q = query(collection(db, "contact_messages"), where("email", "==", userEmail));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 2;
            cell.className = "p-2 text-gray-500 text-center";
            cell.textContent = "No messages found.";
            row.appendChild(cell);
            tbody.appendChild(row);
            return;
        }

        snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const row = document.createElement("tr");

            const messageTd = document.createElement("td");
            messageTd.className = "p-2";
            messageTd.textContent = data.message || "-";

            const replyTd = document.createElement("td");
            replyTd.className = "p-2";
            replyTd.textContent = data.reply || "No reply yet";

            row.appendChild(messageTd);
            row.appendChild(replyTd);
            tbody.appendChild(row);
        });

    } catch (err) {
        console.error("Error loading contact messages:", err);
    }
}

// Toggle Edit Profile Form
document.getElementById("toggleEditForm").addEventListener("click", () => {
    editForm.classList.toggle("hidden");
});

// Cancel Button
if (cancelBtn) {
    cancelBtn.addEventListener("click", (e) => {
        e.preventDefault(); // Prevent form submission
        editForm.classList.add("hidden");
        editForm.reset(); // Reset form fields
    });
}

// Edit Profile Form Submission
document.getElementById("editProfileForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const user = auth.currentUser;
    if (!user) return;

    const newName = document.getElementById("editName").value.trim();
    const currentPassword = document.getElementById("currentPassword").value.trim();
    const newPassword = document.getElementById("editPassword").value.trim();
    const newAvatarFile = document.getElementById("editAvatar").files[0];

    let newPhotoURL = user.photoURL;

    try {
        // Upload new avatar 
        if (newAvatarFile) {
            const formData = new FormData();
            formData.append("avatar", newAvatarFile);
            formData.append("uid", user.uid);

            const response = await fetch("/upload_icon", {
                method: "POST",
                body: formData,
            });

            const result = await response.json();
            if (result.success && result.url) {
                newPhotoURL = result.url;
                userAvatar.src = newPhotoURL;
                const navAvatar = document.getElementById("navAvatar");
                if (navAvatar) {
                    navAvatar.src = newPhotoURL;
                }
            } else {
                alert("Failed to upload avatar.");
                return;
            }
        }
        // Update profile info
        if (newName || newPhotoURL !== user.photoURL) {
            await updateProfile(user, {
                displayName: newName || user.displayName,
                photoURL: newPhotoURL,
            });

            userName.textContent = newName || user.displayName;
            userAvatar.src = newPhotoURL;
        }
        // Update password
        if (newPassword) {
            if (!currentPassword) {
                alert("Please enter your current password to change to a new password.");
                return;
            }
            try {
                // Check current password
                const credentials = EmailAuthProvider.credential(user.email, currentPassword);
                await reauthenticateWithCredential(user, credentials);
                await updatePassword(user, newPassword); // Update to new password
                alert("Password updated successfully.");
            } catch (error) {
                console.error("Password updated error", error);
                if (error.code === 'auth/wrong-password') {
                    alert("Current password is incorrect.Please try again.");
                } else {
                    alert("Error updating password: " + error.message);
                }
                return;
            }
        }
        alert("Profile updated successfully.");
        document.getElementById("editProfileForm").classList.add("hidden");

    } catch (err) {
        console.error("Updating Error", err);
        alert("Error updating profile: " + err.message);
    }
});

// Close QR Modal
const closeQrBtn = document.getElementById("closeQr");
console.log(closeQrBtn);
if (closeQrBtn) {
    closeQrBtn.addEventListener("click", () => {
        document.getElementById("qrModal").classList.add("hidden");
    });
}
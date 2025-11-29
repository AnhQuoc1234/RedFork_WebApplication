import { db } from '../firebase/firebase.js';
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import * as QRCode from "https://cdn.skypack.dev/qrcode";

const adminUIDs = ["AJ9Cz5RPY0dmhpulv78VVwZrPDk1"];
const auth = getAuth();

onAuthStateChanged(auth, async (user) => {
  const adminBookingBtn = document.getElementById("adminBookingBtn");
  const wrapper = document.getElementById("bookingTableWrapper");
  const tableBody = document.getElementById("bookingTable");

  if (user && adminUIDs.includes(user.uid)) {
    if (adminBookingBtn) adminBookingBtn.classList.remove("hidden");
    if (wrapper) wrapper.classList.remove("hidden");

    try {
      const snapshot = await getDocs(collection(db, "bookings"));
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const id = docSnap.id;

        const row = document.createElement("tr");

        const nameTd = document.createElement("td");
        nameTd.className = "p-2";
        nameTd.textContent = data.fullName || "-";
        row.appendChild(nameTd);

        const emailTd = document.createElement("td");
        emailTd.className = "p-2";
        emailTd.textContent = data.email || "-";
        row.appendChild(emailTd);

        const phoneTd = document.createElement("td");
        phoneTd.className = "p-2";
        phoneTd.textContent = data.phone || "-";
        row.appendChild(phoneTd);

        const peopleTd = document.createElement("td");
        peopleTd.className = "p-2";
        peopleTd.textContent = data.guests || "-";
        row.appendChild(peopleTd);

        const dateTd = document.createElement("td");
        dateTd.className = "p-2";
        dateTd.textContent = data.date || "-";
        row.appendChild(dateTd);

        const timeTd = document.createElement("td");
        timeTd.className = "p-2";
        timeTd.textContent = data.time || "-";
        row.appendChild(timeTd);

        const noteTd = document.createElement("td");
        noteTd.className = "p-2";
        noteTd.textContent = data.note || "";
        row.appendChild(noteTd);

        // QR column
        const qrTd = document.createElement("td");
        qrTd.className = "p-2";
        const qrBtn = document.createElement("button");
        qrBtn.textContent = "Show QR";
        qrBtn.className = "bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 text-xs";
        qrBtn.onclick = () => showQR(id, data);
        qrTd.appendChild(qrBtn);
        row.appendChild(qrTd);

        // Action buttons
        const actionTd = document.createElement("td");
        actionTd.className = "p-2 space-x-1";

        // Edit Button
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 text-xs mr-2";
        editBtn.onclick = () => openEditModal(id, data);
        actionTd.appendChild(editBtn);
        
        // Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-xs";
        deleteBtn.onclick = () => deleteBooking(id);
        actionTd.appendChild(deleteBtn);

        row.appendChild(actionTd);
        tableBody.appendChild(row);
      });
    } catch (err) {
      console.error("Error fetching bookings:", err);
    }
  } else {
    if (window.location.pathname.includes("booking")) {
      alert("Access denied. Redirecting...");
      window.location.href = "/";
    }
  }
});

window.deleteBooking = async (id) => {
  if (!confirm("Are you sure you want to delete this booking?")) return;
  try {
    await deleteDoc(doc(db, "bookings", id));
    alert("✅ Booking deleted!");
    location.reload();
  } catch (err) {
    console.error("Delete error:", err);
    alert("❌ Failed to delete booking.");
  }
};

function openEditModal(id, data) {
  document.getElementById("editBookingId").value = id;
  document.getElementById("editName").value = data.name || data.fullName || "";
  document.getElementById("editEmail").value = data.email || "";
  document.getElementById("editPhone").value = data.phone || "";
  document.getElementById("editGuests").value = data.guests || "";
  document.getElementById("editDate").value = data.date || "";
  document.getElementById("editTime").value = data.time || "";
  document.getElementById("editNote").value = data.note || "";
  document.getElementById("editBookingModal").classList.remove("hidden");
}

window.closeEditModal = function () {
  document.getElementById("editBookingModal").classList.add("hidden");
};

document.getElementById("editBookingForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("editBookingId").value;
  const updateData = {
    fullName: document.getElementById("editName").value.trim(),
    email: document.getElementById("editEmail").value.trim(),
    phone: document.getElementById("editPhone").value.trim(),
    guests: document.getElementById("editGuests").value.trim(),
    date: document.getElementById("editDate").value,
    time: document.getElementById("editTime").value,
    note: document.getElementById("editNote").value.trim(),
  };
  if (!updateData.fullName || !updateData.email || !updateData.date || !updateData.time) {
    alert("Please fill all requirement fields");
    return;
  }
  try {
    await updateDoc(doc(db, "bookings", id), updateData);
    alert("✅ Booking updated successfully!");
    closeEditModal();
    location.reload();
  } catch (err) {
    console.error("Update Booking Failed", err);
    alert("❌ Failed to update booking. Please try again!")
  }
});

// QR Modal Functions
const qrModal = document.getElementById("qrModal");
const qrCanvas = document.getElementById("qrCanvas");
const closeQrBtn = document.getElementById("closeQr");
const downloadQR = document.getElementById("downloadQR");

window.showQR = async function (bookingId, data = {}) {
  const qrContent = JSON.stringify({
    id: bookingId,
    name: data.fullName || data.name || "Unknown",
    phone: data.phone || "",
    email: data.email || "",
    date: data.date || "",
    time: data.time || "",
    guests: data.guests || ""
  });

  try {
    await QRCode.toCanvas(qrCanvas, qrContent);
    qrModal.classList.remove("hidden");
  } catch (err) {
    console.error("QR Generate Error", err);
    alert("❌ Can't Generate QR. Please try again.");
  }
};

closeQrBtn.addEventListener("click", () => {
  qrModal.classList.add("hidden");
});

downloadQR.addEventListener("click", () => {  
  const link = document.createElement("a");
  link.download = "booking_qr.png";
  link.href = qrCanvas.toDataURL("image/png");
  link.click();
});




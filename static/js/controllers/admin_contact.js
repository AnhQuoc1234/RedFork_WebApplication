import { db } from '../firebase/firebase.js';
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import {
    collection,
    getDocs,
    doc,
    updateDoc,
    addDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// Admin UID
const adminUIDs = ["AJ9Cz5RPY0dmhpulv78VVwZrPDk1"];
const auth = getAuth();

// Auth check
onAuthStateChanged(auth, async (user) => {
    const adminContactWrapper = document.getElementById("adminContactWrapper");
    const contactTableBody = document.getElementById("contactTable");

    if (user && adminUIDs.includes(user.uid)) {
        if (adminContactWrapper) adminContactWrapper.classList.remove("hidden");

        try {
            const snapshot = await getDocs(collection(db, "contact_messages"));

            snapshot.forEach((docSnap) => {
                const data = docSnap.data();
                const id = docSnap.id;

                const row = document.createElement("tr");
                row.className = "border-b";

                // Name
                const nameTd = document.createElement("td");
                nameTd.className = "p-2";
                nameTd.textContent = data.name || "-";
                row.appendChild(nameTd);

                // Email
                const emailTd = document.createElement("td");
                emailTd.className = "p-2";
                emailTd.textContent = data.email || "-";
                row.appendChild(emailTd);

                // Phone
                const phoneTd = document.createElement("td");
                phoneTd.className = "p-2";
                phoneTd.textContent = data.phone || "-";
                row.appendChild(phoneTd);

                // Message
                const messageTd = document.createElement("td");
                messageTd.className = "p-2";
                messageTd.textContent = data.message || "-";
                row.appendChild(messageTd);

                // Status cell
                const statusTd = document.createElement("td");
                statusTd.className = "p-2 text-center align-middle";  // Không dùng flex

                const badge = document.createElement("span");
                badge.className = `px-2 py-[2px] rounded text-xs font-medium ${data.reply
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                    }`;
                badge.textContent = data.reply ? "Replied" : "Pending";
                statusTd.appendChild(badge);
                row.appendChild(statusTd);
                
                //Action cell
                const actionTd = document.createElement("td");
                actionTd.className = "p-2 text-center align-middle";

                const btnContainer = document.createElement("div");
                btnContainer.className = "flex gap-2 justify-center";

                const replyBtn = document.createElement("button");
                replyBtn.textContent = "Reply";
                replyBtn.className = "bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700";
                replyBtn.onclick = () => openReplyModal(id, data);


                const deleteBtn = document.createElement("button");
                deleteBtn.textContent = "Delete";
                deleteBtn.className = "bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600";
                deleteBtn.onclick = () => deleteMessage(id);

                btnContainer.appendChild(replyBtn);
                btnContainer.appendChild(deleteBtn);
                actionTd.appendChild(btnContainer);
                row.appendChild(actionTd);
                contactTableBody.appendChild(row);
            });
        } catch (err) {
            console.error("Error fetching contact messages:", err);
        }
    } else {
        alert("Access denied. Redirecting...");
        window.location.href = "/";
    }
});

//delete message function
async function deleteMessage(id) {
    const confirmDelete = confirm("Are you sure you want to delete this message?");
    if (!confirmDelete) return;

    try {
        await deleteDoc(doc(db, "contact_messages", id));
        alert("✅ Message deleted successfully.");
        location.reload();
    } catch (error) {
        console.error("❌ Failed to delete message:", error);
        alert("❌ Failed to delete. Please try again.");
    }
}

// Open modal
function openReplyModal(id, data) {
    document.getElementById("replyModal").classList.remove("hidden");
    document.getElementById("sendReplyBtn").dataset.id = id;
    document.getElementById("replyUserEmail").textContent = data.email || "Unknown";
    document.getElementById("replyMessage").value = data.reply || "";
}

// Close modal
window.closeReplyModal = function () {
    document.getElementById("replyModal").classList.add("hidden");
};

// Send reply
document.getElementById("sendReplyBtn").addEventListener("click", async () => {
    const id = document.getElementById("sendReplyBtn").dataset.id;
    const reply = document.getElementById("replyMessage").value.trim();
    const email = document.getElementById("replyUserEmail").textContent;

    if (!reply) {
        alert("Please enter a reply message!");
        return;
    }

    try {
        await updateDoc(doc(db, "contact_messages", id), { reply });

        await addDoc(collection(db, "admin_replies"), {
            contactId: id,
            userEmail: email,
            adminReply: reply,
            repliedAt: new Date()
        });

        await addDoc(collection(db, "mail"), {
            to: email,
            message: {
                subject: "RedFork Customer Service Reply",
                text: `Hello,\n\nYou have received a reply from RedFork:\n\n"${reply}"\n\nThank you for reaching out to us.\n\n- RedFork Customer Service`
            }
        });

        alert("✅ Sending Reply successfully!");
        closeReplyModal();
        location.reload();
    } catch (err) {
        console.error("❌ Failed to send reply!", err);
        alert("❌ Something went wrong. Please try again!");
    }
});
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { db } from '../firebase/firebase.js';
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
// Set admin Uid
const adminUIDs = [
  "AJ9Cz5RPY0dmhpulv78VVwZrPDk1"

];

// Newsletter section
function createNewsCard(item, id, isAdmin) {
  const imageURL = item.imageURL || "https://via.placeholder.com/400x200";
  // Card Wrapper
  const card = document.createElement("div");
  card.className = "bg-white border rounded-xl overflow-hidden shadow";
  // Image
  const img = document.createElement("img");
  img.src = imageURL;
  img.className = "w-full h-48 object-cover";
  card.appendChild(img);
  // Content Section
  const content = document.createElement("div");
  content.className = "p-4";
  // News Title
  const title = document.createElement("h3");
  title.className = "text-lg font-bold text-gray-800";
  title.textContent = item.title;
  // Item Content
  const text = document.createElement("p");
  text.className = "text-sm text-gray-600 mt-1";
  text.textContent = item.content;
  //Date
  const date = document.createElement("p");
  date.className = "text-xs text-gray-500 mt-1";
  date.textContent = item.date || "";
  // Append content wrapper
  content.appendChild(title);
  content.appendChild(text);
  content.appendChild(date);
  // Edit/ Delete button for admin only
  if (isAdmin) {
    const controls = document.createElement("div");
    controls.className = "flex justify-end gap-2 mt-3";
    // Edit Button
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "text-sm bg-yellow-400 px-3 py-1 rounded hover:bg-yellow-500";
    editBtn.onclick = () => {
      editNews(id, item.title, item.content, item.date, item.imageURL || "");
    };
    // Delete Button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "text-sm bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600";
    deleteBtn.onclick = () => {
      deleteNews(id);
    };

    controls.appendChild(editBtn);
    controls.appendChild(deleteBtn);
    content.appendChild(controls);
  }

  card.appendChild(content);
  return card;
}

// Deals Section
function createDealCard(deal, id, isAdmin) {
  const imageURL = deal.imageURL || "https://via.placeholder.com/400x200";
  // Card Wrapper
  const card = document.createElement("div");
  card.className = "bg-white border rounded-xl overflow-hidden shadow";
  //Image
  const img = document.createElement("img");
  img.src = imageURL;
  img.className = "w-full h-48 object-cover";
  card.appendChild(img);
  // Content Section
  const content = document.createElement("div");
  content.className = "p-4";
  // News Title
  const title = document.createElement("h3");
  title.className = "text-lg font-bold text-gray-800";
  title.textContent = deal.title;
  // Item Content
  const desc = document.createElement("p");
  desc.className = "text-sm text-gray-600 mt-1";
  desc.textContent = deal.description;
  //Date
  const expiry = document.createElement("p");
  expiry.className = "text-xs text-gray-500 mt-1";
  expiry.textContent = "🗓 " + (deal.expiryDate || "");
  // Append content wrapper
  content.appendChild(title);
  content.appendChild(desc);
  content.appendChild(expiry);
  // Edit and Delete buttons for admin only
  if (isAdmin) {
    const controls = document.createElement("div");
    controls.className = "flex justify-end gap-2 mt-3";
    //Edit Button
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "text-sm bg-yellow-400 px-3 py-1 rounded hover:bg-yellow-500";
    editBtn.onclick = () => {
      editDeal(id, deal.title, deal.description, deal.expiryDate, deal.imageURL || "");
    };
    //Delete Button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "text-sm bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600";
    deleteBtn.onclick = () => {
      deleteDeal(id);
    };

    controls.appendChild(editBtn);
    controls.appendChild(deleteBtn);
    content.appendChild(controls);
  }

  card.appendChild(content);
  return card;
}

// Auth check
document.addEventListener("DOMContentLoaded", () => {
  const auth = getAuth();
  onAuthStateChanged(auth, (user) => {
    const isAdmin = user && adminUIDs.includes(user.uid);

    // Display add button for admin only
    if (isAdmin) {
      document.getElementById("add_news_wrapper")?.classList.remove("hidden");
      document.getElementById("add_deals_wrapper")?.classList.remove("hidden");
    }
    // Fetch News
    async function fetchNews(isAdmin) {
      const snapshot = await getDocs(collection(db, "news"));
      const container = document.getElementById("newsContainer");
      container.innerHTML = "";

      snapshot.forEach(docSnap => {
        const item = docSnap.data();
        const id = docSnap.id;
        const card = createNewsCard(item, id, isAdmin);
        container.appendChild(card);
      });
    }

    // Fetch Deals
    async function fetchDeals(isAdmin) {
      const snapshot = await getDocs(collection(db, "deals"));
      const container = document.getElementById("dealsContainer");
      container.innerHTML = "";

      snapshot.forEach(docSnap => {
        const deal = docSnap.data();
        const id = docSnap.id;
        const card = createDealCard(deal, id, isAdmin);
        container.appendChild(card);
      });
    }
    // Fetch both News and Deals
    fetchNews(!!isAdmin);
    fetchDeals(!!isAdmin);
  });
});

// Add News
const addNewsBtn = document.getElementById("add_news");
addNewsBtn?.addEventListener("click", () => {
  document.getElementById("addNewsletterForm").classList.remove("hidden");
});

const cancelNewsBtn = document.getElementById("cancelNewsBtn");
cancelNewsBtn?.addEventListener("click", () => {
  document.getElementById("addNewsletterForm").classList.add("hidden");
});

document.getElementById("addNewsForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("newsTitle").value.trim();
  const content = document.getElementById("newsContent").value.trim();
  const date = document.getElementById("newsDate").value;
  const imageURL = document.getElementById("newsImage").value.trim();

  if (!title || !content || !date) return alert("Please fill all fields.");

  try {
    await addDoc(collection(db, "news"), {
      title, content, date, imageURL, createdAt: serverTimestamp()
    });
    alert("News added!");
    e.target.reset();
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Failed to add news.");
  }
});

// Edit News
window.editNews = (id, title, content, date, imageURL) => {
  document.getElementById("editNewsletter").classList.remove("hidden");
  document.getElementById("editNewsTitle").value = title;
  document.getElementById("editNewsContent").value = content;
  document.getElementById("editNewsDate").value = date;
  document.getElementById("editNewsImage").value = imageURL;

  document.getElementById("editNewsletterForm").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, "news", id), {
        title: document.getElementById("editNewsTitle").value.trim(),
        content: document.getElementById("editNewsContent").value.trim(),
        date: document.getElementById("editNewsDate").value,
        imageURL: document.getElementById("editNewsImage").value.trim()
      });
      alert("News updated!");
      location.reload();
    } catch (err) {
      console.error(err);
      alert("Failed to update news.");
    }
  };
};

document.getElementById("cancelEditNewsBtn")?.addEventListener("click", () => {
  document.getElementById("editNewsletter").classList.add("hidden");
});

window.deleteNews = async (id) => {
  if (!confirm("Delete this news?")) return;
  try {
    await deleteDoc(doc(db, "news", id));
    alert("News deleted.");
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Error deleting news.");
  }
};

// Add Deals
const addDealBtn = document.getElementById("add_deals");
addDealBtn?.addEventListener("click", () => {
  document.getElementById("addDealForm").classList.remove("hidden");
});

document.getElementById("cancelDealBtn")?.addEventListener("click", () => {
  document.getElementById("addDealForm").classList.add("hidden");
});

document.getElementById("addDealFormForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("dealTitle").value.trim();
  const description = document.getElementById("dealDesc").value.trim();
  const expiryDate = document.getElementById("dealExpiry").value;
  const imageURL = document.getElementById("dealImage").value.trim();

  if (!title || !description || !expiryDate) return alert("Please fill all fields.");

  try {
    await addDoc(collection(db, "deals"), {
      title, description, expiryDate, imageURL, createdAt: serverTimestamp()
    });
    alert("Deal added!");
    e.target.reset();
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Failed to add deal.");
  }
});

// Edit Deals
window.editDeal = (id, title, desc, expiry, imageURL) => {
  document.getElementById("editDealForm").classList.remove("hidden");
  document.getElementById("editDealTitle").value = title;
  document.getElementById("editDealDesc").value = desc;
  document.getElementById("editDealExpiry").value = expiry;
  document.getElementById("editDealImage").value = imageURL;

  document.getElementById("editDealFormForm").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, "deals", id), {
        title: document.getElementById("editDealTitle").value.trim(),
        description: document.getElementById("editDealDesc").value.trim(),
        expiryDate: document.getElementById("editDealExpiry").value,
        imageURL: document.getElementById("editDealImage").value.trim()
      });
      alert("Deal updated!");
      location.reload();
    } catch (err) {
      console.error(err);
      alert("Failed to update deal.");
    }
  };
};

document.getElementById("cancelEditDealBtn")?.addEventListener("click", () => {
  document.getElementById("editDealForm").classList.add("hidden");
});

window.deleteDeal = async (id) => {
  if (!confirm("Delete this deal?")) return;
  try {
    await deleteDoc(doc(db, "deals", id));
    alert("Deal deleted.");
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Error deleting deal.");
  }
};
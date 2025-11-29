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

// Admin UIDs
const adminUIDs = [
  "AJ9Cz5RPY0dmhpulv78VVwZrPDk1"
];
const auth = getAuth();
let menuItems = []; // Global version for store all menu items for search functionality

// Fetch menu items 
async function fetchMenuItems(isAdmin, selectedCategory = 0) {
  menuItems = []; // Reset menu items
  try {
    const snapshot = await getDocs(collection(db, "menu_items"));
    menuItems = []; // Reset menu items
    const container = document.getElementById("menuGrid");
    container.innerHTML = "";

    if (snapshot.empty) {
      const emptyMsg = document.createElement("p");
      emptyMsg.className = "text-center text-gray-500 col-span-full";
      emptyMsg.textContent = "No dishes found.";
      container.appendChild(emptyMsg);
      return;
    }

    snapshot.forEach(docSnap => {
      const item = { id: docSnap.id, ...docSnap.data() };
      menuItems.push(item); // Store for search functionality

      //Console log for debug
      console.log("Checking:", item.title, "| Categories:", item.categories, "| Picking:", selectedCategory);

      //   Category
      const rawCategories = item.categories || [0];
      const categories = rawCategories.map(Number); //Use this to convert into numbers
      if (!categories.includes(Number(selectedCategory)))
        return;

      //  Card wrapper
      const card = document.createElement("div");
      card.className = "bg-white border rounded-xl overflow-hidden shadow";

      // Image
      const img = document.createElement("img");
      img.src = item.image || "https://via.placeholder.com/400x300";
      img.className = "w-full h-48 object-cover";
      card.appendChild(img);

      // Content wrapper
      const content = document.createElement("div");
      content.className = "p-4";

      // Title & Price
      const titleRow = document.createElement("h3");
      titleRow.className = "text-lg font-bold text-gray-800 flex justify-between";
      titleRow.innerHTML = `
        <span>${item.title}</span>
        <span class="text-[#DA251D]">$${item.price}</span>`;

      // Description
      const desc = document.createElement("p");
      desc.className = "text-sm text-gray-600 mt-1";
      desc.textContent = item.description;

      content.appendChild(titleRow);
      content.appendChild(desc);

      // Edit and Delete buttons for admin
      if (isAdmin) {
        const controls = document.createElement("div");
        controls.className = "flex justify-end gap-2 mt-3";
        //Edit
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "text-sm bg-yellow-400 px-3 py-1 rounded hover:bg-yellow-500";
        editBtn.onclick = () => {
          editDish(item.id, item.title, item.description, item.price, item.categories);
        };
        //Delete
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "text-sm bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600";
        deleteBtn.onclick = () => {
          deleteDish(item.id);
        };

        controls.appendChild(editBtn);
        controls.appendChild(deleteBtn);
        content.appendChild(controls);
      }

      // Add content to card
      card.appendChild(content);

      // Add card to container
      container.appendChild(card);
    });
    return menuItems;
  } catch (err) {
    console.error("🔥 Error fetching menu items:", err); // console error
  }
}

// Cancel add form
document.getElementById("cancelBtn")?.addEventListener("click", () => {
  document.getElementById("addMenuForm").classList.add("hidden");
});

// Authentication check
onAuthStateChanged(auth, (user) => {
  const isAdmin = user && adminUIDs.includes(user.uid);

  if (isAdmin) {
    const addBtn = document.createElement("button");
    addBtn.innerText = "Add Dish";
    addBtn.className = "bg-[#DA251D] text-white px-4 py-2 rounded mt-6 ml-4";
    addBtn.onclick = () => {
      document.getElementById("addMenuForm").classList.remove("hidden");
    };

    const addBtnContainer = document.getElementById("adminAddBtn");
    if (addBtnContainer) addBtnContainer.appendChild(addBtn);
  }

  fetchMenuItems(isAdmin);
});

// Add Dish Form
const addDishForm = document.getElementById("addDishForm");
if (addDishForm) {
  addDishForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const price = parseFloat(document.getElementById("price").value);
    const image = document.getElementById("image").value.trim();
    const categoryInput = document.getElementById('categories').value.trim();

    const categories = categoryInput.split(",").map(str => Number(str.trim())).filter(n => !isNaN(n));

    if (!title || !description || !image || isNaN(price) || price <= 0 || categories.length === 0) {
      alert("Please enter at least one valid category.");
      return;
    }

    try {
      await addDoc(collection(db, "menu_items"), {
        title,
        description,
        price,
        image,
        categories,
        createdAt: serverTimestamp()
      });

      alert("Dish added!");
      addDishForm.reset();
      location.reload();
    } catch (err) {
      console.error("❌ Failed to add dish:", err);
      alert("Failed to add dish.");
    }
  });
}

// Edit Dish
window.editDish = (id, currentTitle, currentDescription, currentPrice, currentCategories) => {
  const formWrapper = document.getElementById("editMenuForm");
  const editForm = document.getElementById("editDishForm");

  formWrapper.classList.remove("hidden");

  document.getElementById("editTitle").value = currentTitle;
  document.getElementById("editDescription").value = currentDescription;
  document.getElementById("editPrice").value = currentPrice;
  document.getElementById("editCategories").value = currentCategories;

  editForm.onsubmit = async (e) => {
    e.preventDefault();

    const newTitle = document.getElementById("editTitle").value.trim();
    const newDescription = document.getElementById("editDescription").value.trim();
    const newPrice = parseFloat(document.getElementById("editPrice").value);
    const categoryInput = document.getElementById("editCategories").value.trim();
    const categories = categoryInput.split(",").map(str => Number(str.trim())).filter(n => !isNaN(n));

    if (!newTitle || !newDescription || isNaN(newPrice) || newPrice <= 0 || categories.length === 0) {
      alert("Please enter valid data. Price must be > 0.");
      return;
    }

    try {
      await updateDoc(doc(db, "menu_items", id), {
        title: newTitle,
        description: newDescription,
        price: newPrice,
        categories: categories
      });
      alert("Dish updated!");
      location.reload();
    } catch (err) {
      console.error("❌ Update error:", err);
      alert("Failed to update dish.");
    }
  };
};

// Cancel Edit
document.getElementById("cancelEditBtn").onclick = () => {
  document.getElementById("editMenuForm").classList.add("hidden");
};

// Delete 
window.deleteDish = async (id) => {
  if (!confirm("Are you sure you want to delete this dish?")) return;

  try {
    await deleteDoc(doc(db, "menu_items", id));
    alert("Dish deleted.");
    location.reload();
  } catch (err) {
    console.error("❌ Failed to delete dish:", err);
    alert("Error deleting dish.");
  }
};

// Filter Category button
const categoryButtons = document.querySelectorAll("[data-category]");
console.log('category', categoryButtons)
if (categoryButtons.length > 0) {
  categoryButtons.forEach(btn => {
    btn.addEventListener("click", async () => {
      try {
        const selectedCategory = parseInt(btn.getAttribute("data-category"));
        const user = auth.currentUser;
        const isAdmin = user && adminUIDs.includes(user.uid);

        await fetchMenuItems(isAdmin, selectedCategory);

        categoryButtons.forEach(b => b.classList.remove("bg-red-600", "text-white"));
        btn.classList.add("bg-red-600", "text-white");
      } catch (err) {
        console.error("❌ Failed to filter category:", err);
      }
    });
  });
}

// Search functionality
const searchInput = document.getElementById("searchInput");

searchInput?.addEventListener("input", async () => {
  const keyword = searchInput.value.trim().toLowerCase();
  const user = auth.currentUser;
  const isAdmin = user && adminUIDs.includes(user.uid); // check admin

  if (keyword === "") {
    // If search is empty -> call fetchMenuItems
    const activeBtn = document.querySelector("[data-category].bg-red-600");
    const selectedCategory = activeBtn ? parseInt(activeBtn.getAttribute("data-category")) : 0;
    fetchMenuItems(isAdmin, selectedCategory);
  }else {
      displaySearchResults(keyword, isAdmin); // display results
  }
});

function displaySearchResults(keyword, isAdmin = false) {
  const container = document.getElementById("menuGrid");
  container.innerHTML = "";
  
  container.className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6";

  const filteredItems = menuItems.filter(item =>
    item.title.toLowerCase().includes(keyword) ||
    item.description?.toLowerCase().includes(keyword)
  );

  // No dishes found
  if (filteredItems.length === 0) {
    const noItemMsg = document.createElement("p");
    noItemMsg.textContent = "No dishes found.";
    noItemMsg.className = "text-gray-500 text-center text-lg col-span-full";
    container.appendChild(noItemMsg);
    return;
  }

  // Display filtered items
  filteredItems.forEach(item => {
    const card = document.createElement("div");
    card.className = "bg-white border rounded-xl overflow-hidden shadow";

    const img = document.createElement("img");
    img.src = item.image || "https://via.placeholder.com/400x300";
    img.alt = item.title;
    img.className = "w-full h-48 object-cover";
    card.appendChild(img);

    const content = document.createElement("div");
    content.className = "p-4";

    const titleRow = document.createElement("h3");
    titleRow.className = "text-lg font-bold text-gray-800 flex justify-between";
    titleRow.innerHTML = `
      <span>${item.title}</span>
      <span class="text-[#DA251D]">$${item.price}</span>
    `;
    content.appendChild(titleRow);

    const desc = document.createElement("p");
    desc.className = "text-sm text-gray-600 mt-1";
    desc.textContent = item.description || "";
    content.appendChild(desc);

    // Admin controls
    if (isAdmin) {
      const controls = document.createElement("div");
      controls.className = "flex justify-end gap-2 mt-3";

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.className = "text-sm bg-yellow-400 px-3 py-1 rounded hover:bg-yellow-500";
      editBtn.onclick = () => {
        editDish(item.id, item.title, item.description, item.price, item.categories);
      };

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.className = "text-sm bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600";
      deleteBtn.onclick = () => {
        deleteDish(item.id);
      };

      controls.appendChild(editBtn);
      controls.appendChild(deleteBtn);
      content.appendChild(controls);
    }

    card.appendChild(content);
    container.appendChild(card);
  });
}



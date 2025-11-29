const firebaseConfig = {
  apiKey: "AIzaSyBOZJwS6_HaHpH75Zh4hFjOUnzFhHeHDk4",
  authDomain: "redfork-5f97e.firebaseapp.com",
  projectId: "redfork-5f97e",
  storageBucket: "redfork-5f97e.appspot.com",
  messagingSenderId: "728620954687",
  appId: "1:728620954687:web:1b7c41cb76c34d2053b48a"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signupForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirm").value;
    const phone = document.querySelector('input[type="tel"]').value.trim();

    if (password !== confirm) {
      alert("Passwords do not match.");
      return;
    }

    try {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;

      await db.collection("users").doc(user.uid).set({
        uid: user.uid,
        name,
        email,
        phone,
        createdAt: new Date().toISOString()
      });

      alert("Account created successfully!");
      window.location.href = "/";
    } catch (error) {
      console.error(error);
      alert("Signup failed: " + error.message);
    }
  });
});

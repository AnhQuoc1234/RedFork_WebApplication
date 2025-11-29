# RedFork: A Restaurant Booking and Management Web App

RedFork is a modern restaurant web application designed to simplify the dining experience for both customers and administrators.
Customers can browse the menu, make table reservations, receive email confirmations, and check in using QR codes.
Admins can manage bookings, menu items, promotions, and customer messages — all from a single dashboard.

---

## Features

### Customer Side
- **Responsive UI:** Built with Tailwind CSS and HTML5 for clean and modern design.
- **Online Booking Form:** Customers can book a table directly from the homepage.
- **Menu Display & Filtering:** Browse and filter dishes by category, name, or price.
- **Contact Form:** Send messages or inquiries directly to the restaurant.
- **QR Check-In:** Receive a personal QR code upon booking for easy restaurant check-in.
- **Profile Page:** View booking history, manage account details, and download QR codes.
- **Google Authentication:** One-click sign-in using Google.
- **Email Notifications:** Automatic confirmation emails after booking or admin reply.

### Admin Side
- **Role-Based Access:** Admins have exclusive access to management dashboards.
- **Menu Management:** Add, edit, delete dishes and upload images.
- **News & Deals:** Create and manage promotional posts and newsletters.
- **Booking Dashboard:** View, edit, or cancel customer bookings; mark as “Checked In.”
- **Contact Management:** View and reply to customer messages via integrated email system.
- **QR Scanner:** Built-in QR code scanner for real-time customer check-in.

---

## System Architecture

RedFork follows a modular front-end and server architecture, combining:
- **Frontend:** HTML5, Tailwind CSS, JavaScript  
- **Backend Framework:** Flask (Python microframework for routing and hosting)  
- **Database:** Firebase Firestore (NoSQL)  
- **Authentication:** Firebase Auth (Email/Password, Google Sign-in)  
- **Cloud Functions:** Used to send automated emails and handle triggers  
- **Deployment:** Flask served via Ngrok domain  

---

## Installation & Setup

### 1. Clone this repository
```bash
git@github.com:AnhQuoc1234/RedFork_Application.git
cd RedFork
```

### 2. Install dependencies
Make sure you have Python and Flask installed.

```bash
python app.py
```

### 3. Access locally
Visit: [http://127.0.0.1:5500](http://127.0.0.1:5500)

### 4. Deploy publicly using Ngrok
```bash
ngrok http 5500
```

---

## Learning Outcomes
- Developed a full-stack web app using Flask and Firebase.  
- Implemented role-based access and dynamic CRUD operations.  
- Integrated automated emails via Firebase Cloud Functions.  
- Applied modern UI/UX practices using Tailwind CSS.  
- Built a real-time QR code check-in system for restaurants.  

---

## License
This project is part of a **Final Year Project** at the University of Greenwich.  

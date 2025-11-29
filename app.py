from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import firebase_admin
from firebase_admin import credentials, auth as firebase_auth
import os
from werkzeug.utils import secure_filename

# Initialize Flask
app = Flask(__name__, static_folder="static", template_folder="templates")
CORS(app)  # Send requests

# Initialize Firebase Admin SDK
cred = credentials.Certificate("firebase_config.json")
firebase_admin.initialize_app(cred)


# Routers
@app.route("/")
def index():
    return render_template("index.html")

#About page
@app.route("/about")
def about():
    return render_template("about.html")

#Menu page
@app.route("/menu")
def menu():
    return render_template("menu.html")

#News page
@app.route("/news")
def news():
    return render_template("news.html")

#Contact Us page
@app.route("/contactus")
def contactus():
    return render_template("contactus.html")

#Login page
@app.route("/login")
def login():
    return render_template("login.html")

#Sign up page
@app.route("/signup")
def signup():
    return render_template("signup.html")

#Terms page
@app.route("/terms")
def terms():
    return render_template("terms.html")

#Policies page
@app.route("/policies")
def policies():
    return render_template("policies.html")

#Forgot Password page
@app.route("/forgot")
def forgot():
    return render_template("forgot.html")

#Reset Password page
@app.route("/reset")
def reset():
    return render_template("reset.html")

#Reservation Policy page
@app.route("/reservation")
def reservation():
    return render_template("reservation.html")

#Admin Manage Booking page
@app.route("/admin_booking")
def admin_booking():
    return render_template("admin_booking.html")

#Admin Manage Contact page
@app.route("/admin_contact")
def admin_contact():
    return render_template("admin_contact.html")

#Profile page
@app.route("/profile")
def profile():
    return render_template("profile.html")

#Admin Qr Scanner page
@app.route("/admin_qrscan")
def admin_qrscan():
    return render_template("admin_qrscan.html")

# Handle Firebase ID token from templates after login/signup
@app.route("/sessionLogin", methods=["POST"])
def session_login():
    try:
        id_token = request.json.get("idToken")
        decoded_token = firebase_auth.verify_id_token(id_token)
        uid = decoded_token["uid"]
        email = decoded_token.get("email", "unknown")

        # Store session logic or user info here
        return jsonify({"status": "success", "uid": uid, "email": email})

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 401


@app.route("/logout", methods=["POST"])
def logout():
    # session.clear()
    return jsonify({"status": "success"})


# Image upload configuration
UPLOAD_FOLDER = os.path.join(app.root_path, "static/icons")
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif"}
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

#Route to upload user avatar/icon
@app.route("/upload_icon", methods=["POST"])
def upload_avatar():
    # Check the post request 
    if "avatar" not in request.files:
        return jsonify({"success": False, "message": "No file uploaded"}), 400
    #Get file and uid from form data
    file = request.files["avatar"]
    uid = request.form.get("uid")
    #Check if uid is provided
    if not uid:
        return jsonify({"success": False, "message": "User Id not Found"}), 400
    #Check if file is selected
    if file.name == "":
        return jsonify({"success": False, "message": "No selected file"}), 400
    #Validate and save file
    if file and allowed_file(file.filename):
        #Secure filename inclduing uid to avoid conflicts
        filename = secure_filename(f"{uid}_{file.filename}")
        #Ensure upload directory exists
        filepath = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
        #Save file to local static folder
        file.save(filepath)

        # URL to access upload file
        file_url = f"/static/icons/{filename}"
        return jsonify({"success": True, "url": file_url})
    #Invalid file format
    return jsonify({"success": False, "message": "Invalid file format"}), 400

# Run app
if __name__ == "__main__":
    app.run(host='0.0.0.0', port =5500,debug=True)


from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return "FoodGuard AI Backend is Running!"

@app.route("/analyze", methods=["POST"])
def analyze():

    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    image = request.files["image"]

    if image.filename == "":
        return jsonify({"error": "No image selected"}), 400

    return jsonify({
        "message": "Image received successfully!",
        "filename": image.filename,
        "status": "Upload successful"
    })

if __name__ == "__main__":
    app.run(debug=True)
    


const MODEL_URL =
"https://teachablemachine.withgoogle.com/models/93ppbjTBM/";

let model;

const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const predictBtn = document.getElementById("predictBtn");
const statusText = document.getElementById("status");
const result = document.getElementById("result");

async function loadModel() {
    try {
        statusText.textContent = "Loading AI Model...";

        model = await tmImage.load(
            MODEL_URL + "model.json",
            MODEL_URL + "metadata.json"
        );

        statusText.textContent =
            "AI Model Loaded Successfully!";

        predictBtn.disabled = false;

    } catch (error) {
        console.error("Model Error:", error);

        statusText.textContent =
            "Model loading failed. Check URL or internet.";
    }
}

// Image upload
imageInput.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please upload a valid image.");
        return;
    }

    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";

    result.style.display = "none";

    statusText.textContent =
        "Image uploaded successfully!";
});

// AI prediction
predictBtn.addEventListener("click", async function() {

    if (!model) {
        statusText.textContent = "AI model is not loaded!";
        return;
    }

    if (!preview.complete || !preview.naturalWidth) {
        statusText.textContent = "Please upload a fruit image!";
        return;
    }

    try {
        predictBtn.disabled = true;

        statusText.textContent =
            "AI is analyzing your fruit...";

        const predictions = await model.predict(preview);

        const best = predictions.reduce((a, b) =>
            a.probability > b.probability ? a : b
        );

        const label = best.className;
        const confidence =
            (best.probability * 100).toFixed(2);

        const lower = label.toLowerCase();

        let freshness = "Unknown";
        let fruit = label;
        let recommendation =
            "Please inspect the fruit manually.";

        if (lower.includes("rotten")) {

            freshness = "Rotten";
            fruit = label.replace(/rotten/i, "").trim();

            recommendation =
                "Avoid eating if the fruit appears spoiled.";

        } else if (lower.includes("fresh")) {

            freshness = "Fresh";
            fruit = label.replace(/fresh/i, "").trim();

            recommendation =
                "Looks fresh. Check it before eating.";
        }

        document.getElementById("fruitName").textContent =
            "Fruit: " + fruit;

        document.getElementById("freshness").textContent =
            "Freshness: " + freshness;

        document.getElementById("confidence").textContent =
            "Confidence: " + confidence + "%";

        document.getElementById("recommendation").textContent =
            recommendation;

 
result.style.display = "block";

function getExpiryCountdown(expiryDate) {

    if (!expiryDate) {
        return "Expiry date unavailable";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);

    const remainingDays = Math.ceil(
        (expiry - today) / (1000 * 60 * 60 * 24)
    );

    if (remainingDays < 0) {
        return "Expired";
    }

    if (remainingDays === 0) {
        return "Expires Today";
    }

    return remainingDays + " Days Remaining";
}

savePrediction({
    fruit: fruit || "Unknown",
    freshness: freshness,
    confidence: confidence,
    recommendation: recommendation
});
        statusText.textContent =
            "Analysis completed successfully!";

    } catch (error) {

        console.error("Prediction Error:", error);

        statusText.textContent =
            "Prediction failed. Check Console for error.";

    } finally {
        predictBtn.disabled = false;
    }
});

// Start AI
predictBtn.disabled = true;
loadModel();

// =====================================
// FOODGUARD AI - HISTORY & SHELF LIFE
// =====================================

// Storage guidance (approximate, not expiry dates)
const shelfLifeGuide = {
    apple: {
        room: 7,
        fridge: 35
    },
    banana: {
        room: 5,
        fridge: 5
    },
    mango: {
        room: 4,
        fridge: 6
    },
    orange: {
        room: 7,
        fridge: 21
    }
};

// Calculate approximate remaining storage time
function getShelfLife(fruit, storage, purchaseDate){}
function calculateExpiryCountdown(fruit, storage, purchaseDate) {

    const key = fruit.toLowerCase().trim();

    if (storage === "freezer") {
        return "Expiry estimate unavailable for freezer storage.";
    }

    const guide = shelfLifeGuide[key];

    if (!guide || !guide[storage]) {
        return "Expiry estimate unavailable.";
    }

    const days = guide[storage];

    const purchased = purchaseDate
        ? new Date(purchaseDate + "T00:00:00")
        : new Date();

    if (isNaN(purchased.getTime())) {
        return "Invalid purchase date.";
    }

    const expiry = new Date(purchased);
    expiry.setDate(expiry.getDate() + days);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    expiry.setHours(0, 0, 0, 0);

    const remainingDays = Math.ceil(
        (expiry - today) / 86400000
    );

    if (remainingDays < 0) {
        return "Expired";
    }

    if (remainingDays === 0) {
        return "Expires Today";
    }

    return remainingDays + " Days Remaining";
}

function getShelfLife(fruit, storage, purchaseDate) {

    const key = fruit.toLowerCase().trim();

    if (storage === "freezer") {
        return "Freezer storage: follow suitable food-freezing guidance.";
    }

    const guide = shelfLifeGuide[key];

    if (!guide) {
        return "No storage estimate available for this fruit.";
    }

    const days = guide[storage];

    if (!days) {
        return "Storage guidance unavailable.";
    }

    const purchased = purchaseDate
        ? new Date(purchaseDate + "T00:00:00")
        : new Date();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const elapsed = Math.max(
        0,
        Math.floor((today - purchased) / 86400000)
    );

    const remaining = Math.max(0, days - elapsed);

    return "Approximate storage guidance: " +
        remaining + " day(s) remaining from the general guide.";
}


// Prevent HTML injection in saved text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Load previous history when website opens
renderHistory();

// ==================================
// STAGE 2 - SMART FOOD ALERT SYSTEM
// ==================================

function getAlertMessage(record) {

    if (record.freshness === "Rotten") {
        return {
            type: "danger",
            title: "Rotten Food Warning!",
            message: "This fruit was classified as rotten. Avoid eating it if it shows signs of spoilage."
        };
    }

    const fruit = record.fruit.toLowerCase().trim();

    const storage =
        document.getElementById("storage")?.value || "room";

    const purchaseDate =
        document.getElementById("purchaseDate")?.value;

    const guide = shelfLifeGuide[fruit];

    if (!guide || storage === "freezer") {
        return {
            type: "info",
            title: "Food Inspection Reminder",
            message: "Check the fruit's condition regularly. No reliable countdown is available."
        };
    }

    const days = guide[storage];

    if (!days || !purchaseDate) {
        return {
            type: "info",
            title: "Storage Reminder",
            message: "Check the fruit regularly and follow safe storage guidance."
        };
    }

    const purchased =
        new Date(purchaseDate + "T00:00:00");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(purchased.getTime()) || purchased > today) {
        return {
            type: "info",
            title: "Check Purchase Date",
            message: "Please enter a valid purchase date."
        };
    }

    const elapsed = Math.floor(
        (today - purchased) / 86400000
    );

    const remaining = days - elapsed;

    if (remaining <= 2) {
        return {
            type: "warning",
            title: "Storage Reminder!",
            message: "The estimated storage window is nearly over. Inspect the fruit before use."
        };
    }

    return {
        type: "success",
        title: "No Immediate Storage Alert",
        message: "Continue checking the fruit's appearance and condition."
    };
}


// Display Smart Alert
function showSmartAlert(record) {

    let alertBox = document.getElementById("smartAlert");

    if (!alertBox) {
        alertBox = document.createElement("div");
        alertBox.id = "smartAlert";
        result.appendChild(alertBox);
    }

    const alert = getAlertMessage(record);

    alertBox.className = "smart-alert " + alert.type;

    alertBox.innerHTML = `
        <h3>${escapeHTML(alert.title)}</h3>
        <p>${escapeHTML(alert.message)}</p>
    `;
}
function renderHistory() {

    const history = JSON.parse(
        localStorage.getItem("foodHistory") || "[]"
    );

    let panel = document.getElementById("historyPanel");

    if (!panel) {
        panel = document.createElement("section");
        panel.id = "historyPanel";

        const result = document.getElementById("result");

        if (result) {
            result.after(panel);
        } else {
            document.body.appendChild(panel);
        }
    }

    const freshCount = history.filter(
        item => item.freshness === "Fresh"
    ).length;

    const rottenCount = history.filter(
        item => item.freshness === "Rotten"
    ).length;

    panel.innerHTML = `
        <h2>FoodGuard Dashboard</h2>

        <p>Total Scans: ${history.length}</p>
        <p>Fresh Fruits: ${freshCount}</p>
        <p>Rotten Fruits: ${rottenCount}</p>

        <h2>Prediction History</h2>

        ${history.length === 0
            ? "<p>No prediction history yet.</p>"
            : history.map(item => `
                <div class="history-card">
                    <h3>${escapeHTML(item.fruit)}</h3>
                    <p>Status: ${escapeHTML(item.freshness)}</p>
                    <p>Confidence: ${escapeHTML(item.confidence)}%</p>
                   <p>${escapeHTML(item.shelfLife)}</p>

<p>Expiry: ${escapeHTML(item.expiryCountdown || "Not available")}</p>

<small>${escapeHTML(item.date)}</small>
                    <small>${escapeHTML(item.date)}</small>
                </div>
            `).join("")
        }

        <button id="clearHistoryBtn" type="button">
            Clear History
        </button>
    `;

    document.getElementById("clearHistoryBtn")
        .addEventListener("click", function() {

            if (confirm("Delete all prediction history?")) {
                localStorage.removeItem("foodHistory");
                renderHistory();
            }
        });
}

function savePrediction(data) {

    const history = JSON.parse(
        localStorage.getItem("foodHistory") || "[]"
    );

    const purchaseDate =
        document.getElementById("purchaseDate")?.value || "";

    const storage =
        document.getElementById("storage")?.value || "room";

    const shelfLife = data.freshness === "Fresh"
        ? getShelfLife(data.fruit, storage, purchaseDate)
        : "Fruit classified as rotten. Do not use shelf-life estimate.";

    const record = {

        fruit: data.fruit,
        freshness: data.freshness,
        confidence: data.confidence,
        date: new Date().toLocaleString(),
        shelfLife: shelfLife,

        expiryCountdown: data.freshness === "Fresh"
            ? calculateExpiryCountdown(data.fruit, storage, purchaseDate)
            : "Not applicable for rotten fruit"
    };

    const alert = getAlertMessage(record);

    record.alertMessage =
        alert.title + ": " + alert.message;

    history.unshift(record);

    localStorage.setItem(
        "foodHistory",
        JSON.stringify(history.slice(0, 50))
    );

    showSmartAlert(record);

    renderHistory();
}

   


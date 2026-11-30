
function showMessage() {
    alert("Welcome to Smart Agriculture!");
}

function searchCrops() {

    // Get search input
    const searchInput = document.getElementById("cropSearch");

    // Convert input into lowercase
    const searchValue = searchInput.value.toLowerCase().trim();

    // Get all crop cards
    const cropCards = document.querySelectorAll("#crops .card");

    // Get message area
    const searchMessage = document.getElementById("searchMessage");

    let visibleCards = 0;

    // Check every crop card
    cropCards.forEach(function(card) {

        const cropText = card.textContent.toLowerCase();

        if (cropText.includes(searchValue)) {

            card.style.display = "block";
            visibleCards++;

        } else {

            card.style.display = "none";

        }

    });

    // Show message if no crop is found
    if (visibleCards === 0) {

        searchMessage.textContent = "No matching crop found.";

    } else {

        searchMessage.textContent = "";

    }
}

function getWeather() {

    const city = document.getElementById("cityInput").value.trim();

    const message = document.getElementById("weatherMessage");

    const result = document.getElementById("weatherResult");

    // Check empty input
    if (city === "") {
        message.textContent = "Please enter a city name.";
        result.style.display = "none";
        return;
    }

    // Show loading message
    message.textContent = "Loading weather information...";
    result.style.display = "none";

    // Get weather data
    fetchWeather(city);
}


async function fetchWeather(city) {

    const message = document.getElementById("weatherMessage");

    const result = document.getElementById("weatherResult");

    try {

        // Step 1: Find city coordinates
        const geoURL =
            "https://geocoding-api.open-meteo.com/v1/search?name="
            + encodeURIComponent(city)
            + "&count=1&language=en&format=json";

        const geoResponse = await fetch(geoURL);

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found!");
        }

        const place = geoData.results[0];

        // Step 2: Get weather information
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        // Step 3: Display weather details
        document.getElementById("weatherLocation").textContent =
            place.name + ", " + place.country;

        document.getElementById("temperature").textContent =
            "Temperature: " + current.temperature_2m + " °C";

        document.getElementById("weatherCondition").textContent =
            "Condition: " + getWeatherCondition(current.weather_code);

        document.getElementById("humidity").textContent =
            "Humidity: " + current.relative_humidity_2m + " %";

        document.getElementById("windSpeed").textContent =
            "Wind Speed: " + current.wind_speed_10m + " km/h";

        document.getElementById("rainfall").textContent =
            "Precipitation: " + current.precipitation + " mm";

        result.style.display = "block";

        message.textContent = "Weather information loaded successfully!";

    } catch (error) {

        message.textContent = error.message ||
            "Unable to load weather information.";

        result.style.display = "none";

    }

}


// Convert weather code into readable condition
function getWeatherCondition(code) {

    const conditions = {
        0: "Clear Sky ☀️",
        1: "Mainly Clear 🌤️",
        2: "Partly Cloudy ⛅",
        3: "Overcast ☁️",
        45: "Fog 🌫️",
        48: "Fog 🌫️",
        51: "Light Drizzle 🌦️",
        53: "Drizzle 🌦️",
        55: "Heavy Drizzle 🌧️",
        61: "Slight Rain 🌧️",
        63: "Moderate Rain 🌧️",
        65: "Heavy Rain 🌧️",
        80: "Rain Showers 🌦️",
        81: "Rain Showers 🌧️",
        82: "Heavy Rain Showers 🌧️",
        95: "Thunderstorm ⛈️"
    };

    return conditions[code] || "Weather condition unavailable";
}

function searchMarketPrices() {

    // Get search input
    const searchInput =
        document.getElementById("marketSearch");

    const searchValue =
        searchInput.value.toLowerCase().trim();

    // Get all table rows
    const rows =
        document.querySelectorAll("#marketTable tbody tr");

    const message =
        document.getElementById("marketMessage");

    let visibleRows = 0;

    // Search each row
    rows.forEach(function(row) {

        const rowText = row.textContent.toLowerCase();

        if (rowText.includes(searchValue)) {

            row.style.display = "";
            visibleRows++;

        } else {

            row.style.display = "none";

        }

    });

    // Display search result
    if (visibleRows === 0) {

        message.textContent = "No matching crop or market found.";

    } else if (searchValue === "") {

        message.textContent = "";

    } else {

        message.textContent =
            visibleRows + " result(s) found.";

    }

}


function submitContact(event) {

    // Stop page from refreshing
    event.preventDefault();

    // Get form values
    const name = document.getElementById("userName").value.trim();

    const email = document.getElementById("userEmail").value.trim();

    const message = document.getElementById("userMessage").value.trim();

    const result = document.getElementById("contactMessage");

    // Check empty values
    if (name === "" || email === "" || message === "") {

        result.textContent = "Please fill all fields.";

        return;
    }

    // Show success message
    result.textContent =
        "Thank you, " + name + "! Your message has been recorded.";

    // Clear form
    document.getElementById("contactForm").reset();
}

/* =================================
   AI CROP SCANNER
================================= */

// Camera stream
let scannerStream = null;

// AI models will be loaded here
let loadedScannerModels = {};

// Add your trained model URLs here later

const SCANNER_MODEL_URLS = {
    leaf: "https://teachablemachine.withgoogle.com/models/uX5R1abFf/",
    crop: ""
};


// Update scanner message
function showScannerStatus(message) {
    document.getElementById("scannerStatus").textContent = message;
}


// OPEN CAMERA
async function startScannerCamera() {

    const video = document.getElementById("scannerVideo");

    try {

        if (!navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia) {

            throw new Error(
                "Camera requires HTTPS or localhost."
            );
        }

        scannerStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: "environment" }
            },
            audio: false
        });

        video.srcObject = scannerStream;

        await video.play();

        document.getElementById("cameraBox").hidden = false;

        showScannerStatus("Camera is ready. Capture your crop photo.");

    } catch (error) {

        showScannerStatus(
            "Camera error: " + error.message
        );

    }
}


// STOP CAMERA
function stopScannerCamera() {

    if (scannerStream) {

        scannerStream.getTracks().forEach(function(track) {
            track.stop();
        });

        scannerStream = null;
    }

    const video = document.getElementById("scannerVideo");

    video.pause();
    video.srcObject = null;

    document.getElementById("cameraBox").hidden = true;

}


// CAPTURE CAMERA PHOTO
function captureScannerPhoto() {

    const video = document.getElementById("scannerVideo");

    const canvas = document.getElementById("scannerCanvas");

    const preview = document.getElementById("scannerPreview");

    if (!video.videoWidth) {

        showScannerStatus("Camera is not ready yet.");
        return;

    }

    canvas.width = video.videoWidth;

    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );

    preview.src = canvas.toDataURL("image/jpeg", 0.9);

    preview.hidden = false;

    document.getElementById("analyzeCropButton").disabled = false;

    document.getElementById("scannerResult").hidden = true;

    stopScannerCamera();

    showScannerStatus("Photo captured successfully!");

}


// SELECT PHOTO FROM GALLERY
function loadGalleryPhoto(event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {

        showScannerStatus("Please select a valid image.");

        return;
    }

    const reader = new FileReader();

    reader.onload = function() {

        const preview = document.getElementById("scannerPreview");

        preview.src = reader.result;

        preview.hidden = false;

        document.getElementById("analyzeCropButton").disabled = false;

        document.getElementById("scannerResult").hidden = true;

        showScannerStatus("Image selected successfully!");

    };

    reader.onerror = function() {

        showScannerStatus("Unable to read the selected image.");

    };

    reader.readAsDataURL(file);

    stopScannerCamera();

    event.target.value = "";

}


// LOAD THE CORRECT AI MODEL
async function loadScannerModel(mode) {

    const modelURL = SCANNER_MODEL_URLS[mode];

    if (!modelURL) {

        throw new Error(
            "AI model URL is missing. Train and connect your model first."
        );

    }

    if (!window.tmImage) {

        throw new Error("AI library could not load. Check your internet connection.");

    }

    if (!loadedScannerModels[mode]) {

        const baseURL = modelURL.endsWith("/")
            ? modelURL
            : modelURL + "/";

        loadedScannerModels[mode] = await window.tmImage.load(
            baseURL + "model.json",
            baseURL + "metadata.json"
        );

    }

    return loadedScannerModels[mode];

}


// ANALYZE CROP PHOTO USING AI
async function analyzeCropPhoto() {

    const preview = document.getElementById("scannerPreview");

    const mode = document.getElementById("scanMode").value;

    const result = document.getElementById("scannerResult");

    if (!preview.src) {

        showScannerStatus("Please select a crop image first.");

        return;

    }

    try {

        showScannerStatus("Loading AI model and analyzing image...");

        const model = await loadScannerModel(mode);

        const predictions = await model.predict(preview);

        // Find the highest scoring prediction
        const bestPrediction = predictions.reduce(
            function(best, current) {

                return current.probability > best.probability
                    ? current
                    : best;

            }
        );

        const className = bestPrediction.className;

        const score = bestPrediction.probability;

        let advice = "";

        // Check whether the selected mode matches the model result
        const validLeafClasses = [
            "Healthy Leaf",
            "Diseased Leaf",
            "Other / Unclear"
        ];

        const validCropClasses = [
            "Healthy Crop",
            "Unhealthy Crop",
            "Other / Unclear"
        ];

        const validClasses = mode === "leaf"
            ? validLeafClasses
            : validCropClasses;

        if (!validClasses.includes(className)) {

            document.getElementById("scannerDiagnosis").textContent =
                "Image type may not match selected mode.";

            document.getElementById("scannerAdvice").textContent =
                "Please select the correct scanning mode and try again.";

        }

        else if (score < 0.65) {

            document.getElementById("scannerDiagnosis").textContent =
                "Uncertain Result";

            document.getElementById("scannerAdvice").textContent =
                "Please capture a clearer image in good lighting and try again.";

        }

        else {

            // Leaf disease suggestions
            const solutions = {

                "Healthy Leaf":
                    "No obvious disease pattern was detected in this image. Continue monitoring the leaves regularly.",

                "Diseased Leaf":
                    "Possible leaf disease or damage detected. Inspect both sides of the leaf, separate badly affected samples for examination, and consult an agricultural expert before treatment.",

                "Healthy Crop":
                    "The crop appears healthy according to the model. Continue monitoring soil moisture and plant growth.",

                "Unhealthy Crop":
                    "Possible crop stress detected. Check soil moisture, drainage, pests and nutrient conditions. Consult a local agriculture expert.",

                "Other / Unclear":
                    "The image is unclear or may not contain the target crop. Please capture another photo."
            };

            advice = solutions[className] ||
                "Please consult an agriculture expert.";

            document.getElementById("scannerDiagnosis").textContent =
                className;

            document.getElementById("scannerAdvice").textContent =
                advice;

        }

        document.getElementById("scannerConfidence").textContent =
            Math.round(score * 100) + "% model score";

        result.hidden = false;

        showScannerStatus("AI image analysis completed!");

    } catch (error) {

        showScannerStatus(error.message);

        console.error("Scanner error:", error);

    }

}

    
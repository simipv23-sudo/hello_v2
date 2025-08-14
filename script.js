const URL = "https://teachablemachine.withgoogle.com/models/8SNEpK8O0/";

let model, webcam, labelContainer, maxPredictions;
let isCameraMode = true;

// Load model
async function init() {
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    labelContainer = document.getElementById("label-container");

    if (isCameraMode) {
        startCamera();
    }
}

// Start webcam
async function startCamera() {
    document.getElementById("image-preview").style.display = "none";
    document.getElementById("webcam-container").style.display = "block";

    webcam = new tmImage.Webcam(300, 300, true); // width, height, flip
    await webcam.setup();
    await webcam.play();
    window.requestAnimationFrame(loop);

    document.getElementById("webcam-container").innerHTML = "";
    document.getElementById("webcam-container").appendChild(webcam.canvas);
}

async function loop() {
    webcam.update();
    await predict(webcam.canvas);
    window.requestAnimationFrame(loop);
}

// Handle file upload
document.getElementById("fileInput").addEventListener("change", handleFileUpload);

function handleFileUpload(event) {
    isCameraMode = false;
    const file = event.target.files[0];
    if (!file) return;

    document.getElementById("webcam-container").style.display = "none";
    const preview = document.getElementById("image-preview");
    preview.style.display = "block";
    preview.innerHTML = "";

    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.onload = async () => {
        await predict(img);
    };
    preview.appendChild(img);
}

// Prediction
async function predict(input) {
    const prediction = await model.predict(input);
    labelContainer.innerHTML = "";
    prediction.forEach(p => {
        const label = document.createElement("div");
        label.innerText = `${p.className}: ${(p.probability * 100).toFixed(2)}%`;
        labelContainer.appendChild(label);
    });
}

// Button handlers
document.getElementById("cameraBtn").addEventListener("click", () => {
    isCameraMode = true;
    startCamera();
});
document.getElementById("uploadBtn").addEventListener("click", () => {
    document.getElementById("fileInput").click();
});

// Initialize on load with camera mode
init();

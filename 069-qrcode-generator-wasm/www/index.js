import * as wasm from "qrcode_generator_wasm";

const textInput = document.getElementById("text");
const ecSelect = document.getElementById("ec-level");
const microCheckbox = document.getElementById("micro-qr");
const darkColorInput = document.getElementById("dark-color");
const lightColorInput = document.getElementById("light-color");
const formatSelect = document.getElementById("format");
const outputDiv = document.getElementById("output");
const errorDiv = document.getElementById("error");

function generate() {
    const text = textInput.value;
    const ecLevelStr = ecSelect.value;
    const isMicro = microCheckbox.checked;
    const darkColor = darkColorInput.value;
    const lightColor = lightColorInput.value;
    const format = formatSelect.value;

    let ecLevel;
    switch (ecLevelStr) {
        case "L": ecLevel = wasm.QrErrorCorrectionLevel.L; break;
        case "M": ecLevel = wasm.QrErrorCorrectionLevel.M; break;
        case "Q": ecLevel = wasm.QrErrorCorrectionLevel.Q; break;
        case "H": ecLevel = wasm.QrErrorCorrectionLevel.H; break;
    }

    try {
        let result;
        if (format === "svg") {
            result = wasm.generate_svg(text, ecLevel, isMicro, darkColor, lightColor);
            outputDiv.innerHTML = result;
        } else {
            result = wasm.generate_png_data_url(text, ecLevel, isMicro, darkColor, lightColor);
            outputDiv.innerHTML = `<img src="${result}" />`;
        }
        errorDiv.textContent = "";
    } catch (e) {
        errorDiv.textContent = "Error: " + e;
        outputDiv.innerHTML = "";
    }
}

document.getElementById("generate-btn").addEventListener("click", generate);
textInput.addEventListener("input", generate);
ecSelect.addEventListener("change", generate);
microCheckbox.addEventListener("change", generate);
darkColorInput.addEventListener("input", generate);
lightColorInput.addEventListener("input", generate);
formatSelect.addEventListener("change", generate);

// Initial generation
// Wait for WASM to be loaded if necessary, but import * usually handles it.
generate();

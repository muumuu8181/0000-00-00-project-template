import * as wasm from "markdown-to-html-wasm";

const input = document.getElementById("input");
const output = document.getElementById("output");

function update() {
    const markdown = input.value;
    try {
        const html = wasm.convert(markdown);
        output.innerHTML = html;
    } catch (e) {
        console.error("Conversion error:", e);
        output.innerHTML = "<p style='color:red'>Error converting markdown</p>";
    }
}

input.addEventListener("input", update);

// Initial render
update();

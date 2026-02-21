import init, { compute_diff } from "text-diff-wasm";

async function run() {
    await init();

    document.getElementById("compare").onclick = () => {
        const oldText = document.getElementById("old").value;
        const newText = document.getElementById("new").value;
        try {
            const result = compute_diff(oldText, newText);
            document.getElementById("output").textContent = JSON.stringify(result, null, 2);
        } catch (e) {
            console.error(e);
            document.getElementById("output").textContent = "Error: " + e;
        }
    };
}

run();

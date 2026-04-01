import init, { WasmCsvParser } from '../../pkg/csv_parser_wasm.js';

const fileInput = document.getElementById('fileInput');
const output = document.getElementById('output');
const stats = document.getElementById('stats');

async function main() {
  await init(); // Initialize Wasm module

  fileInput.addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    output.innerHTML = 'Parsing...';
    stats.style.display = 'none';

    const startTime = performance.now();
    let rowCount = 0;

    try {
      // Initialize parser with comma delimiter (44)
      const parser = new WasmCsvParser(44);

      const stream = file.stream();
      const reader = stream.getReader();

      let firstChunk = true;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Push chunk to Wasm parser
        // value is a Uint8Array
        const results = parser.push_chunk(value);

        if (results.length > 0) {
          rowCount += results.length;

          // Show preview of the first few rows
          if (firstChunk) {
            const preview = document.createElement('pre');
            // Take up to 5 rows
            const slice = results.slice(0, 5);
            preview.textContent = JSON.stringify(slice, null, 2);
            output.innerHTML = '<h3>First 5 rows preview:</h3>';
            output.appendChild(preview);
            if (results.length > 5) {
                 const more = document.createElement('p');
                 more.textContent = '...';
                 output.appendChild(more);
            }
            firstChunk = false;
          }
        }
      }

      // Handle any remaining data
      const finalResults = parser.finish();
      rowCount += finalResults.length;

      if (firstChunk && finalResults.length > 0) {
            const preview = document.createElement('pre');
            preview.textContent = JSON.stringify(finalResults.slice(0, 5), null, 2);
            output.innerHTML = '<h3>First 5 rows preview:</h3>';
            output.appendChild(preview);
            firstChunk = false;
      }

      const endTime = performance.now();
      const duration = (endTime - startTime).toFixed(2);

      stats.textContent = `Successfully parsed ${rowCount} rows in ${duration}ms using WebAssembly.`;
      stats.style.display = 'block';

    } catch (err) {
      console.error(err);
      output.innerHTML = `<div class="error">Error parsing file: ${err}</div>`;
    }
  });
}

main().catch(console.error);

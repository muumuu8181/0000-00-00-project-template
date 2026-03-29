import init, { CsvParser, StreamParser } from '../pkg/csv_parser_wasm.js';

await init();

const fileInput = document.getElementById('fileInput');
const parseBtn = document.getElementById('parseBtn');
const streamBtn = document.getElementById('streamBtn');
const output = document.getElementById('output');
const status = document.getElementById('status');
const inferCheck = document.getElementById('infer');
const delimiterInput = document.getElementById('delimiter');

function log(msg) {
    status.textContent = msg;
    console.log(msg);
}

function display(data, count) {
    if (data.length > 0) {
        // Debugging info
        const first = data[0];
        if (first instanceof Map) {
            log('Result is Map! Converting...');
            data = data.map(m => Object.fromEntries(m));
        } else {
             // log('Result is Object: ' + Object.keys(first));
        }
    }

    let text = JSON.stringify(data.slice(0, 10), null, 2);
    if (count > 10) {
        text += `\n...and ${count - 10} more items`;
    }
    output.textContent = text;
}

parseBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];
    if (!file) return alert('Select a file first');

    output.textContent = 'Processing...';
    log('Reading file...');

    try {
        const text = await file.text();
        const delim = delimiterInput.value || ',';
        const infer = inferCheck.checked;

        log('Parsing...');
        const start = performance.now();
        const parser = new CsvParser(delim);
        const result = parser.parse(text, infer);
        const end = performance.now();

        log(`Bulk Parsed ${result.length} rows in ${(end - start).toFixed(2)}ms`);
        display(result, result.length);
    } catch (e) {
        log('Error: ' + e);
        console.error(e);
    }
});

streamBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];
    if (!file) return alert('Select a file first');

    output.textContent = 'Processing...';
    log('Streaming file...');

    try {
        const delim = delimiterInput.value || ',';
        const parser = new StreamParser(delim);

        const stream = file.stream();
        const reader = stream.getReader();

        let totalRows = 0;
        let sampleRows = [];
        const start = performance.now();

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            // value is Uint8Array
            const rows = parser.feed(value);
            totalRows += rows.length;
            if (sampleRows.length < 10) {
                sampleRows.push(...rows);
            }
        }

        const lastRows = parser.finish();
        totalRows += lastRows.length;
        if (sampleRows.length < 10) sampleRows.push(...lastRows);

        const end = performance.now();
        log(`Stream Parsed ${totalRows} rows in ${(end - start).toFixed(2)}ms`);
        display(sampleRows, totalRows);
    } catch (e) {
        log('Error: ' + e);
        console.error(e);
    }
});

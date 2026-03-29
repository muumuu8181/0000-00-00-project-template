import init, { FuzzySearcher } from '../pkg/fuzzy_search_wasm.js';

async function run() {
    await init();
    document.querySelector('p').textContent = "WASM Loaded! Ready to search.";

    const searcher = new FuzzySearcher();

    // Add sample documents
    const docs = [
        { id: "1", content: "The quick brown fox jumps over the lazy dog" },
        { id: "2", content: "Fuzzy search is awesome with WebAssembly" },
        { id: "3", content: "Rust provides memory safety and performance" },
        { id: "4", content: "Nucleo matcher is fast" },
        { id: "5", content: "Aho-Corasick algorithm for exact matching" },
        { id: "6", content: "React, Vue, Svelte are popular frontend frameworks" },
        { id: "7", content: "Backend development with Node.js and Python" },
    ];

    docs.forEach(doc => searcher.add_document(doc.id, doc.content));
    console.log("Documents added");

    const input = document.getElementById('search-input');
    input.disabled = false;

    input.addEventListener('input', (e) => {
        const query = e.target.value;
        if (!query) {
            document.getElementById('results').innerHTML = '';
            return;
        }

        // Use fuzzy search by default
        const fuzzyResults = searcher.search(query);
        // Also try exact search just to log/compare or if user prefixes with "exact:"
        // const exactResults = searcher.search_exact(query);

        renderResults(fuzzyResults);
    });
}

function renderResults(results) {
    const container = document.getElementById('results');
    container.innerHTML = results.map(r => `
        <div class="result">
            <strong>${r.content}</strong>
            <span class="score">Score: ${r.score} (ID: ${r.id})</span>
        </div>
    `).join('');
}

run().catch(console.error);

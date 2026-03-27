import init, { parse_url } from 'url-parser-wasm';

const input = document.getElementById('input');
const parseBtn = document.getElementById('parseBtn');
const wasmOutput = document.getElementById('wasmOutput');
const nativeOutput = document.getElementById('nativeOutput');

// Initialize WASM module
init().then(() => {
  console.log('WASM Loaded');
  parseBtn.disabled = false;
});

parseBtn.addEventListener('click', () => {
  const url = input.value;
  if (!url) return;

  // Clear outputs
  wasmOutput.textContent = 'Parsing...';
  nativeOutput.textContent = 'Parsing...';

  // Native JS
  try {
    const u = new URL(url);
    nativeOutput.textContent = JSON.stringify({
      href: u.href,
      protocol: u.protocol,
      username: u.username,
      password: u.password,
      host: u.host,
      hostname: u.hostname,
      port: u.port,
      pathname: u.pathname,
      search: u.search,
      hash: u.hash,
      origin: u.origin,
    }, null, 2);
    nativeOutput.style.color = 'black';
  } catch (e) {
    nativeOutput.textContent = `Error: ${e.message}`;
    nativeOutput.style.color = 'red';
  }

  // WASM Rust
  try {
    const result = parse_url(url);
    wasmOutput.textContent = JSON.stringify(result, null, 2);
    wasmOutput.style.color = 'black';
  } catch (e) {
    // Detailed error object from Rust or JS Error
    if (e instanceof Error) {
        wasmOutput.textContent = e.toString();
    } else {
        wasmOutput.textContent = JSON.stringify(e, null, 2);
    }
    wasmOutput.style.color = 'red';
  }
});

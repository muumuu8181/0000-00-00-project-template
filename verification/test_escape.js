
function escapeHtml(unsafe) {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
         .replace(/&/g, '&amp;')
         .replace(/</g, '&lt;')
         .replace(/>/g, '&gt;')
         .replace(/"/g, '&quot;')
         .replace(/'/g, '&#039;');
}

const testCases = [
    { input: '<script>alert(1)</script>', expected: '&lt;script&gt;alert(1)&lt;/script&gt;' },
    { input: 'Hello & World', expected: 'Hello &amp; World' },
    { input: '"Quoted"', expected: '&quot;Quoted&quot;' },
    { input: "'Single Quoted'", expected: '&#039;Single Quoted&#039;' }
];

testCases.forEach(({ input, expected }) => {
    const result = escapeHtml(input);
    if (result === expected) {
        console.log(`PASS: ${input} -> ${result}`);
    } else {
        console.error(`FAIL: ${input} -> ${result} (Expected: ${expected})`);
        process.exit(1);
    }
});

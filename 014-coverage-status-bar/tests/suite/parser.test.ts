import * as assert from 'assert';
import { parseLcov } from '../../src/utils/lcovParser';

suite('LCOV Parser Test Suite', () => {

  test('Parses valid LCOV content correctly', () => {
    const lcovContent = `
SF:src/foo.ts
DA:1,1
DA:2,0
LH:1
LF:2
end_of_record
SF:src/bar.ts
DA:1,1
LH:1
LF:1
end_of_record
    `;

    const result = parseLcov(lcovContent);

    // Total: (1+1) / (2+1) = 2/3 = 66.66%
    assert.strictEqual(result.total, 66.67);
    assert.strictEqual(result.files['src/foo.ts'], 50);
    assert.strictEqual(result.files['src/bar.ts'], 100);
  });

  test('Parses LCOV content with only one file', () => {
    const lcovContent = `
SF:src/baz.ts
LH:10
LF:10
end_of_record
    `;
    const result = parseLcov(lcovContent);
    assert.strictEqual(result.total, 100);
    assert.strictEqual(result.files['src/baz.ts'], 100);
  });

  test('Throws error for empty content', () => {
    assert.throws(() => parseLcov(''), /Coverage content is empty/);
    assert.throws(() => parseLcov('   '), /Coverage content is empty/);
  });

  test('Throws error for invalid format (no records)', () => {
    const invalidContent = `
SF:src/foo.ts
DA:1,1
No end_of_record here
    `;
    assert.throws(() => parseLcov(invalidContent), /Invalid LCOV format: No records found/);
  });

  test('Handles file with 0 lines found (division by zero)', () => {
    const content = `
SF:src/empty.ts
LH:0
LF:0
end_of_record
    `;
    const result = parseLcov(content);
    assert.strictEqual(result.files['src/empty.ts'], 100); // 0/0 -> 100% coverage usually implies "fully covered" (empty) or "not covered" (0%).
    // In my code: currentFound > 0 ? ... : 100;
    // So expected 100.
    assert.strictEqual(result.total, 0); // Total found is 0. Code: totalFound > 0 ? ... : 0;
  });

  test('Handles mixed valid and empty files', () => {
       const content = `
SF:src/valid.ts
LH:5
LF:10
end_of_record
SF:src/empty.ts
LH:0
LF:0
end_of_record
    `;
    const result = parseLcov(content);
    // Total found = 10. Total hits = 5. Result 50%.
    assert.strictEqual(result.total, 50);
    assert.strictEqual(result.files['src/valid.ts'], 50);
    assert.strictEqual(result.files['src/empty.ts'], 100);
  });
});

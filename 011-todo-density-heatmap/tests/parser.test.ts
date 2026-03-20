import * as assert from 'assert';
import { TextParser } from '../src/core/parser';

suite('TextParser Test Suite', () => {
    let parser: TextParser;

    setup(() => {
        parser = new TextParser();
    });

    test('Normal case: should find TODO, FIXME, HACK', () => {
        const text = `
// TODO: Implement this feature
console.log('hello');
// FIXME: Bug here
// HACK: Quick fix
        `;
        const result = parser.parse(text);
        assert.strictEqual(result.length, 3);
        assert.strictEqual(result[0].type, 'TODO');
        assert.strictEqual(result[0].text, 'Implement this feature');
        assert.strictEqual(result[1].type, 'FIXME');
        assert.strictEqual(result[1].text, 'Bug here');
        assert.strictEqual(result[2].type, 'HACK');
        assert.strictEqual(result[2].text, 'Quick fix');
    });

    test('Abnormal case: no comments', () => {
        const text = `console.log('hello');`;
        const result = parser.parse(text);
        assert.strictEqual(result.length, 0);
    });

    test('Boundary case: empty string', () => {
        const result = parser.parse('');
        assert.strictEqual(result.length, 0);
    });

    test('Boundary case: comment at end of file without newline', () => {
        const text = `// TODO: Last line`;
        const result = parser.parse(text);
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].text, 'Last line');
    });

    test('Edge case: multiple tags on one line (only first matched by default regex behavior)', () => {
        const text = `// TODO: First task // FIXME: Second task`;
        const result = parser.parse(text);
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].type, 'TODO');
        // It captures the rest of the line
        assert.ok(result[0].text.includes('FIXME: Second task'));
    });
});

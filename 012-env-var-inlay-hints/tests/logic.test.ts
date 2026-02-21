import { expect } from 'chai';
import { EnvLogic } from '../src/envLogic';

describe('EnvLogic', () => {
  const envContent = `
API_KEY=1234567890
SECRET=secret
SHORT=hi
VERY_SHORT=a
  `;

  const logic = new EnvLogic(envContent);

  it('should parse environment variables', () => {
    const vars = logic.getEnvVars();
    expect(vars['API_KEY']).to.equal('1234567890');
    expect(vars['SECRET']).to.equal('secret');
  });

  it('should find matches in code', () => {
    const code = `
      console.log(process.env.API_KEY);
      const s = process.env.SECRET;
    `;
    const matches = logic.findMatches(code);
    expect(matches).to.have.lengthOf(2);
    expect(matches[0].key).to.equal('API_KEY');
    expect(matches[1].key).to.equal('SECRET');
  });

  it('should generate hints with masked values', () => {
    const code = 'process.env.API_KEY';
    const hints = logic.generateHints(code);
    expect(hints).to.have.lengthOf(1);
    expect(hints[0].maskedValue).to.equal('12...');
    expect(hints[0].isMissing).to.be.false;
  });

  it('should handle short values correctly', () => {
    const code = 'process.env.SHORT';
    const hints = logic.generateHints(code);
    expect(hints[0].maskedValue).to.equal('**');
  });

  it('should handle very short values correctly', () => {
    const code = 'process.env.VERY_SHORT';
    const hints = logic.generateHints(code);
    expect(hints[0].maskedValue).to.equal('*');
  });

  it('should handle missing variables', () => {
    const code = 'process.env.MISSING_VAR';
    const hints = logic.generateHints(code);
    expect(hints[0].isMissing).to.be.true;
    expect(hints[0].maskedValue).to.equal('MISSING');
  });

  it('should support import.meta.env', () => {
    const code = 'import.meta.env.API_KEY';
    const matches = logic.findMatches(code);
    expect(matches).to.have.lengthOf(1);
    expect(matches[0].key).to.equal('API_KEY');
  });

  it('should handle multiple occurrences', () => {
    const code = 'process.env.API_KEY; process.env.API_KEY';
    const hints = logic.generateHints(code);
    expect(hints).to.have.lengthOf(2);
    expect(hints[0].positionIndex).to.not.equal(hints[1].positionIndex);
  });

  it('should ignore non-env property access', () => {
      const code = 'process.cwd()';
      const matches = logic.findMatches(code);
      expect(matches).to.have.lengthOf(0);
  });
});

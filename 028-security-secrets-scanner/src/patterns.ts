export interface SecretPattern {
  name: string;
  pattern: RegExp;
  description: string;
}

export const SECRET_PATTERNS: SecretPattern[] = [
  {
    name: 'AWS Access Key ID',
    pattern: /(A3T[A-Z0-9]|AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}/,
    description: 'AWS Access Key ID detected',
  },
  {
    name: 'AWS Secret Access Key',
    // Removed = from lookbehind to allow KEY=VALUE patterns
    // Escaped forward slashes inside regex literal
    pattern: /(?<![A-Za-z0-9\/+])[A-Za-z0-9\/+=]{40}(?![A-Za-z0-9\/+=])/,
    description: 'AWS Secret Access Key detected',
  },
  {
    name: 'Google API Key',
    // Escaped hyphen or placed at end to avoid range interpretation
    pattern: /AIza[0-9A-Za-z\-_]{35}/,
    description: 'Google API Key detected',
  },
  {
    name: 'Slack Token',
    pattern: /xox[baprs]-([0-9a-zA-Z]{10,48})?/,
    description: 'Slack Token detected',
  },
  {
    name: 'Private Key',
    pattern: /-----BEGIN ((EC|PGP|DSA|RSA|OPENSSH) )?PRIVATE KEY( BLOCK)?-----/,
    description: 'Private Key block detected',
  },
  {
    name: 'Generic API Key',
    pattern: /[a-zA-Z0-9]{32,45}/,
    description: 'Potential Generic API Key (High Entropy Check Required)',
  },
];

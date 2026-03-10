export interface PasswordOptions {
  length: number;
  useUppercase: boolean;
  useLowercase: boolean;
  useNumbers: boolean;
  useSymbols: boolean;
  pronounceable: boolean;
}

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

export function generatePassword(options: PasswordOptions): string {
  const { length, useUppercase, useLowercase, useNumbers, useSymbols, pronounceable } = options;

  if (pronounceable) {
    return generatePronounceable(length, useUppercase, useNumbers, useSymbols);
  }

  let charset = '';
  if (useLowercase) charset += LOWERCASE;
  if (useUppercase) charset += UPPERCASE;
  if (useNumbers) charset += NUMBERS;
  if (useSymbols) charset += SYMBOLS;

  if (charset === '') return '';

  const array = new Uint32Array(length);
  crypto.getRandomValues(array);

  let password = '';
  for (let i = 0; i < length; i++) {
    password += charset[array[i] % charset.length];
  }
  return password;
}

function generatePronounceable(length: number, useUppercase: boolean, useNumbers: boolean, useSymbols: boolean): string {
    const vowels = 'aeiou';
    const consonants = 'bcdfghjklmnpqrstvwxyz';
    let password = '';

    const randomBytes = new Uint8Array(length + 10); // buffer for random decisions
    crypto.getRandomValues(randomBytes);
    let randIdx = 0;

    let isConsonant = randomBytes[randIdx++] % 2 === 0;

    for (let i = 0; i < length; i++) {
        const source = isConsonant ? consonants : vowels;
        // Use a 32-bit random number for better distribution if needed, but for char selection byte is okay if uniform enough.
        // But let's use getRandomValues properly for indices.
        const idx = crypto.getRandomValues(new Uint32Array(1))[0] % source.length;
        let char = source[idx];

        if (useUppercase && (i === 0 || randomBytes[randIdx++] % 10 === 0)) {
            char = char.toUpperCase();
        }

        password += char;
        isConsonant = !isConsonant;
        if (randIdx >= randomBytes.length) {
            crypto.getRandomValues(randomBytes);
            randIdx = 0;
        }
    }

    // Inject numbers/symbols if requested
    if (useNumbers) {
        const count = Math.max(1, Math.floor(length / 5));
        for(let k=0; k<count; k++) {
            const pos = crypto.getRandomValues(new Uint32Array(1))[0] % length;
            const num = NUMBERS[crypto.getRandomValues(new Uint32Array(1))[0] % NUMBERS.length];
            password = password.substring(0, pos) + num + password.substring(pos+1);
        }
    }

    if (useSymbols) {
        const count = Math.max(1, Math.floor(length / 6));
        for(let k=0; k<count; k++) {
             const pos = crypto.getRandomValues(new Uint32Array(1))[0] % length;
             const sym = SYMBOLS[crypto.getRandomValues(new Uint32Array(1))[0] % SYMBOLS.length];
             password = password.substring(0, pos) + sym + password.substring(pos+1);
        }
    }

    return password;
}

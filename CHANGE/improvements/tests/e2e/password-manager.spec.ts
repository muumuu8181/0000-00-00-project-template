
import { test, expect } from '@playwright/test';
import * as crypto from 'crypto';

// Helper to generate TOTP in Node environment
function base32Decode(base32: string): Uint8Array {
  const BASE32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let cleaned = base32.toUpperCase().replace(/=+$/, '');
  let bits = '';
  for (let i = 0; i < cleaned.length; i++) {
    const val = BASE32_CHARS.indexOf(cleaned[i]);
    if (val === -1) throw new Error('Invalid Base32 character');
    bits += val.toString(2).padStart(5, '0');
  }
  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(bits.substr(i * 8, 8), 2);
  }
  return bytes;
}

function generateTOTP(secret: string): string {
    const keyBytes = base32Decode(secret);
    const counter = Math.floor(Date.now() / 1000 / 30);
    const counterBytes = Buffer.alloc(8);
    let temp = counter;
    for (let i = 7; i >= 0; i--) {
        counterBytes[i] = temp & 0xff;
        temp = Math.floor(temp / 256);
    }

    // Node crypto HMAC
    const hmac = crypto.createHmac('sha1', keyBytes);
    hmac.update(counterBytes);
    const signature = hmac.digest();

    const offset = signature[signature.length - 1] & 0xf;
    const binary =
        ((signature[offset] & 0x7f) << 24) |
        ((signature[offset + 1] & 0xff) << 16) |
        ((signature[offset + 2] & 0xff) << 8) |
        (signature[offset + 3] & 0xff);

    const otp = binary % 1000000;
    return otp.toString().padStart(6, '0');
}

test.describe('Password Manager E2E', () => {
  test('Complete setup flow and add password', async ({ page }) => {
    // 1. Go to page
    console.log('Navigating to password manager...');
    await page.goto('http://localhost:3000/CREATE/web/password-manager/index.html');

    // 2. Setup - Password
    await expect(page.getByText('初期セットアップ')).toBeVisible();
    await page.getByLabel('マスターパスワード').fill('TestPass123');
    await page.getByLabel('パスワード確認').fill('TestPass123');
    await page.getByRole('button', { name: '次へ' }).click();

    // 3. Setup - TOTP
    await expect(page.getByText('2要素認証 (2FA) を設定します')).toBeVisible();
    const secretElement = page.locator('strong');
    const secret = await secretElement.innerText();
    const code = generateTOTP(secret);

    await page.getByLabel('確認コード (6桁)').fill(code);
    await page.getByRole('button', { name: '完了' }).click();

    // 4. Setup Complete -> Login
    await expect(page.getByText('ログイン', { exact: true }).or(page.getByRole('heading', { name: 'ログイン' }))).toBeVisible();

    // 5. Login
    await page.getByLabel('マスターパスワード').fill('TestPass123');
    await page.getByRole('button', { name: '次へ' }).click();

    // 6. Login - TOTP
    await expect(page.getByText('2FA コード')).toBeVisible();
    const loginCode = generateTOTP(secret);
    await page.getByLabel('2FA コード').fill(loginCode);
    await page.getByRole('button', { name: 'ログイン' }).click();

    // 7. Dashboard
    await expect(page.getByText('保管庫 (0)')).toBeVisible();

    // 8. Add Password
    await page.getByRole('button', { name: '追加' }).click();
    await page.getByLabel('URL (またはサービス名)').fill('example.com');
    await page.getByLabel('ユーザー名 / Email').fill('user@example.com');
    // Using placeholder or label for password field in form
    // The form has "パスワード" label, but "パスワード確認" also has "パスワード" in it? No, label is distinct.
    // Wait, Setup has "マスターパスワード". AccountForm has "パスワード".
    // I should be specific.
    const inputs = await page.getByLabel('パスワード').all();
    // Assuming the modal is the only visible form, or use locator within form.
    await inputs[0].fill('Secret123!');

    await page.getByRole('button', { name: '保存' }).click();

    // 9. Verify List
    await expect(page.getByText('example.com', { exact: true })).toBeVisible();
    await expect(page.getByText('保管庫 (1)')).toBeVisible();
  });
});

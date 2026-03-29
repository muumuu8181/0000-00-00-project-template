const { spawn } = require('child_process');

console.log('🧪 Starting Auth Verification...');

// Start Backend Server
const server = spawn('node', ['CREATE/server/index.js'], {
    stdio: 'pipe',
    env: { ...process.env } // Use default port 3001
});

let serverStarted = false;

server.stdout.on('data', (data) => {
    // console.log(`[Server]: ${data}`);
    if (!serverStarted && data.toString().includes('Backend Server running')) {
        serverStarted = true;
        console.log('✅ Server started on port 3001.');
        // Give it a moment to fully init
        setTimeout(runTests, 1000);
    }
});

server.stderr.on('data', (data) => console.error(`[Server Error]: ${data}`));

// Helper to parse cookies from Set-Cookie headers
function parseCookies(response) {
    const cookies = {};
    // Node's fetch implements getSetCookie() in newer versions, or we check get('set-cookie')
    // Note: get('set-cookie') usually only returns the first one if multiple are set, which is a known issue in some fetch implementations.
    // But Node 22 likely supports headers.getSetCookie().

    let cookieList = [];
    if (typeof response.headers.getSetCookie === 'function') {
        cookieList = response.headers.getSetCookie();
    } else {
        // Fallback (might miss cookies)
        const c = response.headers.get('set-cookie');
        if (c) cookieList.push(c);
    }

    cookieList.forEach(c => {
        const parts = c.split(';');
        const [key, value] = parts[0].split('=');
        if (key && value) cookies[key.trim()] = value.trim();
    });
    return cookies;
}

async function runTests() {
    try {
        const baseUrl = 'http://127.0.0.1:3001';

        // 1. Initiate Login
        console.log('\n--- Test 1: Initiate Login ---');
        const loginRes = await fetch(`${baseUrl}/auth/login/google`, { redirect: 'manual' });
        console.log('Status:', loginRes.status);

        if (loginRes.status !== 302) throw new Error(`Expected 302 redirect, got ${loginRes.status}`);

        const redirectUrl = loginRes.headers.get('location');
        console.log('Redirect URL:', redirectUrl);

        const cookies1 = parseCookies(loginRes);
        console.log('Cookies set:', Object.keys(cookies1));

        if (!cookies1.auth_state || !cookies1.auth_verifier) throw new Error('Missing auth cookies (auth_state, auth_verifier)');

        // 2. Follow Redirect to Mock Provider
        console.log('\n--- Test 2: Mock Provider Authorization ---');
        // We follow the redirect manually to capture the next redirect
        const providerRes = await fetch(redirectUrl, { redirect: 'manual' });
        console.log('Status:', providerRes.status);

        if (providerRes.status !== 302) throw new Error('Expected 302 redirect from provider');

        const callbackUrl = providerRes.headers.get('location');
        console.log('Callback URL:', callbackUrl);

        if (!callbackUrl.includes('/auth/callback/google')) throw new Error('Invalid callback URL');
        if (!callbackUrl.includes('code=')) throw new Error('Missing code in callback');

        // 3. Callback (Exchange Code)
        console.log('\n--- Test 3: Auth Callback ---');
        // Construct Cookie header from previous step
        const cookieHeader1 = Object.entries(cookies1).map(([k,v]) => `${k}=${v}`).join('; ');

        const callbackRes = await fetch(callbackUrl, {
            headers: { 'Cookie': cookieHeader1 },
            redirect: 'manual'
        });

        console.log('Status:', callbackRes.status);
        // Expect 302 redirect to frontend
        if (callbackRes.status !== 302) {
             const text = await callbackRes.text();
             console.log('Response body:', text);
             throw new Error(`Expected 302 redirect (success), got ${callbackRes.status}`);
        }

        const successUrl = callbackRes.headers.get('location');
        console.log('Success Redirect:', successUrl);

        const cookies2 = parseCookies(callbackRes);
        console.log('Cookies set:', Object.keys(cookies2));

        if (!cookies2.refresh_token) throw new Error('Missing refresh_token cookie');

        // 4. Use Refresh Token to get Access Token
        console.log('\n--- Test 4: Refresh Token ---');
        const refreshTokenCookie = `refresh_token=${cookies2.refresh_token}`;

        const refreshRes = await fetch(`${baseUrl}/auth/refresh`, {
            method: 'POST',
            headers: { 'Cookie': refreshTokenCookie }
        });

        console.log('Status:', refreshRes.status);
        if (!refreshRes.ok) throw new Error('Refresh failed');

        const refreshData = await refreshRes.json();
        console.log('Got Access Token:', !!refreshData.accessToken);
        console.log('User:', refreshData.user.email);

        if (!refreshData.accessToken) throw new Error('No access token returned');

        // 5. Test CSRF Protection (Invalid State)
        console.log('\n--- Test 5: CSRF Protection ---');
        // Try calling callback with wrong state
        const badCallbackUrl = callbackUrl.replace(/state=[^&]+/, 'state=wrongstate');
        const csrfRes = await fetch(badCallbackUrl, {
             headers: { 'Cookie': cookieHeader1 },
             redirect: 'manual'
        });
        console.log('CSRF Status:', csrfRes.status); // Should be 400
        if (csrfRes.status !== 400) throw new Error('CSRF check failed (expected 400)');

        console.log('\n✅ ALL TESTS PASSED');
        process.exit(0);

    } catch (error) {
        console.error('\n❌ TEST FAILED:', error);
        if (error.cause) console.error('Cause:', error.cause);
        process.exit(1);
    } finally {
        server.kill();
    }
}

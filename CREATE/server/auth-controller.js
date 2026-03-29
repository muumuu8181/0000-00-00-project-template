const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('./config');

// Helper: Generate PKCE
const generateCodeVerifier = () => {
  return crypto.randomBytes(32).toString('base64url');
};
const generateCodeChallenge = (verifier) => {
  return crypto.createHash('sha256').update(verifier).digest('base64url');
};

// Provider Configuration (Mock vs Real)
// In a production app, you would use real URLs and secrets from environment variables.
const getProviderConfig = (provider) => {
    // For this demonstration, we default to the local Mock Provider.
    // If you have real credentials, you can switch this logic.
    const isMock = true;

    if (isMock) {
        return {
            authUrl: `http://localhost:${config.PORT}/mock-provider/authorize`,
            tokenUrl: `http://localhost:${config.PORT}/mock-provider/token`,
            clientId: config[`${provider.toUpperCase()}_CLIENT_ID`] || 'mock_client_id',
            clientSecret: config[`${provider.toUpperCase()}_CLIENT_SECRET`] || 'mock_client_secret',
            scope: 'openid profile email'
        };
    }

    // Example of Real Configuration (if secrets were available)
    if (provider === 'google') {
        return {
            authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
            tokenUrl: 'https://oauth2.googleapis.com/token',
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            scope: 'openid profile email'
        };
    }
    // ... github ...
};

exports.login = (req, res) => {
  const provider = req.params.provider; // 'google' or 'github'
  const providerConfig = getProviderConfig(provider);

  if (!providerConfig) {
      return res.status(400).send('Unknown provider');
  }

  const state = crypto.randomBytes(16).toString('hex');
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);

  // Store state and verifier in HttpOnly cookies (Secure in prod)
  // These are temporary, just for the handshake.
  res.cookie('auth_state', state, { httpOnly: true, secure: false, maxAge: 5 * 60 * 1000 }); // 5 min
  res.cookie('auth_verifier', codeVerifier, { httpOnly: true, secure: false, maxAge: 5 * 60 * 1000 });
  res.cookie('auth_provider', provider, { httpOnly: true, secure: false, maxAge: 5 * 60 * 1000 });

  // Construct Authorization URL
  const params = new URLSearchParams({
    client_id: providerConfig.clientId,
    redirect_uri: `http://localhost:${config.PORT}/auth/callback/${provider}`,
    response_type: 'code',
    scope: providerConfig.scope,
    state: state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  });

  res.redirect(`${providerConfig.authUrl}?${params.toString()}`);
};

exports.callback = async (req, res) => {
  const { code, state } = req.query;
  const provider = req.params.provider;
  const providerConfig = getProviderConfig(provider);

  // 1. Validate State (CSRF Protection)
  const savedState = req.cookies.auth_state;
  const codeVerifier = req.cookies.auth_verifier;

  if (!state || !savedState || state !== savedState) {
    return res.status(400).send('Invalid state - CSRF detected');
  }

  if (!code || !codeVerifier) {
    return res.status(400).send('Missing code or verifier');
  }

  // 2. Exchange Code for Tokens
  try {
    const response = await fetch(providerConfig.tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            client_id: providerConfig.clientId,
            client_secret: providerConfig.clientSecret,
            code,
            grant_type: 'authorization_code',
            redirect_uri: `http://localhost:${config.PORT}/auth/callback/${provider}`,
            code_verifier: codeVerifier
        })
    });

    if (!response.ok) {
        throw new Error(`Token exchange failed: ${response.statusText}`);
    }

    const tokenData = await response.json();

    // 3. Create Application Session
    // In a real app, we would use tokenData.id_token (if OIDC) or call userinfo endpoint
    // to get the user's email/id and find/create them in our DB.
    // For this demo, we'll create a mock user session.
    const user = {
        id: `user_${crypto.randomBytes(4).toString('hex')}`,
        email: `user@${provider}.example.com`,
        provider: provider
    };

    // Generate JWT Access Token (Short-lived)
    const accessToken = jwt.sign({ user }, config.JWT_SECRET, { expiresIn: '15m' });

    // Generate Refresh Token (Long-lived)
    const refreshToken = jwt.sign({ user, type: 'refresh' }, config.REFRESH_SECRET, { expiresIn: '7d' });

    // 4. Set Session Cookie (HttpOnly, Secure, SameSite)
    // This is the "Refresh Token" used to keep the user logged in.
    res.cookie('refresh_token', refreshToken, {
        httpOnly: true,
        secure: false, // Set to true in production (requires HTTPS)
        sameSite: 'lax', // 'strict' is better but can be tricky with redirects
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Clear temporary auth cookies
    res.clearCookie('auth_state');
    res.clearCookie('auth_verifier');
    res.clearCookie('auth_provider');

    // Redirect to frontend with success
    // We don't send the access token in URL for security (though some do).
    // Instead, the frontend should call /auth/me or /auth/refresh upon loading.
    res.redirect(`${config.FRONTEND_URL}/?login=success`);

  } catch (err) {
    console.error('Callback Error:', err);
    res.status(500).send('Authentication failed');
  }
};

exports.refresh = (req, res) => {
    const refreshToken = req.cookies.refresh_token;

    if (!refreshToken) {
        return res.status(401).json({ error: 'No refresh token' });
    }

    try {
        // Verify Refresh Token
        const decoded = jwt.verify(refreshToken, config.REFRESH_SECRET);

        // In a real app, check if refresh token is in DB whitelist/blacklist (Rotation)

        // Issue new Access Token
        const user = decoded.user;
        const newAccessToken = jwt.sign({ user }, config.JWT_SECRET, { expiresIn: '15m' });

        // Optional: Rotate Refresh Token (Issue a new one)
        const newRefreshToken = jwt.sign({ user, type: 'refresh' }, config.REFRESH_SECRET, { expiresIn: '7d' });
        res.cookie('refresh_token', newRefreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.json({ accessToken: newAccessToken, user });

    } catch (err) {
        console.error('Refresh Error:', err);
        res.status(403).json({ error: 'Invalid refresh token' });
    }
};

exports.me = (req, res) => {
    // Check Authorization header for Access Token
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        try {
            const decoded = jwt.verify(token, config.JWT_SECRET);
            return res.json({ user: decoded.user });
        } catch (err) {
            // Invalid access token, try refresh?
            // Usually the client handles this logic (if 401, try refresh).
            return res.status(401).json({ error: 'Invalid access token' });
        }
    }

    // Alternatively, if we allow cookie-based auth for this endpoint (e.g. initial load)
    // We can check the refresh token, but strictly speaking, "me" usually requires Access Token.
    // However, for convenience on initial load, we might check refresh token to auto-login.
    // Let's rely on the client calling /refresh if /me fails or just calling /refresh first.
    res.status(401).json({ error: 'Not authenticated' });
};

exports.logout = (req, res) => {
    res.clearCookie('refresh_token');
    res.json({ success: true });
};

const express = require('express');
const router = express.Router();
const crypto = require('crypto');

// Mock Authorize Endpoint (Provider Side)
// In OAuth 2.0, this is where the user logs in and approves the app.
// For this demo, we simulate approval and redirect back with a code.
router.get('/authorize', (req, res) => {
  const { client_id, redirect_uri, scope, state, code_challenge, code_challenge_method } = req.query;

  // Verify client_id (mock check)
  if (!client_id) {
    return res.status(400).send('Missing client_id');
  }

  // Simulate user approval process...
  console.log(`[Mock Provider] Authorize request for client ${client_id}`);

  // Generate a mock authorization code
  const code = 'mock_auth_code_' + crypto.randomBytes(16).toString('hex');

  // Redirect back to the client's callback URL
  const callbackUrl = new URL(redirect_uri);
  callbackUrl.searchParams.set('code', code);
  if (state) callbackUrl.searchParams.set('state', state);

  // In a real flow, this would be a 302 redirect after user interaction.
  res.redirect(callbackUrl.toString());
});

// Mock Token Endpoint (Provider Side)
// Exchanges the authorization code for access/refresh tokens.
router.post('/token', (req, res) => {
  const { client_id, client_secret, code, code_verifier, grant_type, redirect_uri } = req.body;

  console.log(`[Mock Provider] Token request for code ${code}`);

  // Simulate validation
  if (grant_type !== 'authorization_code') {
    return res.status(400).json({ error: 'unsupported_grant_type' });
  }

  // In a real provider, we would verify the code_verifier against the code_challenge stored during /authorize.
  // Here we just acknowledge receipt of the verifier to simulate PKCE support.
  if (!code_verifier) {
      console.warn('[Mock Provider] Warning: Missing code_verifier (PKCE check)');
      // For strict PKCE, we should fail here.
      // return res.status(400).json({ error: 'invalid_request', error_description: 'code_verifier is required' });
  }

  // Generate mock tokens
  res.json({
    access_token: 'mock_provider_access_token_' + crypto.randomBytes(16).toString('hex'),
    token_type: 'Bearer',
    expires_in: 3600,
    refresh_token: 'mock_provider_refresh_token_' + crypto.randomBytes(16).toString('hex'),
    id_token: 'mock_id_token_jwt_simulated',
    scope: 'openid profile email'
  });
});

module.exports = router;

const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const authController = require('./auth-controller');
const mockProvider = require('./mock-provider');
const config = require('./config');

const app = express();

// Enable CORS for frontend
app.use(cors({
    origin: config.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

app.use(express.json());
app.use(cookieParser());

// Mock Provider Routes (for testing OAuth flow locally)
app.use('/mock-provider', mockProvider);

// Auth Routes
app.get('/auth/login/:provider', authController.login);
app.get('/auth/callback/:provider', authController.callback);
app.post('/auth/refresh', authController.refresh); // Get new Access Token using Refresh Token cookie
app.post('/auth/logout', authController.logout);
app.get('/auth/me', authController.me); // Get current user info (requires Access Token header)

// Start Server
app.listen(config.PORT, () => {
  console.log(`Backend Server running on port ${config.PORT}`);
  console.log(`- Frontend: ${config.FRONTEND_URL}`);
  console.log(`- Mock Provider: ${config.MOCK_PROVIDER_URL}`);
});

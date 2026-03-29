module.exports = {
  PORT: process.env.PORT || 3001,
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-key-change-me',
  REFRESH_SECRET: process.env.REFRESH_SECRET || 'dev-refresh-secret-change-me',
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || 'mock-google-client-id',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || 'mock-google-client-secret',
  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID || 'mock-github-client-id',
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET || 'mock-github-client-secret',
  MOCK_PROVIDER_URL: 'http://localhost:3001/mock-provider',
  FRONTEND_URL: 'http://localhost:3000'
};

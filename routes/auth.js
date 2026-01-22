var express = require('express');
const { google } = require('googleapis');
const { saveTokens, loadTokens } = require('../utils/tokenStorage');
var router = express.Router();
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI // e.g., http://localhost:3000/auth/google/callback
);

router.get('/', (req, res) => {
  res.send('this is the auth route');
});

router.get('/google', (req, res) => {
  const scopes = [
    'https://www.googleapis.com/auth/gmail.readonly'
  ];

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline', // CRITICAL: This ensures you get a refresh_token
    prompt: 'consent',      // Forces refresh_token on every re-auth for testing
    scope: scopes,
  });

  res.redirect(url);
});

// 2. The Callback: Exchange code for tokens
router.get('/google/callback', async (req, res) => {
  const { code } = req.query;

  try {
    const { tokens } = await oauth2Client.getToken(code);

    // Save tokens to file
    saveTokens(tokens);
    console.log('Successfully captured and saved tokens');

    res.send('Authentication successful! Tokens saved. You can close this tab.');
  } catch (error) {
    console.error('Error retrieving access token', error);
    res.status(500).send('Authentication failed');
  }
});

module.exports = router;

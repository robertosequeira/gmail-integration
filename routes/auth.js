var express = require('express');
const { saveTokens } = require('../utils/tokenStorage');
const { createOAuth2Client } = require('../utils/googleAuth');
var router = express.Router();

router.get('/', (req, res) => {
  res.send('this is the auth route');
});

router.get('/google', (req, res) => {
  const oauth2Client = createOAuth2Client();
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
    const oauth2Client = createOAuth2Client();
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

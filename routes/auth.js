var express = require('express');
const { saveTokens } = require('../utils/tokenStorage');
const { createOAuth2Client, areTokensValid, generateAuthUrl } = require('../utils/googleAuth');
var router = express.Router();

router.get('/', (req, res) => {
  res.send('this is the auth route');
});

router.get('/google', async (req, res) => {
  try {
    // Check if valid credentials already exist
    const tokensValid = await areTokensValid();
    
    if (tokensValid) {
      // Credentials are valid, redirect to gmail route instead
      return res.redirect('/gmail');
    }

    // No valid credentials, proceed with OAuth flow
    const url = generateAuthUrl();
    res.redirect(url);
  } catch (error) {
    console.error('Error validating credentials:', error);
    // On error, proceed with OAuth flow as fallback
    const url = generateAuthUrl();
    res.redirect(url);
  }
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

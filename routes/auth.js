var express = require('express');
const { saveTokens } = require('../utils/tokenStorage');
const { createOAuth2Client, areTokensValid, generateAuthUrl } = require('../utils/googleAuth');
var router = express.Router();

router.get('/', (req, res) => {
  res.send('this is the auth route');
});

router.get('/google', async (req, res) => {
  const url = generateAuthUrl();

  try {
    // Check if valid credentials already exist
    const tokensValid = await areTokensValid();

    if (tokensValid) {
      // Credentials are valid, redirect to gmail route instead
      return res.redirect('/gmail');
    }

    // No valid credentials, proceed with OAuth flow
    res.redirect(url);
  } catch (error) {
    console.error('Error validating credentials:', error);

    // On error, proceed with OAuth flow as fallback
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

    res.render('auth', {
      title: 'Authentication Successful'
    });
  } catch (error) {
    console.error('Error retrieving access token', error);
    res.status(500).render('auth', {
      title: 'Authentication Failed',
      error: 'Failed to retrieve access token',
      details: error.message
    });
  }
});

module.exports = router;

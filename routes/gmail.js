var express = require('express');
const { google } = require('googleapis');
const { loadTokens, saveTokens } = require('../utils/tokenStorage');
var router = express.Router();

/* GET gmail route */
router.get('/', async function(req, res, next) {
  try {
    // Load stored tokens
    const tokens = loadTokens();
    
    if (!tokens) {
      return res.status(401).render('gmail', { 
        title: 'Gmail Integration',
        error: 'No tokens found. Please authenticate first at /auth/google' 
      });
    }

    // Set up OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    // Set credentials
    oauth2Client.setCredentials(tokens);

    // Refresh token if needed
    if (tokens.expiry_date && Date.now() >= tokens.expiry_date) {
      const { credentials } = await oauth2Client.refreshAccessToken();
      oauth2Client.setCredentials(credentials);
      // Save the refreshed tokens
      saveTokens(credentials);
    }

    // Get Gmail API client
    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

    // Get list of messages (latest first)
    const messagesResponse = await gmail.users.messages.list({
      userId: 'me',
      maxResults: 1
    });

    if (!messagesResponse.data.messages || messagesResponse.data.messages.length === 0) {
      return res.render('gmail', { title: 'Gmail Integration', email: null });
    }

    // Get the latest message details
    const messageId = messagesResponse.data.messages[0].id;
    const messageResponse = await gmail.users.messages.get({
      userId: 'me',
      id: messageId,
      format: 'metadata',
      metadataHeaders: ['From', 'To', 'Subject', 'Date']
    });

    const message = messageResponse.data;
    const headers = message.payload.headers;

    // Extract basic info
    const getHeader = (name) => {
      const header = headers.find(h => h.name === name);
      return header ? header.value : 'N/A';
    };

    const emailInfo = {
      id: message.id,
      threadId: message.threadId,
      subject: getHeader('Subject'),
      from: getHeader('From'),
      to: getHeader('To'),
      date: getHeader('Date'),
      snippet: message.snippet || 'No preview available'
    };

    res.render('gmail', { 
      title: 'Gmail Integration',
      email: emailInfo 
    });

  } catch (error) {
    console.error('Error retrieving email:', error);
    res.status(500).render('gmail', { 
      title: 'Gmail Integration',
      error: 'Failed to retrieve email',
      details: error.message 
    });
  }
});

module.exports = router;

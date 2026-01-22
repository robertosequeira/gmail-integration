var express = require('express');
const { getGmailClient } = require('../utils/googleAuth');
var router = express.Router();

/* GET gmail route */
router.get('/', async function(req, res, next) {
  try {
    // Get authenticated Gmail API client
    const gmail = await getGmailClient();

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
      title: 'Gmail Integration - Latest Email',
      email: emailInfo
    });

  } catch (error) {
    console.error('Error retrieving email:', error);

    // Handle authentication errors specifically
    if (error.message.includes('No tokens found')) {
      return res.status(401).render('gmail', {
        title: 'Gmail Integration - Error retrieving email',
        error: error.message
      });
    }

    res.status(500).render('gmail', {
      title: 'Gmail Integration - Error retrieving email',
      error: 'Failed to retrieve email',
      details: error.message
    });
  }
});

module.exports = router;

const { google } = require('googleapis');
const { loadTokens, saveTokens } = require('./tokenStorage');

/**
 * Creates a new OAuth2 client instance
 * @returns {google.auth.OAuth2Client} OAuth2 client
 */
function createOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

/**
 * Gets an authenticated OAuth2 client with tokens loaded and refreshed if needed
 * @returns {Promise<google.auth.OAuth2Client>} Authenticated OAuth2 client
 * @throws {Error} If no tokens are found
 */
async function getAuthenticatedClient() {
  // Load stored tokens
  const tokens = loadTokens();
  
  if (!tokens) {
    throw new Error('No tokens found. Please authenticate first at /auth/google');
  }

  // Create OAuth2 client
  const oauth2Client = createOAuth2Client();

  // Set credentials
  oauth2Client.setCredentials(tokens);

  // Refresh token if needed
  if (tokens.expiry_date && Date.now() >= tokens.expiry_date) {
    const { credentials } = await oauth2Client.refreshAccessToken();
    oauth2Client.setCredentials(credentials);
    // Save the refreshed tokens
    saveTokens(credentials);
  }

  return oauth2Client;
}

/**
 * Gets an authenticated Gmail API client
 * @returns {Promise<gmail_v1.Gmail>} Authenticated Gmail API client
 * @throws {Error} If no tokens are found
 */
async function getGmailClient() {
  const auth = await getAuthenticatedClient();
  return google.gmail({ version: 'v1', auth });
}

module.exports = {
  createOAuth2Client,
  getAuthenticatedClient,
  getGmailClient
};

const { google } = require('googleapis');
const { loadTokens, saveTokens } = require('./tokenStorage');

// ============================================================================
// Foundation: OAuth2 Client Creation
// ============================================================================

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

// ============================================================================
// OAuth Flow: Authorization
// ============================================================================

/**
 * Generates the OAuth2 authorization URL
 * @param {Object} options - Optional configuration
 * @param {string[]} options.scopes - Array of OAuth scopes (default: gmail.readonly)
 * @param {boolean} options.promptConsent - Force consent prompt (default: true)
 * @returns {string} Authorization URL
 */
function generateAuthUrl(options = {}) {
  const oauth2Client = createOAuth2Client();
  const scopes = options.scopes || [
    'https://www.googleapis.com/auth/gmail.readonly'
  ];

  return oauth2Client.generateAuthUrl({
    access_type: 'offline', // CRITICAL: This ensures you get a refresh_token
    prompt: options.promptConsent !== false ? 'consent' : undefined, // Forces refresh_token on every re-auth for testing
    scope: scopes,
  });
}

// ============================================================================
// Token Management: Authentication & Validation
// ============================================================================

/**
 * Gets an authenticated OAuth2 client with tokens loaded and refreshed if needed
 * @returns {Promise<google.auth.OAuth2Client>} Authenticated OAuth2 client
 * @throws {Error} If no tokens are found
 */
async function getAuthenticatedClient() {
  // Load stored tokens
  const tokens = loadTokens();

  if (!tokens) {
    throw new Error('No tokens found. Please visit Google Authentication module to authenticate.');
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
 * Validates if tokens exist and are valid (or can be refreshed)
 * @returns {Promise<boolean>} True if tokens are valid, false otherwise
 */
async function areTokensValid() {
  try {
    const tokens = loadTokens();

    // No tokens at all
    if (!tokens) {
      return false;
    }

    // Check if we have a refresh token (allows us to get new access tokens)
    if (!tokens.refresh_token) {
      return false;
    }

    // Create OAuth2 client to test if tokens work
    const oauth2Client = createOAuth2Client();
    oauth2Client.setCredentials(tokens);

    // If token is expired, try to refresh it
    if (tokens.expiry_date && Date.now() >= tokens.expiry_date) {
      try {
        const { credentials } = await oauth2Client.refreshAccessToken();
        // If refresh succeeds, tokens are valid
        saveTokens(credentials);
        return true;
      } catch (refreshError) {
        // Refresh failed, tokens are invalid
        return false;
      }
    }

    // Token exists and is not expired, or no expiry date (shouldn't happen but handle it)
    return true;
  } catch (error) {
    return false;
  }
}

// ============================================================================
// High-Level API Clients
// ============================================================================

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
  getGmailClient,
  areTokensValid,
  generateAuthUrl
};

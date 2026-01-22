# Gmail Integration

A Node.js Express application that integrates with Google Gmail API to retrieve and display email information. This application uses OAuth2 for secure authentication and provides a web interface to view your latest email.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Google Cloud Console Setup](#google-cloud-console-setup)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [Token Management](#token-management)
- [Testing Mode Limitations](#testing-mode-limitations)
- [Security Notes](#security-notes)
- [License](#license)
- [Support](#support)

## Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)
- A Google account
- Access to Google Cloud Console

## Google Cloud Console Setup

### Step 1: Create a New Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top
3. Click **"New Project"**
4. Enter a project name (e.g., "Gmail Integration")
5. Click **"Create"**

### Step 2: Enable Gmail API

1. In your project, navigate to **APIs & Services** → **Library**
2. Search for **"Gmail API"**
3. Click on **Gmail API** from the results
4. Click **"Enable"**

### Step 3: Configure OAuth Consent Screen

For detailed instructions, see the [OAuth Consent Screen Configuration Guide](https://developers.google.com/workspace/guides/configure-oauth-consent).

1. Navigate to **APIs & Services** → **OAuth consent screen**
2. Choose **External** (unless you have a Google Workspace account)
3. Click **"Create"**
4. Fill in the required information:
   - **App name**: Your application name (e.g., "Gmail Integration")
   - **User support email**: Your email address
   - **Developer contact information**: Your email address
5. Click **"Save and Continue"**

### Step 4: Add test users

1. Navigate to **APIs & Services** → **OAuth consent screen**
2. Click **"Audience"**
3. Scroll down to the "Test users" section and click on the "Add test users" button.
4. Add your Google account email
5. Click **"Save"**

### Step 5: Create OAuth 2.0 Credentials

For detailed instructions, see the [Create OAuth 2.0 Credentials Guide](https://developers.google.com/workspace/guides/create-credentials#oauth-client-id).

1. Navigate to **APIs & Services** → **Credentials**
2. Click **"Create Credentials"** → **"OAuth client ID"**
3. If prompted, configure the OAuth consent screen (you may have already done this)
4. Select **"Web application"** as the application type
5. Give it a name (e.g., "Gmail Integration Web Client")
6. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000` (for local development)
   - Add your production URL if deploying
7. Under **Authorized redirect URIs**, add:
   - `http://localhost:3000/auth/google/callback` (for local development)
   - Add your production callback URL if deploying
8. Click **"Create"**
9. **Important**: Copy the **Client ID** and **Client Secret** - you'll need these for your `.env` file

### Step 6: Publishing Your App (Optional)

**Note**: While in testing mode, refresh tokens expire after 7 days. For production use:

1. Go to **OAuth consent screen**
2. Click **"PUBLISH APP"**
3. Complete any additional verification if required
4. Once published, refresh tokens will be long-lived (6 months of inactivity before expiration)

## Installation

1. Clone or download this repository
2. Install dependencies:

  ```bash
  npm install
  ```

## Configuration

1. Create a `.env` file in the root directory:

   ```bash
   cp .env.example .env
   ```

2. Open `.env` and add your Google OAuth credentials:
   From Step 5 above (OAuth 2.0 Client ID, Client Secret and Redirect URI)

   ```env
   GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-client-secret-here
   GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
   PORT=3000
   ```

## Running the Application

1. Start the server:

   ```bash
   npm start
   ```

2. Open your browser and navigate to:

   ```text
   http://localhost:3000
   ```

3. Click on **"Google Authentication"** in the navigation to begin the OAuth flow
4. After successful authentication, you'll be redirected to view your latest email

## Project Structure

```text
gmail-integration/
├── bin/
│   └── www                 # Server startup script
├── public/
│   └── stylesheets/
│       └── style.css       # Application styles
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── gmail.js            # Gmail API routes
│   └── index.js            # Home page route
├── utils/
│   ├── googleAuth.js       # OAuth2 and Google API utilities
│   └── tokenStorage.js     # Token file management
├── views/
│   ├── auth.jade           # Authentication callback view
│   ├── error.jade          # Error page view
│   ├── gmail.jade          # Gmail email display view
│   ├── index.jade          # Home page view
│   └── layout.jade         # Base layout template
├── app.js                  # Express application setup
├── package.json            # Dependencies and scripts
└── .env                    # Environment variables (not in git)
```

## Token Management

### Token Storage

- Tokens are stored in `tokens.json` (not committed to git)
- Contains:
  - `access_token`: Short-lived token (expires ~1 hour)
  - `refresh_token`: Long-lived token (used to get new access tokens)
  - `expiry_date`: Access token expiration timestamp

### Token Refresh

- The application automatically refreshes expired access tokens
- Refresh tokens are saved back to `tokens.json` after refresh
- If refresh fails, user must re-authenticate

### Token Validation

- The app validates tokens before making API calls
- Checks for token existence and refresh token presence
- Attempts to refresh if access token is expired

## Testing Mode Limitations

- In testing mode, only test users can authenticate
- Refresh tokens expire after 7 days of inactivity
- Maximum 100 test users
- **Solution**: Publish your app in OAuth consent screen settings

## Security Notes

- Never commit `.env` or `tokens.json` to version control
- Keep your Client Secret secure
- Use environment variables for all sensitive configuration
- In production, use HTTPS for all OAuth redirects
- Regularly rotate OAuth credentials if compromised

## License

This project is provided as-is for educational and development purposes.

## Support

For issues related to:

- **Google OAuth**: Check [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- **Gmail API**: Check [Gmail API Documentation](https://developers.google.com/gmail/api)

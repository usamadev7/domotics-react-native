# Where to Find the Correct HeyGen Streaming API URL

## Step-by-Step Guide

### Method 1: HeyGen Dashboard (Most Reliable)

1. **Log into HeyGen:**
   - Go to: https://app.heygen.com
   - Sign in with your account

2. **Navigate to API Settings:**
   - Click on your profile/account icon (usually top right)
   - Go to **Settings** → **API** or **Developer Settings**
   - OR look for **"API Keys"** or **"Integrations"** section

3. **Find Streaming API Section:**
   - Look for:
     - "Interactive Avatar API"
     - "Streaming API"
     - "WebSocket Endpoint"
     - "Real-time API"
   - The URL should be listed there

4. **Copy the WebSocket URL:**
   - It should start with `wss://` (WebSocket Secure)
   - Example format: `wss://api.heygen.com/v1/streaming.create`
   - Copy the entire URL

### Method 2: HeyGen Documentation

1. **Visit HeyGen Documentation:**
   - Go to: https://docs.heygen.com
   - OR search: "HeyGen API documentation"

2. **Search for:**
   - "Interactive Avatar"
   - "Streaming API"
   - "WebSocket"
   - "Real-time streaming"

3. **Look for:**
   - API endpoint URLs
   - WebSocket connection examples
   - Streaming API reference

### Method 3: HeyGen Support/Help Center

1. **Contact HeyGen Support:**
   - Email: support@heygen.com
   - OR use the help center in your dashboard

2. **Ask for:**
   - "What is the WebSocket endpoint URL for Interactive Avatar Streaming API?"
   - "I need the streaming API endpoint for real-time avatar interactions"

### Method 4: Check Your HeyGen Account Type

Different HeyGen plans may have different endpoints:

1. **Check Your Subscription:**
   - Log into dashboard
   - Go to **Billing** or **Subscription**
   - Verify you have API access enabled

2. **Enterprise/Pro Accounts:**
   - May have custom endpoints
   - Check with your account manager or support

## Common HeyGen Endpoint Patterns

Based on typical API patterns, try these (verify with HeyGen docs):

```bash
# Pattern 1: Standard streaming endpoint
wss://api.heygen.com/v1/streaming.create

# Pattern 2: Version 2 API
wss://api.heygen.com/v2/streaming

# Pattern 3: Streaming subdomain
wss://streaming-api.heygen.com/v1/streaming

# Pattern 4: With create action
wss://api.heygen.com/v1/streaming/create
```

**⚠️ Important:** These are examples. You MUST verify the correct endpoint from your HeyGen dashboard or documentation.

## What the URL Should Look Like

✅ **Correct format:**
- Starts with `wss://` (secure WebSocket)
- Contains domain like `api.heygen.com` or `streaming.heygen.com`
- Has version path like `/v1/` or `/v2/`
- May include action like `/streaming` or `/streaming.create`

❌ **Incorrect formats:**
- `https://` (HTTP, not WebSocket)
- `ws://` (unsecure WebSocket - less common)
- Missing version number
- REST API endpoints (not WebSocket)

## Quick Checklist

Before adding to your `.env` file, verify:

- [ ] URL starts with `wss://`
- [ ] URL is from your HeyGen dashboard or official docs
- [ ] You have API access enabled in your account
- [ ] The endpoint is specifically for "Streaming" or "Interactive Avatar"
- [ ] Not a REST API endpoint (those use `https://`)

## If You Still Can't Find It

1. **Check Your Email:**
   - Look for welcome emails from HeyGen
   - Check for API documentation emails
   - Search for "HeyGen API" in your inbox

2. **Check Your HeyGen Dashboard:**
   - Look in all settings sections
   - Check "Integrations" or "Developers" tabs
   - Review any "Getting Started" guides

3. **Contact HeyGen:**
   - Support email: support@heygen.com
   - Ask: "What is the WebSocket endpoint for Interactive Avatar Streaming API?"
   - Provide your account email/ID

## Once You Have the URL

Add it to your `.env` file:

```env
EXPO_PUBLIC_HEYGEN_STREAMING_URL=wss://your-actual-endpoint-here
```

Then restart your Expo server:
```bash
npm start
```

## Need More Help?

If you have:
- Your HeyGen account email
- Your subscription type
- Screenshots of your dashboard

I can help you locate the exact section where the URL should be.

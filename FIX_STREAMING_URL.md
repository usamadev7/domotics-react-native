# Fix HeyGen Streaming API 404 Error

## The Problem
You're seeing: **"HeyGen API endpoint not found (404)"**

This means the WebSocket URL in your configuration is incorrect.

## Quick Fix Steps

### Step 1: Find the Correct Endpoint

You need to find the correct HeyGen Streaming API WebSocket URL. Here's how:

1. **Check HeyGen Dashboard:**
   - Go to https://app.heygen.com
   - Log into your account
   - Navigate to **API Settings** or **Developer** section
   - Look for "Interactive Avatar" or "Streaming API" documentation

2. **Check HeyGen Documentation:**
   - Visit https://docs.heygen.com
   - Search for "Streaming API" or "Interactive Avatar"
   - Find the WebSocket endpoint URL

3. **Common Endpoint Patterns:**
   - `wss://api.heygen.com/v1/streaming.create`
   - `wss://api.heygen.com/v2/streaming`
   - `wss://streaming-api.heygen.com/v1/streaming`
   - `wss://api.heygen.com/v1/streaming/create`

### Step 2: Update Your .env File

Open your `.env` file and add/update this line:

```env
EXPO_PUBLIC_HEYGEN_STREAMING_URL=wss://correct-endpoint-from-heygen-docs.com/v1/streaming
```

**Important:**
- Replace with the **actual endpoint** from HeyGen documentation
- Use `wss://` (secure WebSocket), not `https://`
- Don't include your API key in the URL (it's added automatically)

### Step 3: Restart Your App

After updating `.env`:
1. Stop your Expo server (Ctrl+C)
2. Restart: `npm start`
3. Reload your app

## Example .env Configuration

```env
EXPO_PUBLIC_HEYGEN_API_KEY=sk_your_actual_api_key_here
EXPO_PUBLIC_HEYGEN_MALE_AVATAR_ID=your_male_avatar_id
EXPO_PUBLIC_HEYGEN_FEMALE_AVATAR_ID=your_female_avatar_id
EXPO_PUBLIC_HEYGEN_STREAMING_URL=wss://api.heygen.com/v1/streaming.create
```

## Debugging

### Check What URL Is Being Used

The app now logs the connection URL (with API key redacted). Check your console/logs to see:
```
Connecting to HeyGen WebSocket: wss://api.heygen.com/v1/streaming?api_key=***REDACTED***&avatar_id=...
```

### Verify Your Configuration

1. Make sure `.env` is in the project root (same folder as `package.json`)
2. Variable names must match exactly (case-sensitive)
3. No spaces around the `=` sign
4. Restart Expo server after changes

## Still Getting 404?

If you've tried the above and still get 404:

1. **Verify API Access:**
   - Check if your HeyGen account has API access enabled
   - Verify your subscription includes streaming features

2. **Check Authentication Method:**
   - Some APIs use headers instead of query parameters
   - The code may need adjustment based on HeyGen's requirements

3. **Contact HeyGen Support:**
   - They can provide the exact endpoint URL for your account
   - Ask for "Interactive Avatar Streaming API WebSocket endpoint"

## Need Help?

If you have the correct endpoint from HeyGen but it's still not working, share:
- The exact endpoint URL (you can redact sensitive parts)
- Any error messages from the console
- Your HeyGen account type/subscription level

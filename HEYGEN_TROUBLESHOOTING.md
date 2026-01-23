# HeyGen Integration Troubleshooting

## Common Errors and Solutions

### 1. Audio System Not Initialized

**Error:** `Failed to start streaming: [Error: Audio system not initialized]`

**Solution:** ✅ Fixed
- The code now waits for audio initialization before starting recording
- If you still see this error, try restarting the app

### 2. WebSocket 404 Error

**Error:** `HeyGen WebSocket closed: 1006 Received bad response code from server: 404`

**Cause:** The HeyGen API endpoint URL is incorrect or has changed.

**Solutions:**

#### Option 1: Check HeyGen Documentation
1. Visit [HeyGen API Documentation](https://docs.heygen.com)
2. Find the correct WebSocket endpoint for Interactive Avatar Streaming
3. Update the `STREAMING_API_URL` in `src/constants/heygen.ts`

#### Option 2: Use Environment Variable
Add to your `.env` file:
```env
EXPO_PUBLIC_HEYGEN_STREAMING_URL=wss://correct-endpoint.heygen.com/v1/streaming
```

#### Option 3: Common HeyGen Endpoints to Try
Based on typical API patterns, try these URLs:

```typescript
// Option 1: Different version
'wss://api.heygen.com/v2/streaming'

// Option 2: Different path
'wss://api.heygen.com/v1/streaming/create'

// Option 3: Different subdomain
'wss://streaming.heygen.com/v1/streaming'

// Option 4: With different authentication method
// Some APIs require auth headers instead of query params
```

#### Option 4: Check Authentication Method
HeyGen might require:
- **Header-based auth** instead of query parameters
- **Different API key format**
- **Session token** instead of API key

Check HeyGen's documentation for the correct authentication method.

### 3. Connection Refused / Network Error

**Error:** Connection timeout or network error

**Solutions:**
- Check your internet connection
- Verify the API key is valid and active
- Ensure the avatar ID exists and is accessible
- Check if HeyGen requires IP whitelisting

### 4. Invalid Avatar ID

**Error:** Avatar not found or invalid

**Solutions:**
- Verify the avatar ID in your HeyGen dashboard
- Ensure the avatar is published/active
- Check if the avatar supports streaming/interactive mode

### 5. API Key Issues

**Error:** Authentication failed or 401/403 errors

**Solutions:**
- Verify your API key is correct
- Check if the API key has the required permissions
- Ensure the API key hasn't expired
- Try generating a new API key

## Debugging Steps

1. **Check Configuration:**
   ```typescript
   import { logHeyGenConfigStatus } from './src/utils/heygenConfigCheck';
   logHeyGenConfigStatus();
   ```

2. **Verify Environment Variables:**
   - Check `.env` file exists
   - Verify variable names match exactly
   - Restart Expo server after changing `.env`

3. **Test WebSocket Connection:**
   - Open browser console
   - Try connecting manually to verify the endpoint
   - Check network tab for WebSocket connection attempts

4. **Check HeyGen Dashboard:**
   - Verify API key is active
   - Check avatar status
   - Review any error logs in HeyGen dashboard

## Getting Help

If you continue to experience issues:

1. **Check HeyGen Support:**
   - [HeyGen Documentation](https://docs.heygen.com)
   - [HeyGen Support](https://support.heygen.com)

2. **Verify API Access:**
   - Ensure your HeyGen account has API access enabled
   - Check your subscription/plan includes streaming features

3. **Review Implementation:**
   - The current implementation is a framework
   - You may need to adjust based on HeyGen's actual API specification
   - Refer to HeyGen's official SDK or examples if available

## Next Steps

1. ✅ Audio initialization issue - **FIXED**
2. ⚠️ WebSocket endpoint - **Needs verification from HeyGen docs**
3. ⚠️ Authentication method - **May need adjustment**
4. ⚠️ Message protocol - **May need to match HeyGen's format**

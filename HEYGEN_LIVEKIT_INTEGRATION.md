# HeyGen Streaming API - LiveKit Integration Guide

## Important Discovery

Based on the [HeyGen Streaming API documentation](https://docs.heygen.com/docs/streaming-api), the current implementation needs to be updated:

### Key Findings:

1. **HeyGen uses LiveKit/WebRTC, NOT WebSocket**
   - The Streaming API leverages **LiveKit** for real-time communication
   - Uses **WebRTC** protocol, not WebSocket
   - This explains the 404 errors we were seeing

2. **Integration Options:**
   - **Streaming SDK**: For Node.js environments (easier integration)
   - **Streaming API (LiveKit)**: For different environments, devices, or platforms (what we need for React Native)

3. **Migration Notice:**
   - HeyGen is upgrading to "LiveAvatar"
   - They recommend integrating directly with LiveAvatar
   - Migration guide available in their docs

## Required Changes

### Current Implementation Issues:
- ❌ Using WebSocket (`wss://`) - **WRONG**
- ❌ Direct WebSocket connection to HeyGen - **WRONG**
- ✅ Should use LiveKit client library
- ✅ Should use WebRTC protocol

### What We Need:

1. **Install LiveKit Client:**
   ```bash
   npm install livekit-client
   ```

2. **For React Native, we may need:**
   ```bash
   npm install livekit-react-native
   # or
   npm install @livekit/react-native
   ```

3. **Integration Approach:**
   - Use LiveKit Room connection
   - Connect to LiveKit server (HeyGen provides credentials)
   - Use WebRTC for audio/video streaming

## Next Steps

### Option 1: Use HeyGen's Streaming SDK (Recommended for Quick Start)

If you have a backend:
- Use the Streaming SDK on your server
- Create a WebSocket connection from your React Native app to your backend
- Backend handles LiveKit connection to HeyGen

### Option 2: Direct LiveKit Integration (For React Native)

1. **Get LiveKit Credentials from HeyGen:**
   - Check HeyGen dashboard for LiveKit server URL
   - Get API key and secret for LiveKit
   - These are different from your HeyGen API key

2. **Install LiveKit React Native SDK:**
   ```bash
   npm install livekit-react-native
   ```

3. **Update Implementation:**
   - Replace WebSocket connection with LiveKit Room
   - Use LiveKit's audio/video tracks
   - Follow LiveKit React Native integration patterns

## Documentation References

- [HeyGen Streaming API Overview](https://docs.heygen.com/docs/streaming-api)
- [Streaming API Integration: using LiveKit](https://docs.heygen.com/docs/streaming-api-integration-using-livekit)
- [React Native Integration with Streaming API + LiveKit](https://docs.heygen.com/docs/react-native-integration-with-streaming-api-livekit)
- [LiveAvatar Migration Guide](https://docs.heygen.com) (check for migration docs)

## Action Items

1. ✅ **Read HeyGen documentation** - DONE
2. ⏳ **Install LiveKit React Native SDK**
3. ⏳ **Get LiveKit credentials from HeyGen dashboard**
4. ⏳ **Refactor useHeyGenStream hook to use LiveKit**
5. ⏳ **Update audio streaming to use LiveKit tracks**

## Important Notes

- The current WebSocket implementation will **NOT work** with HeyGen's Streaming API
- We need to switch to LiveKit/WebRTC approach
- HeyGen provides LiveKit server credentials (not a direct WebSocket URL)
- The endpoint is a LiveKit server, not `wss://api.heygen.com/v1/streaming`

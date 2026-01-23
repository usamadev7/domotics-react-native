# HeyGen Interactive Avatar Integration Setup

This document explains how to set up and use the HeyGen Interactive Avatar Streaming API integration.

## Prerequisites

1. **HeyGen Account**: You need a HeyGen account with API access
2. **Avatar IDs**: Create or obtain Male and Female avatar IDs from HeyGen
3. **API Key**: Obtain your HeyGen API key from the dashboard

## Installation

Install required packages:

```bash
npm install expo-av expo-camera
```

## Configuration

### Environment Variables

Create a `.env` file in the root directory (or use Expo's environment variable system):

```env
EXPO_PUBLIC_HEYGEN_API_KEY=your_api_key_here
EXPO_PUBLIC_HEYGEN_MALE_AVATAR_ID=your_male_avatar_id
EXPO_PUBLIC_HEYGEN_FEMALE_AVATAR_ID=your_female_avatar_id
```

### Update Configuration

Edit `src/constants/heygen.ts` to update:
- `STREAMING_API_URL`: Your HeyGen Streaming API WebSocket URL
- `AVATAR_IDS`: Your actual avatar IDs

## Architecture Overview

### Streaming Lifecycle

1. **User Interaction**: User taps "Interact with Agent" → selects Male/Female agent
2. **Permission Request**: App requests microphone permission
3. **Connection**: WebSocket connection established to HeyGen API
4. **Recording Start**: Microphone recording begins
5. **Audio Streaming**: Audio chunks sent to HeyGen in real-time
6. **Response Playback**: Avatar audio responses played back to user
7. **Session End**: User stops → cleanup and disconnect

### Component Separation

#### Microphone Logic (`useMicrophone.ts`)
- Handles microphone permissions
- Manages audio recording state
- Provides recording controls
- **No HeyGen-specific logic**

#### HeyGen Logic (`useHeyGenStream.ts`)
- Manages WebSocket connection to HeyGen
- Handles message protocol
- Processes audio/video responses
- **No microphone-specific logic**

#### UI Components
- `AgentInteractionModal`: Agent selection and session container
- `HeyGenSession`: Main session component integrating both hooks
- `VoiceControls`: UI controls for session state
- `VoiceAnimation`: Visual feedback for listening/speaking states

## Usage Flow

1. **Home Screen** → User sees AgentCard
2. **Tap "Interact with Agent"** → AgentInteractionModal opens
3. **Select Agent** → Choose Male or Female avatar
4. **Session Initialization**:
   - Microphone permission requested
   - HeyGen WebSocket connection established
   - Recording starts
5. **Interaction**:
   - User speaks → Audio streamed to HeyGen
   - Avatar responds → Audio played back
   - Visual feedback shows listening/speaking states
6. **End Session** → Tap "Stop" → Cleanup and close

## API Integration Notes

### WebSocket Protocol

The implementation uses WebSocket for real-time communication. The HeyGen API may require:
- Authentication via API key in connection URL
- Specific message format for audio chunks
- Status messages for connection state

**Important**: The current implementation provides a framework. You may need to adjust:
- WebSocket URL format
- Message protocol (JSON vs binary)
- Audio encoding format
- Streaming chunk size and frequency

### Audio Streaming

Current implementation uses Expo Audio Recording, which:
- Records to a file
- Provides periodic access to recording URI
- Requires conversion to streaming format

**For production**, consider:
- Using WebRTC for real-time audio streaming
- Direct audio buffer access (if available)
- Optimized audio encoding (Opus, G.711, etc.)

## Error Handling

The implementation handles:
- ✅ Microphone permission denial
- ✅ WebSocket connection failures
- ✅ Stream disconnections
- ✅ Audio playback errors

Error states are displayed in the UI with appropriate messages.

## Testing

1. **Test Microphone Permission**:
   - Deny permission → Should show error message
   - Grant permission → Should proceed to connection

2. **Test Connection**:
   - Invalid API key → Should show connection error
   - Network issues → Should attempt reconnection

3. **Test Streaming**:
   - Speak into microphone → Should see "Listening..." state
   - Wait for response → Should see "Speaking..." state
   - Audio should play back

## Troubleshooting

### Microphone Not Working
- Check app permissions in device settings
- Verify `expo-av` is properly installed
- Check audio mode configuration

### Connection Issues
- Verify API key is correct
- Check WebSocket URL format
- Ensure network connectivity
- Review HeyGen API documentation for connection requirements

### Audio Playback Issues
- Verify audio format compatibility
- Check device volume settings
- Ensure audio mode allows playback

## Next Steps

1. **Configure HeyGen API**: Add your API key and avatar IDs
2. **Test Connection**: Verify WebSocket connection works
3. **Adjust Protocol**: Modify message format based on HeyGen API docs
4. **Optimize Streaming**: Implement real-time audio chunk streaming
5. **Add Video**: Integrate video stream rendering if needed

## Resources

- [HeyGen API Documentation](https://docs.heygen.com)
- [Expo Audio Documentation](https://docs.expo.dev/versions/latest/sdk/audio/)
- [React Native WebSocket](https://reactnative.dev/docs/network#websocket)

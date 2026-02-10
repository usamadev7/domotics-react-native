# HeyGen Avatar Not Responding to Voice

If the **volume bar moves** when you speak but the **avatar never replies**, your mic is working and the issue is how your voice reaches HeyGen.

## What we do today

- We join the HeyGen LiveKit room and **publish your microphone** to that room.
- We open the **streaming.chat** WebSocket for status and avatar audio.
- We do **not** send your voice over the WebSocket.

## Why the avatar might not respond

HeyGen can work in two ways:

1. **LiveKit voice** – They use your audio from the LiveKit room. In that case, check:
   - In the app, tap **Show logs** and look for:  
     `[livekit] Your mic is published to the room` and `hasAudio=true`.
   - If you see `publishedAudioTracks=0` or `hasAudio=false`, the mic is not being published (permissions or SDK issue).
   - Confirm in the HeyGen dashboard that your **Interactive Avatar** is set up for **voice** (and that the session is created with the right options).

2. **WebSocket voice** – They expect your voice as **PCM 16‑bit 24 kHz base64** on the streaming.chat WebSocket. In that case:
   - Our app would need to capture your mic in real time, resample to 24 kHz, and send chunks via `sendAudioChunk()`.
   - That would require a real-time audio capture pipeline (e.g. `react-native-audio-api` or similar) and is not implemented yet.

## What to try

1. **Check debug logs**  
   Use **Show logs** and confirm:
   - `[livekit] local mic enabled=true`, `publishedAudioTracks=1`, `hasAudio=true`.
   - Any `[HEYGEN_STT]` or `[heygen] ws type=...` lines (shows HeyGen is getting input or sending status).

2. **HeyGen dashboard**  
   Ensure the avatar is an **Interactive Avatar** with **voice/STT** enabled and that the session is created with `stt_language` and voice options as in your `heygenApi` (e.g. `streaming.start` with `stt_language: 'en'`).

3. **API / docs**  
   Check HeyGen’s latest docs for:
   - “Voice input” or “LiveKit vs WebSocket” for Interactive Avatar.
   - Whether they require **WebSocket PCM** for voice when using the REST + LiveKit flow.

If after this the avatar still does not respond, the next step is to add a **WebSocket voice path**: capture mic PCM (e.g. 16 kHz), resample to 24 kHz, encode as base64, and send via `sendAudioChunk()` in `useHeyGenStream`.

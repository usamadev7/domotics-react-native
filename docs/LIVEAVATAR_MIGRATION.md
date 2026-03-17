# LiveAvatar migration (from HeyGen Interactive Avatar)

HeyGen’s **Interactive / Streaming Avatar** is scheduled to sunset **March 31, 2026**. This app supports **LiveAvatar** as the replacement.

## Switch to LiveAvatar

1. **Get a LiveAvatar API key**  
   Sign up at [LiveAvatar](https://www.liveavatar.com/) (or the dashboard URL they provide) and create an API key.

2. **List avatars**  
   Run:
   ```bash
   node scripts/list-liveavatar-avatars.mjs
   ```
   Use the script’s `.env` instructions so `EXPO_PUBLIC_LIVEAVATAR_API_KEY` is set. The script prints public avatar **UUIDs** and names.

3. **Configure `.env`**  
   Add (or uncomment and set):
   ```env
   EXPO_PUBLIC_LIVEAVATAR_API_KEY=<your_liveavatar_api_key>
   EXPO_PUBLIC_LIVEAVATAR_MALE_AVATAR_ID=<uuid_from_list_script>
   EXPO_PUBLIC_LIVEAVATAR_FEMALE_AVATAR_ID=<optional_second_uuid>
   ```
   Optional:
   - `EXPO_PUBLIC_LIVEAVATAR_MALE_VOICE_ID` / `EXPO_PUBLIC_LIVEAVATAR_FEMALE_VOICE_ID` – voice UUID (e.g. from avatar’s `default_voice.id`).
   - `EXPO_PUBLIC_LIVEAVATAR_CONTEXT_ID` – context UUID from LiveAvatar dashboard (behavior/instructions).

4. **Behavior**  
   - If **both** `EXPO_PUBLIC_LIVEAVATAR_API_KEY` and at least one of `EXPO_PUBLIC_LIVEAVATAR_MALE_AVATAR_ID` / `EXPO_PUBLIC_LIVEAVATAR_FEMALE_AVATAR_ID` are set, the app uses **LiveAvatar** for the voice agent.
   - Otherwise it keeps using **HeyGen** (until sunset).

## Technical notes

- **LiveAvatar** uses **FULL** mode: their ASR, LLM, TTS, and avatar over **LiveKit**. The app sends “say this text” via the LiveKit data channel (`avatar.speak_text` on topic `agent-control`) and receives user transcript via `user.transcription` on `agent-response`.
- **HeyGen** flow (legacy): create token → `streaming.new` → `streaming.start` → LiveKit room + separate WebSocket for chat; app sends `streaming.task` with `task_type: repeat` for replies.
- Shared smart-home logic (devices, scenes, OpenAI intent, etc.) lives in `useAvatarSmartHomeHandler` and is used by both **HeyGenSession** and **LiveAvatarSession**.

## References

- [LiveAvatar quick start](https://docs.liveavatar.com/docs/quick-start-guide)
- [LiveAvatar vs HeyGen](https://docs.liveavatar.com/docs/liveavatar-vs-heygen-interactive-avatar)
- [FULL mode events](https://docs.liveavatar.com/docs/full-mode-events) (`avatar.speak_text`, `user.transcription`, etc.)

# HeyGen Streaming API - Exact URLs & Flow

From the [official HeyGen documentation](https://docs.heygen.com/docs/streaming-api-integration-with-livekit-v2), here are the **exact URLs** you need:

---

## Base URL

```
https://api.heygen.com
```

---

## REST API Endpoints (all use HTTPS)

| Step | Method | URL                                                | Purpose                                              |
| ---- | ------ | -------------------------------------------------- | ---------------------------------------------------- |
| 1    | POST   | `https://api.heygen.com/v1/streaming.create_token` | Get session token (use `X-Api-Key` header)           |
| 2    | POST   | `https://api.heygen.com/v1/streaming.new`          | Create session (use `Authorization: Bearer <token>`) |
| 3    | POST   | `https://api.heygen.com/v1/streaming.start`        | Start streaming                                      |
| 4    | POST   | `https://api.heygen.com/v1/streaming.task`         | Send text to avatar (talk/repeat)                    |
| 5    | POST   | `https://api.heygen.com/v1/streaming.stop`         | Stop session                                         |

---

## WebSocket URL (for voice chat)

```
wss://api.heygen.com/v1/ws/streaming.chat
```

**Required query parameters:**

- `session_id` - from streaming.new response
- `session_token` - from streaming.create_token response
- `silence_response` - e.g. `false`
- `opening_text` - optional, e.g. `"Hello, how can I help you?"`
- `stt_language` - e.g. `"en"`

**Full example:**

```
wss://api.heygen.com/v1/ws/streaming.chat?session_id=xxx&session_token=yyy&silence_response=false&opening_text=Hello&stt_language=en
```

---

## LiveKit Connection (NOT a config URL)

The LiveKit `url` and `access_token` are **returned by the API** in the `streaming.new` response. You do **not** configure these — they come from HeyGen dynamically.

---

## Correct Flow (No Single URL to Configure)

1. **Get token**: `POST https://api.heygen.com/v1/streaming.create_token`
   - Header: `X-Api-Key: YOUR_API_KEY`

2. **Create session**: `POST https://api.heygen.com/v1/streaming.new`
   - Header: `Authorization: Bearer <token>`
   - Body: `{ avatar_name, voice, version: "v2", ... }`
   - Response: `session_id`, `url` (LiveKit), `access_token`

3. **Start streaming**: `POST https://api.heygen.com/v1/streaming.start`
   - Body: `{ session_id }`

4. **Connect LiveKit**: Use `url` + `access_token` from step 2 (LiveKit SDK)

5. **Connect WebSocket** (for voice):  
   `wss://api.heygen.com/v1/ws/streaming.chat?session_id=...&session_token=...`

---

## What Goes in Your .env

You only need:

- `EXPO_PUBLIC_HEYGEN_API_KEY` - Your API key
- `EXPO_PUBLIC_HEYGEN_MALE_AVATAR_ID` - Male avatar name/ID (e.g. `Wayne_20240711`)
- `EXPO_PUBLIC_HEYGEN_FEMALE_AVATAR_ID` - Female avatar name/ID

**No streaming URL** — the API base is fixed: `https://api.heygen.com`

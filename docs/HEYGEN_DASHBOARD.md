# HeyGen dashboard: disabling default / training responses

The avatar can speak from **HeyGen’s default knowledge** before your app sends a reply, e.g. “I can only tell you about HeyGen”. To make it **only say what your app sends**, use one of these:

---

## 1. In the app (already done)

The app now sends a **system prompt** when creating each session so the avatar is instructed to only say what the application sends. No dashboard change needed.

If you want to change that text, edit `HEYGEN_APP_ONLY_PROMPT` in `src/services/heygenApi.ts`.

---

## 2. Dashboard: Knowledge Base (optional override)

You can instead (or in addition) use a **Knowledge Base** defined in HeyGen and pass its ID when creating the session.

- **URL:** **[labs.heygen.com/knowledge-base](https://labs.heygen.com/knowledge-base)**  
  (Log in with your HeyGen account.)

- **What to do:**
  1. Open **Knowledge Base** in the left menu.
  2. Create a new knowledge base (or edit one).
  3. Set the **prompt** to something like:  
     *“Do not answer from your own knowledge. Only say exactly what the application sends you to say. Do not refuse or add extra commentary.”*
  4. Save and copy the **Knowledge Base ID** (from the list or from the detail page).
  5. In the app, pass this ID when creating the session (e.g. via `knowledgeBaseId` in `createStreamingSession` options). You can also list IDs with the API: `GET https://api.heygen.com/v1/streaming/knowledge_base/list` with header `X-Api-Key: <your key>`.

- **Opening message / “training”:**  
  In the same Knowledge Base you can set an **opening message**. That is the first thing the avatar says when the session starts. There is no separate “disable training” switch; you control behavior by:
  - **Prompt** (tells the LLM to only repeat app text), and/or  
  - **App-only system prompt** (already used in this project).

---

## 3. No single “disable training” toggle

HeyGen does **not** expose a single dashboard switch like “Disable default responses” or “Disable training messages”. You get the same effect by:

- Using the **system prompt** when creating the session (this app does this with `knowledge_base`), and/or  
- Using a **Knowledge Base** on [labs.heygen.com/knowledge-base](https://labs.heygen.com/knowledge-base) with a prompt that tells the avatar to only say what the app sends.

---

## Summary

| Goal                         | Where |
|-----------------------------|--------|
| Change “only say app text”  | `HEYGEN_APP_ONLY_PROMPT` in `src/services/heygenApi.ts` (or Knowledge Base prompt on dashboard). |
| Create/edit Knowledge Base  | [labs.heygen.com/knowledge-base](https://labs.heygen.com/knowledge-base) |
| Get Knowledge Base IDs      | Dashboard list, or `GET .../streaming/knowledge_base/list` with API key. |
| Use a Knowledge Base in app | Pass `knowledgeBaseId` in `createStreamingSession(..., { knowledgeBaseId: '...' })`. |

Interactive Avatar is scheduled to sunset **March 31, 2026**; LiveAvatar has its own dashboard and settings.

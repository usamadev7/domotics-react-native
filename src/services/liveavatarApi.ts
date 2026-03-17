/**
 * LiveAvatar API – session token, start/stop, avatars.
 * See: https://docs.liveavatar.com/docs/quick-start-guide
 * Migration from HeyGen: https://docs.liveavatar.com/docs/liveavatar-vs-heygen-interactive-avatar
 */

const API_BASE = 'https://api.liveavatar.com/v1';

export interface LiveAvatarSessionTokenResponse {
  session_id: string;
  session_token: string;
}

export interface LiveAvatarStartResponse {
  session_id: string;
  livekit_url: string | null;
  livekit_client_token: string | null;
  livekit_agent_token?: string | null;
  ws_url?: string | null;
  max_session_duration?: number | null;
}

export interface LiveAvatarPublicAvatar {
  id: string;
  name: string;
  status: string;
  preview_url?: string | null;
  default_voice?: { id: string; name: string };
  created_at: string;
  updated_at: string;
}

export interface LiveAvatarListAvatarsResponse {
  count: number;
  results: LiveAvatarPublicAvatar[];
  next?: string | null;
  previous?: string | null;
}

/** Create session token for FULL mode (platform handles ASR, LLM, TTS; we send avatar.speak_text for app replies). */
export async function createSessionToken(
  apiKey: string,
  options: {
    avatarId: string;
    voiceId?: string | null;
    contextId?: string | null;
    language?: string;
    isSandbox?: boolean;
  },
): Promise<LiveAvatarSessionTokenResponse> {
  const body: Record<string, unknown> = {
    mode: 'FULL',
    avatar_id: options.avatarId,
    avatar_persona: {
      voice_id: options.voiceId ?? null,
      context_id: options.contextId ?? null,
      language: options.language ?? 'en',
    },
  };
  if (options.isSandbox === true) {
    body.is_sandbox = true;
  }

  const res = await fetch(`${API_BASE}/sessions/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    let msg = `LiveAvatar create token failed: ${res.status}`;
    try {
      const err = JSON.parse(text);
      if (err.detail) msg += ` ${JSON.stringify(err.detail)}`;
      else if (err.message) msg += ` ${err.message}`;
    } catch {
      msg += ` ${text}`;
    }
    throw new Error(msg);
  }

  const json = await res.json();
  const data = json.data ?? json;
  if (!data.session_id || !data.session_token) {
    throw new Error('LiveAvatar token response missing session_id or session_token');
  }
  return {
    session_id: data.session_id,
    session_token: data.session_token,
  };
}

/** Start the session; returns LiveKit URL and token to join the room. */
export async function startSession(
  sessionToken: string,
): Promise<LiveAvatarStartResponse> {
  const res = await fetch(`${API_BASE}/sessions/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LiveAvatar start session failed: ${res.status} ${text}`);
  }

  const json = await res.json();
  const data = json.data ?? json;
  if (!data.session_id || !data.livekit_url || !data.livekit_client_token) {
    throw new Error('LiveAvatar start response missing livekit_url or livekit_client_token');
  }
  return {
    session_id: data.session_id,
    livekit_url: data.livekit_url,
    livekit_client_token: data.livekit_client_token,
    livekit_agent_token: data.livekit_agent_token,
    ws_url: data.ws_url,
    max_session_duration: data.max_session_duration,
  };
}

/** Stop the session and free resources. */
export async function stopSession(
  sessionToken: string,
  sessionId: string,
): Promise<void> {
  const res = await fetch(`${API_BASE}/sessions/stop`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify({ session_id: sessionId }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LiveAvatar stop session failed: ${res.status} ${text}`);
  }
}

/** List public avatars (avatar_id is UUID). Use default_voice.id for voice_id when creating token. */
export async function listPublicAvatars(apiKey: string): Promise<LiveAvatarPublicAvatar[]> {
  const res = await fetch(`${API_BASE}/avatars/public?page_size=50`, {
    method: 'GET',
    headers: { 'X-API-KEY': apiKey },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LiveAvatar list avatars failed: ${res.status} ${text}`);
  }

  const json = await res.json();
  const data = json.data ?? json;
  const results = data.results ?? [];
  return Array.isArray(results) ? results : [];
}

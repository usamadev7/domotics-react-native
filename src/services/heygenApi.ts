/**
 * HeyGen Streaming API - REST endpoints
 * See: https://docs.heygen.com/docs/streaming-api-integration-with-livekit-v2
 */

const API_BASE = 'https://api.heygen.com/v1';

export interface CreateTokenResponse {
  data: { token: string };
}

export interface NewSessionResponse {
  data: {
    session_id: string;
    url: string;
    access_token: string;
  };
}

export interface StreamingAvatarItem {
  avatar_id: string;
  pose_name?: string;
  is_public?: boolean;
  status?: string;
  normal_preview?: string;
}

export interface StreamingAvatarListResponse {
  code: number;
  data: StreamingAvatarItem[];
  message?: string;
}

/** List streaming (interactive) avatars for your account. Use these avatar_id values in .env. */
export async function listStreamingAvatars(apiKey: string): Promise<StreamingAvatarItem[]> {
  const res = await fetch(`${API_BASE}/streaming/avatar.list`, {
    method: 'GET',
    headers: { 'X-Api-Key': apiKey },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to list avatars: ${res.status} ${text}`);
  }

  const json = (await res.json()) as StreamingAvatarListResponse;
  const list = Array.isArray(json.data) ? json.data : [];
  return list;
}

export async function createSessionToken(apiKey: string): Promise<string> {
  const res = await fetch(`${API_BASE}/streaming.create_token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': apiKey,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to create token: ${res.status} ${text}`);
  }

  const json: CreateTokenResponse = await res.json();
  return json.data.token;
}

/** Default system prompt so the avatar does not answer from its own knowledge; app sends all replies via repeat tasks. */
export const HEYGEN_APP_ONLY_PROMPT =
  'You are a voice-only assistant. Do not answer from your own knowledge. Only say exactly what the application sends you to say. Do not refuse or add extra commentary.';

export async function createStreamingSession(
  sessionToken: string,
  avatarId: string,
  options?: {
    voiceId?: string;
    openingText?: string;
    /** System prompt for the avatar LLM (reduces default/training responses). Use HEYGEN_APP_ONLY_PROMPT to only speak app text. */
    knowledgeBase?: string;
    /** Knowledge base ID from labs.heygen.com or /v1/streaming/knowledge_base/list (v2 only). */
    knowledgeBaseId?: string;
  },
): Promise<NewSessionResponse['data']> {
  const body: Record<string, unknown> = {
    quality: 'high',
    avatar_id: avatarId,
    avatar_name: avatarId,
    version: 'v2',
    video_encoding: 'H264',
  };

  if (options?.voiceId) {
    body.voice = { voice_id: options.voiceId, rate: 1.0 };
  }

  if (options?.knowledgeBase !== undefined) {
    body.knowledge_base = options.knowledgeBase;
  }
  if (options?.knowledgeBaseId) {
    body.knowledge_base_id = options.knowledgeBaseId;
  }

  const res = await fetch(`${API_BASE}/streaming.new`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    let message = `Failed to create session: ${res.status}`;
    try {
      const err = JSON.parse(text);
      if (err.message?.includes('Interactive Avatar')) {
        message = `${err.message} Use an Interactive Avatar from your HeyGen dashboard (e.g. Wayne_20240711). Template avatars do not support streaming.`;
      } else if (err.message) {
        message = err.message;
      }
    } catch {
      message += ` ${text}`;
    }
    throw new Error(message);
  }

  const json: NewSessionResponse = await res.json();
  return json.data;
}

export async function startStreaming(
  sessionToken: string,
  sessionId: string,
  options?: { sttLanguage?: string; silenceResponse?: boolean },
): Promise<void> {
  const res = await fetch(`${API_BASE}/streaming.start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify({
      session_id: sessionId,
      // Some API versions require these to enable voice chat + STT.
      session_token: sessionToken,
      silence_response: options?.silenceResponse === true ? 'true' : 'false',
      stt_language: options?.sttLanguage || 'en',
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to start streaming: ${res.status} ${text}`);
  }
}

export async function stopStreaming(sessionToken: string, sessionId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/streaming.stop`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify({ session_id: sessionId }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to stop streaming: ${res.status} ${text}`);
  }
}

export async function sendStreamingTask(
  sessionToken: string,
  sessionId: string,
  text: string,
  taskType: 'talk' | 'repeat' = 'talk',
): Promise<void> {
  const res = await fetch(`${API_BASE}/streaming.task`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify({
      session_id: sessionId,
      text,
      task_type: taskType,
      task_mode: 'async',
    }),
  });

  if (!res.ok) {
    const textBody = await res.text();
    throw new Error(`Failed to send streaming task: ${res.status} ${textBody}`);
  }
}

export async function interruptStreaming(sessionToken: string, sessionId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/streaming.interrupt`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify({
      session_id: sessionId,
    }),
  });
  if (!res.ok) {
    const textBody = await res.text();
    throw new Error(`Failed to interrupt streaming: ${res.status} ${textBody}`);
  }
}

export function getStreamingChatWsUrl(
  sessionId: string,
  sessionToken: string,
  options?: { openingText?: string; sttLanguage?: string; archVersion?: 'v2' },
): string {
  const params = new URLSearchParams({
    session_id: sessionId,
    session_token: sessionToken,
    silence_response: 'false',
    stt_language: options?.sttLanguage || 'en',
  });
  if (options?.archVersion) {
    params.set('arch_version', options.archVersion);
  }

  if (options?.openingText) {
    params.set('opening_text', options.openingText);
  }

  return `wss://api.heygen.com/v1/ws/streaming.chat?${params.toString()}`;
}

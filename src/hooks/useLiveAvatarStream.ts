/**
 * Hook for LiveAvatar FULL mode: create token, start session, join LiveKit room,
 * and send avatar.speak_text / avatar.interrupt via LiveKit data channel (topic: agent-control).
 * Transcripts come from room data topic agent-response (user.transcription, avatar.transcription).
 */
import { useState, useCallback, useRef } from 'react';
import type { Room } from 'livekit-client';
import { LIVEAVATAR_CONFIG } from '../constants/liveavatar';
import type { AgentGender } from '../constants/liveavatar';
import {
  createSessionToken,
  startSession,
  stopSession,
} from '../services/liveavatarApi';

export type LiveAvatarStreamStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'listening'
  | 'speaking'
  | 'error'
  | 'disconnected';

export interface LiveAvatarStreamState {
  status: LiveAvatarStreamStatus;
  error: string | null;
  isConnected: boolean;
  livekitUrl: string | null;
  livekitToken: string | null;
  sessionId: string | null;
}

export interface UseLiveAvatarStreamReturn {
  state: LiveAvatarStreamState;
  connect: (gender: AgentGender) => Promise<void>;
  disconnect: () => Promise<void>;
  /** Call this from inside LiveKitRoom (e.g. from useRoomContext) so speak/interrupt can publish. */
  registerRoom: (room: Room | null) => void;
  speakText: (text: string) => Promise<void>;
  interruptAvatar: () => Promise<void>;
}

const AGENT_CONTROL_TOPIC = 'agent-control';

function encodeCommand(payload: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(payload));
}

export function useLiveAvatarStream(
  onDebug?: (message: string) => void,
): UseLiveAvatarStreamReturn {
  const [state, setState] = useState<LiveAvatarStreamState>({
    status: 'idle',
    error: null,
    isConnected: false,
    livekitUrl: null,
    livekitToken: null,
    sessionId: null,
  });

  const sessionRef = useRef<{ sessionId: string; sessionToken: string } | null>(null);
  const roomRef = useRef<Room | null>(null);

  const debug = useCallback(
    (msg: string) => {
      onDebug?.(msg);
    },
    [onDebug],
  );

  const registerRoom = useCallback((room: Room | null) => {
    roomRef.current = room;
  }, []);

  const connect = useCallback(
    async (gender: AgentGender): Promise<void> => {
      if (!LIVEAVATAR_CONFIG.API_KEY) {
        setState({
          status: 'error',
          error: 'LiveAvatar API key not configured',
          isConnected: false,
          livekitUrl: null,
          livekitToken: null,
          sessionId: null,
        });
        throw new Error('LiveAvatar API key not configured');
      }

      const avatarId = (
        gender === 'male'
          ? LIVEAVATAR_CONFIG.AVATAR_IDS.MALE
          : LIVEAVATAR_CONFIG.AVATAR_IDS.FEMALE
      ).trim();
      if (!avatarId) {
        setState({
          status: 'error',
          error: `LiveAvatar avatar ID not configured for ${gender}`,
          isConnected: false,
          livekitUrl: null,
          livekitToken: null,
          sessionId: null,
        });
        throw new Error(`LiveAvatar avatar ID not configured for ${gender}`);
      }
      // LiveAvatar API requires a UUID (e.g. from list-liveavatar-avatars.mjs), not a name like "Pedro_...".
      const uuidLike = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(avatarId);
      if (!uuidLike) {
        const hint =
          'LiveAvatar needs a UUID for the avatar (run: node scripts/list-liveavatar-avatars.mjs). You may have used a name like "Pedro_..." instead of the avatar id.';
        setState({
          status: 'error',
          error: hint,
          isConnected: false,
          livekitUrl: null,
          livekitToken: null,
          sessionId: null,
        });
        throw new Error(hint);
      }

      setState((prev) => ({ ...prev, status: 'connecting', error: null }));

      try {
        debug('[liveavatar] createSessionToken…');
        const tokenPayload = await createSessionToken(LIVEAVATAR_CONFIG.API_KEY, {
          avatarId,
          voiceId:
            gender === 'male'
              ? LIVEAVATAR_CONFIG.VOICE_IDS.MALE || undefined
              : LIVEAVATAR_CONFIG.VOICE_IDS.FEMALE || undefined,
          contextId: LIVEAVATAR_CONFIG.CONTEXT_ID || undefined,
          language: 'en',
        });
        debug('[liveavatar] startSession…');
        const startPayload = await startSession(tokenPayload.session_token);

        sessionRef.current = {
          sessionId: startPayload.session_id,
          sessionToken: tokenPayload.session_token,
        };

        setState({
          status: 'connected',
          error: null,
          isConnected: true,
          livekitUrl: startPayload.livekit_url ?? null,
          livekitToken: startPayload.livekit_client_token ?? null,
          sessionId: startPayload.session_id,
        });
        debug('[liveavatar] session ready; join LiveKit room with returned url/token.');
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        debug(`[liveavatar] connect failed: ${message}`);
        setState({
          status: 'error',
          error: message,
          isConnected: false,
          livekitUrl: null,
          livekitToken: null,
          sessionId: null,
        });
        throw err;
      }
    },
    [debug],
  );

  const disconnect = useCallback(async () => {
    const session = sessionRef.current;
    if (session) {
      try {
        await stopSession(session.sessionToken, session.sessionId);
      } catch {
        /* best effort */
      }
      sessionRef.current = null;
    }
    roomRef.current = null;
    setState({
      status: 'idle',
      error: null,
      isConnected: false,
      livekitUrl: null,
      livekitToken: null,
      sessionId: null,
    });
  }, []);

  const speakText = useCallback(
    async (text: string): Promise<void> => {
      const room = roomRef.current;
      const session = sessionRef.current;
      if (!room || !session) {
        debug('[liveavatar] speakText: no room or session');
        return;
      }
      const payload = {
        event_type: 'avatar.speak_text',
        session_id: session.sessionId,
        text: text.trim(),
      };
      try {
        const lp = room.localParticipant as unknown as {
          publishData?: (data: Uint8Array, options?: { topic?: string; reliable?: boolean }) => Promise<void>;
        };
        if (typeof lp.publishData === 'function') {
          await lp.publishData(encodeCommand(payload), {
            topic: AGENT_CONTROL_TOPIC,
            reliable: true,
          });
        }
      } catch (e) {
        debug(`[liveavatar] speakText error: ${e}`);
      }
    },
    [debug],
  );

  const interruptAvatar = useCallback(async (): Promise<void> => {
    const room = roomRef.current;
    const session = sessionRef.current;
    if (!room || !session) return;
    const payload = {
      event_type: 'avatar.interrupt',
      session_id: session.sessionId,
    };
    try {
      const lp = room.localParticipant as unknown as {
        publishData?: (data: Uint8Array, options?: { topic?: string; reliable?: boolean }) => Promise<void>;
      };
      if (typeof lp.publishData === 'function') {
        await lp.publishData(encodeCommand(payload), {
          topic: AGENT_CONTROL_TOPIC,
          reliable: true,
        });
      }
    } catch {
      /* best effort */
    }
  }, []);

  return {
    state,
    connect,
    disconnect,
    registerRoom,
    speakText,
    interruptAvatar,
  };
}

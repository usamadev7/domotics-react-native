import { useState, useEffect, useRef, useCallback } from 'react';
import protobuf from 'protobufjs';
import { AgentGender } from '../constants/heygen';
import { HEYGEN_CONFIG } from '../constants/heygen';
import { PIPECAT_SCHEMA } from '../constants/pipecatSchema';
import {
  createSessionToken,
  createStreamingSession,
  HEYGEN_APP_ONLY_PROMPT,
  startStreaming,
  stopStreaming,
  getStreamingChatWsUrl,
  sendStreamingTask,
  interruptStreaming,
} from '../services/heygenApi';

export type StreamStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'listening'
  | 'speaking'
  | 'error'
  | 'disconnected';

export interface HeyGenStreamState {
  status: StreamStatus;
  error: string | null;
  isConnected: boolean;
  livekitUrl: string | null;
  livekitToken: string | null;
}

export interface UseHeyGenStreamReturn {
  state: HeyGenStreamState;
  connect: (gender: AgentGender) => Promise<void>;
  disconnect: () => Promise<void>;
  sendAudioChunk: (audioData: ArrayBuffer | string) => Promise<void>;
  speakText: (text: string) => Promise<void>;
  interruptAvatar: () => Promise<void>;
  onAudioReceived?: (audioData: ArrayBuffer) => void;
  onVideoReceived?: (videoData: ArrayBuffer) => void;
}

export type TranscriptSource = 'user' | 'avatar' | 'event';
export type TranscriptEvent = {
  source: TranscriptSource;
  text: string;
  rawType: string;
};

/**
 * Hook for managing HeyGen Interactive Avatar Streaming API connection
 * Handles WebSocket connection, audio streaming, and response handling.
 *
 * Voice input: we publish the user's mic to the LiveKit room. If the avatar
 * still does not respond, HeyGen may require user audio to be sent via the
 * streaming.chat WebSocket (PCM 16-bit 24kHz base64) using sendAudioChunk.
 */
export const useHeyGenStream = (
  onAudioReceived?: (audioData: ArrayBuffer) => void,
  onVideoReceived?: (videoData: ArrayBuffer) => void,
  onDebug?: (message: string) => void,
  onTranscript?: (event: TranscriptEvent) => void,
): UseHeyGenStreamReturn => {
  const [state, setState] = useState<HeyGenStreamState>({
    status: 'idle',
    error: null,
    isConnected: false,
    livekitUrl: null,
    livekitToken: null,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionRef = useRef<{ sessionId: string; sessionToken: string } | null>(null);
  const audioRawFrameRef = useRef<protobuf.Type | null>(null);
  const audioCallbackRef = useRef(onAudioReceived);
  const videoCallbackRef = useRef(onVideoReceived);
  const debugCallbackRef = useRef(onDebug);
  const transcriptCallbackRef = useRef(onTranscript);

  // Update callbacks when they change
  useEffect(() => {
    audioCallbackRef.current = onAudioReceived;
    videoCallbackRef.current = onVideoReceived;
    debugCallbackRef.current = onDebug;
    transcriptCallbackRef.current = onTranscript;
  }, [onAudioReceived, onVideoReceived, onDebug, onTranscript]);

  const debug = useCallback((message: string) => {
    debugCallbackRef.current?.(message);
  }, []);

  const extractTranscript = (msg: any): string | null => {
    if (!msg || typeof msg !== 'object') return null;

    const candidates: unknown[] = [
      msg.text,
      msg.transcript,
      msg.message,
      msg.content,
      msg.utterance,
      msg.user_text,
      msg.user_message,
      msg.avatar_text,
      msg.avatar_message,
      msg.data?.text,
      msg.data?.transcript,
      msg.data?.message,
      msg.data?.content,
      msg.payload?.text,
      msg.payload?.transcript,
      msg.payload?.message,
    ];

    for (const c of candidates) {
      if (typeof c === 'string' && c.trim().length > 0) return c.trim();
    }
    return null;
  };

  const safeSnippet = (msg: any): string => {
    try {
      const s = JSON.stringify(msg);
      return s.length > 240 ? `${s.slice(0, 240)}…` : s;
    } catch {
      return '[unserializable message]';
    }
  };

  const connect = useCallback(async (gender: AgentGender): Promise<void> => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return; // Already connected
    }

    if (!HEYGEN_CONFIG.API_KEY) {
      setState({
        status: 'error',
        error: 'HeyGen API key not configured',
        isConnected: false,
        livekitUrl: null,
        livekitToken: null,
      });
      throw new Error('HeyGen API key not configured');
    }

    const avatarId =
      gender === 'male' ? HEYGEN_CONFIG.AVATAR_IDS.MALE : HEYGEN_CONFIG.AVATAR_IDS.FEMALE;

    if (!avatarId) {
      setState({
        status: 'error',
        error: `Avatar ID not configured for ${gender} agent`,
        isConnected: false,
        livekitUrl: null,
        livekitToken: null,
      });
      throw new Error(`Avatar ID not configured for ${gender} agent`);
    }

    setState(prev => ({ ...prev, status: 'connecting', error: null }));

    try {
      debug(`[heygen] connect() gender=${gender}`);
      if (!audioRawFrameRef.current) {
        const root = protobuf.Root.fromJSON(PIPECAT_SCHEMA as any);
        audioRawFrameRef.current = root.lookupType('pipecat.Frame');
      }
      // Step 1: Get session token
      const sessionToken = await createSessionToken(HEYGEN_CONFIG.API_KEY);
      debug('[heygen] got session token');

      // Step 2: Create streaming session (knowledgeBase reduces avatar's own "training" replies)
      const sessionData = await createStreamingSession(sessionToken, avatarId, {
        openingText: 'Hello, how can I help you?',
        knowledgeBase: HEYGEN_APP_ONLY_PROMPT,
      });
      debug(`[heygen] streaming.new ok session_id=${sessionData.session_id}`);
      debug(
        `[heygen] livekit url present=${Boolean(sessionData.url)} token present=${Boolean(sessionData.access_token)}`,
      );

      sessionRef.current = {
        sessionId: sessionData.session_id,
        sessionToken,
      };

      // Step 3: Start streaming
      await startStreaming(sessionToken, sessionData.session_id, {
        sttLanguage: 'en',
        silenceResponse: false,
      });
      debug('[heygen] streaming.start ok');

      // Step 4: Connect WebSocket for voice chat
      const wsUrl = getStreamingChatWsUrl(sessionData.session_id, sessionToken, {
        openingText: 'Hello, how can I help you?',
        sttLanguage: 'en',
        archVersion: 'v2',
      });
      debug('[heygen] connecting streaming.chat websocket…');

      const ws = new WebSocket(wsUrl);
      let connectionSettled = false;

      // Wait for connection to succeed or fail before returning
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          if (!connectionSettled) {
            connectionSettled = true;
            reject(new Error('Connection timeout'));
          }
        }, 15000);

        const failConnection = (err: Error) => {
          if (!connectionSettled) {
            connectionSettled = true;
            clearTimeout(timeout);
            setState(prev => ({
              ...prev,
              status: 'error',
              error: err.message,
              isConnected: false,
            }));
            ws.close();
            wsRef.current = null;
            reject(err);
          }
        };

        ws.onopen = () => {
          if (!connectionSettled) {
            connectionSettled = true;
            clearTimeout(timeout);
            debug('[heygen] websocket open');
            setState({
              status: 'connected',
              error: null,
              isConnected: true,
              livekitUrl: sessionData.url,
              livekitToken: sessionData.access_token,
            });
            // Optimistic listening: show "listening" so user knows they can speak.
            // HeyGen may send status:'listening' later; we treat connected as listening for UX.
            setTimeout(() => {
              setState(prev =>
                prev.status === 'connected'
                  ? { ...prev, status: 'listening' }
                  : prev,
              );
            }, 800);
            resolve();
          }
        };

        ws.onerror = () => {
          debug('[heygen] websocket error');
          failConnection(new Error('Connection error occurred'));
        };

        ws.onclose = event => {
          if (connectionSettled) return; // Already resolved/rejected
          debug(`[heygen] websocket closed code=${event.code} wasClean=${event.wasClean}`);
          let msg = 'Connection closed abnormally. Check API key, avatar ID, and network.';
          if (event.code === 1006) {
            msg =
              event.reason?.includes('404') || event.reason?.includes('bad response code')
                ? 'HeyGen API endpoint not found (404). Integration requires REST → LiveKit flow. See HEYGEN_EXACT_URLS.md'
                : msg;
          } else if (event.code === 1008) {
            msg = 'API key may be invalid or expired.';
          }
          failConnection(new Error(msg));
        };
      });

      // Set message handler (needed for when connection succeeds)
      ws.onmessage = event => {
        try {
          if (event.data instanceof ArrayBuffer) {
            if (audioCallbackRef.current) {
              audioCallbackRef.current(event.data);
            }
          } else if (typeof event.data === 'string') {
            const message = JSON.parse(event.data);
            const type = String(message?.type ?? message?.event_type ?? 'unknown');
            const transcript = extractTranscript(message);
            if (transcript) {
              // Try to tag if this is user or avatar speech.
              const lower = type.toLowerCase();
              const who: TranscriptSource = lower.includes('user')
                ? 'user'
                : lower.includes('avatar')
                  ? 'avatar'
                  : 'event';
              const line = `[HEYGEN_STT] ${who} type=${type} text="${transcript}"`;
              // Print to Metro terminal
              // eslint-disable-next-line no-console
              console.log(line);
              // Also mirror to in-app debug panel
              debug(line);
              transcriptCallbackRef.current?.({
                source: who,
                text: transcript,
                rawType: type,
              });
            } else {
              // Still log the event type so we can see activity.
              debug(`[heygen] ws type=${type} ${safeSnippet(message)}`);
            }
            handleMessage(message);
          } else if (event.data instanceof Blob) {
            event.data.arrayBuffer().then(buffer => {
              if (audioCallbackRef.current) {
                audioCallbackRef.current(buffer);
              }
            });
          }
        } catch {
          /* Ignore parse errors */
        }
      };

      ws.onerror = () => {
        // WebSocket error event - don't log the raw event object (serializes poorly in RN)
        debug('[heygen] websocket error (post-connect)');
        setState(prev => ({
          ...prev,
          status: 'error',
          error: 'Connection error occurred',
          isConnected: false,
        }));
      };

      ws.onclose = event => {
        const reason = event.reason || '';
        debug(
          `[heygen] websocket close (post-connect) code=${event.code} wasClean=${event.wasClean} reason=${reason}`,
        );
        let errorMessage: string | null = null;

        if (event.code === 1000) {
          // Normal closure - don't show as error; might be us (User disconnect) or server (e.g. idle)
          debug('[heygen] WebSocket closed normally (1000). If you did not tap Stop, the server may have closed the connection.');
          if (reason && !reason.includes('User disconnect')) {
            // Server closed; try reconnect once after a short delay
            const delay = 2000;
            reconnectTimeoutRef.current = setTimeout(() => {
              if (wsRef.current === null) {
                debug('[heygen] Attempting reconnect after server close…');
                connect(gender).catch(() => {});
              }
            }, delay);
          }
        } else if (event.code === 1006) {
          if (event.reason?.includes('404') || event.reason?.includes('bad response code')) {
            errorMessage =
              'HeyGen API endpoint not found (404). Please check the STREAMING_API_URL in your configuration. The endpoint may have changed - refer to HeyGen documentation.';
          } else {
            errorMessage =
              'Connection closed abnormally. Check your API key, avatar ID, and network connection.';
          }
        } else if (event.code === 1002) {
          errorMessage =
            'Protocol error. The WebSocket endpoint may not support this connection method.';
        } else if (event.code === 1003) {
          errorMessage = 'Invalid data received. Check your API key and avatar ID format.';
        } else if (event.code === 1008) {
          errorMessage = 'Policy violation. Your API key may be invalid or expired.';
        }

        setState(prev => ({
          ...prev,
          status: 'disconnected',
          error: errorMessage || (event.code === 1000 ? null : prev.error),
          isConnected: false,
        }));
        wsRef.current = null;

        const shouldReconnect =
          event.code !== 1000 && event.code !== 1006 && event.code !== 1008 && !event.wasClean;

        if (shouldReconnect) {
          reconnectTimeoutRef.current = setTimeout(() => {
            if (wsRef.current === null) {
              connect(gender).catch(() => {});
            }
          }, 3000);
        }
      };

      wsRef.current = ws;
      debug('[heygen] connect() done');
    } catch (error) {
      debug(`[heygen] connect() failed: ${error instanceof Error ? error.message : String(error)}`);
      setState({
        status: 'error',
        error: error instanceof Error ? error.message : 'Failed to connect',
        isConnected: false,
        livekitUrl: null,
        livekitToken: null,
      });
      throw error;
    }
  }, []);

  const handleMessage = (message: any) => {
    // Handle different message types from HeyGen API
    switch (message.type) {
      case 'status':
        if (message.status === 'listening') {
          setState(prev => ({ ...prev, status: 'listening' }));
        } else if (message.status === 'speaking') {
          setState(prev => ({ ...prev, status: 'speaking' }));
        }
        break;
      case 'audio':
        // Audio data in message.data
        if (audioCallbackRef.current && message.data) {
          // Convert base64 to ArrayBuffer if needed
          const buffer = base64ToArrayBuffer(message.data);
          audioCallbackRef.current(buffer);
        }
        break;
      case 'video':
        // Video data in message.data
        if (videoCallbackRef.current && message.data) {
          const buffer = base64ToArrayBuffer(message.data);
          videoCallbackRef.current(buffer);
        }
        break;
      case 'error':
        setState(prev => ({
          ...prev,
          status: 'error',
          error: message.message || 'Unknown error',
        }));
        break;
      default:
        break;
    }
  };

  const base64ToArrayBuffer = (base64: string): ArrayBuffer => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  };

  const sendAudioChunk = useCallback(async (audioData: ArrayBuffer | string): Promise<void> => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected');
    }
    if (!audioRawFrameRef.current) {
      throw new Error('Audio frame encoder not initialized');
    }

    try {
      // Match HeyGen official SDK format: protobuf-encoded pipecat.Frame(audio=AudioRawFrame)
      const pcmBytes =
        typeof audioData === 'string'
          ? new Uint8Array(base64ToArrayBuffer(audioData))
          : new Uint8Array(audioData);
      const frame = audioRawFrameRef.current.create({
        audio: {
          audio: Array.from(pcmBytes),
          sampleRate: 16000,
          numChannels: 1,
        },
      });
      const encoded = new Uint8Array(audioRawFrameRef.current.encode(frame).finish());
      wsRef.current.send(encoded);
    } catch (error) {
      throw error;
    }
  }, []);

  const speakText = useCallback(async (text: string): Promise<void> => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const session = sessionRef.current;
    if (!session) throw new Error('Session not initialized');
    // Use repeat for deterministic app-driven responses (avoid LLM drifting away from app data).
    await sendStreamingTask(session.sessionToken, session.sessionId, trimmed, 'repeat');
  }, []);

  const interruptAvatar = useCallback(async (): Promise<void> => {
    const session = sessionRef.current;
    if (!session) return;
    try {
      await interruptStreaming(session.sessionToken, session.sessionId);
    } catch {
      // best-effort interrupt only
    }
  }, []);

  const disconnect = useCallback(async () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    const session = sessionRef.current;
    if (session) {
      try {
        await stopStreaming(session.sessionToken, session.sessionId);
      } catch {
        /* Ignore stop errors */
      }
      sessionRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnect');
      wsRef.current = null;
    }

    setState({
      status: 'idle',
      error: null,
      isConnected: false,
      livekitUrl: null,
      livekitToken: null,
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    state,
    connect,
    disconnect,
    sendAudioChunk,
    speakText,
    interruptAvatar,
  };
};

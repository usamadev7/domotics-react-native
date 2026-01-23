import { useState, useEffect, useRef, useCallback } from 'react';
import { AgentGender } from '../constants/heygen';
import { HEYGEN_CONFIG } from '../constants/heygen';

export type StreamStatus = 'idle' | 'connecting' | 'connected' | 'listening' | 'speaking' | 'error' | 'disconnected';

export interface HeyGenStreamState {
  status: StreamStatus;
  error: string | null;
  isConnected: boolean;
}

export interface UseHeyGenStreamReturn {
  state: HeyGenStreamState;
  connect: (gender: AgentGender) => Promise<void>;
  disconnect: () => void;
  sendAudioChunk: (audioData: ArrayBuffer | string) => Promise<void>;
  onAudioReceived?: (audioData: ArrayBuffer) => void;
  onVideoReceived?: (videoData: ArrayBuffer) => void;
}

/**
 * Hook for managing HeyGen Interactive Avatar Streaming API connection
 * Handles WebSocket connection, audio streaming, and response handling
 */
export const useHeyGenStream = (
  onAudioReceived?: (audioData: ArrayBuffer) => void,
  onVideoReceived?: (videoData: ArrayBuffer) => void
): UseHeyGenStreamReturn => {
  const [state, setState] = useState<HeyGenStreamState>({
    status: 'idle',
    error: null,
    isConnected: false,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const audioCallbackRef = useRef(onAudioReceived);
  const videoCallbackRef = useRef(onVideoReceived);

  // Update callbacks when they change
  useEffect(() => {
    audioCallbackRef.current = onAudioReceived;
    videoCallbackRef.current = onVideoReceived;
  }, [onAudioReceived, onVideoReceived]);

  const connect = useCallback(async (gender: AgentGender): Promise<void> => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return; // Already connected
    }

    if (!HEYGEN_CONFIG.API_KEY) {
      setState({
        status: 'error',
        error: 'HeyGen API key not configured',
        isConnected: false,
      });
      throw new Error('HeyGen API key not configured');
    }

    const avatarId =
      gender === 'male'
        ? HEYGEN_CONFIG.AVATAR_IDS.MALE
        : HEYGEN_CONFIG.AVATAR_IDS.FEMALE;

    if (!avatarId) {
      setState({
        status: 'error',
        error: `Avatar ID not configured for ${gender} agent`,
        isConnected: false,
      });
      throw new Error(`Avatar ID not configured for ${gender} agent`);
    }

    setState((prev) => ({ ...prev, status: 'connecting', error: null }));

    try {
      // Construct WebSocket URL with authentication and avatar ID
      // Note: Some HeyGen endpoints may require different URL formats or authentication methods
      // Check HeyGen documentation for the exact format required
      let wsUrl = HEYGEN_CONFIG.STREAMING_API_URL;
      
      // Check if URL already contains query parameters
      const hasQueryParams = wsUrl.includes('?');
      const separator = hasQueryParams ? '&' : '?';
      
      // Add API key and avatar ID as query parameters
      // Some APIs may require these in headers instead - adjust if needed
      wsUrl = `${wsUrl}${separator}api_key=${encodeURIComponent(HEYGEN_CONFIG.API_KEY)}&avatar_id=${encodeURIComponent(avatarId)}`;

      console.log('Connecting to HeyGen WebSocket:', wsUrl.replace(HEYGEN_CONFIG.API_KEY, '***REDACTED***'));
      
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('HeyGen WebSocket connected');
        setState({
          status: 'connected',
          error: null,
          isConnected: true,
        });
      };

      ws.onmessage = (event) => {
        try {
          // Handle different message types from HeyGen
          if (event.data instanceof ArrayBuffer) {
            // Binary audio/video data
            // HeyGen typically sends audio as ArrayBuffer
            if (audioCallbackRef.current) {
              audioCallbackRef.current(event.data);
            }
          } else if (typeof event.data === 'string') {
            // JSON messages for status updates
            const message = JSON.parse(event.data);
            handleMessage(message);
          } else if (event.data instanceof Blob) {
            // Convert Blob to ArrayBuffer for audio
            event.data.arrayBuffer().then((buffer) => {
              if (audioCallbackRef.current) {
                audioCallbackRef.current(buffer);
              }
            });
          }
        } catch (error) {
          console.error('Error processing HeyGen message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('HeyGen WebSocket error:', error);
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: 'Connection error occurred',
          isConnected: false,
        }));
      };

      ws.onclose = (event) => {
        console.log('HeyGen WebSocket closed:', event.code, event.reason);
        
        let errorMessage: string | null = null;
        
        // Handle specific error codes
        if (event.code === 1006) {
          // Abnormal closure - often means 404 or connection refused
          if (event.reason?.includes('404') || event.reason?.includes('bad response code')) {
            errorMessage = 'HeyGen API endpoint not found (404). Please check the STREAMING_API_URL in your configuration. The endpoint may have changed - refer to HeyGen documentation.';
          } else {
            errorMessage = 'Connection closed abnormally. Check your API key, avatar ID, and network connection.';
          }
        } else if (event.code === 1002) {
          errorMessage = 'Protocol error. The WebSocket endpoint may not support this connection method.';
        } else if (event.code === 1003) {
          errorMessage = 'Invalid data received. Check your API key and avatar ID format.';
        } else if (event.code === 1008) {
          errorMessage = 'Policy violation. Your API key may be invalid or expired.';
        }
        
        setState((prev) => ({
          ...prev,
          status: 'disconnected',
          error: errorMessage || prev.error,
          isConnected: false,
        }));
        wsRef.current = null;

        // Don't auto-reconnect on 404 or authentication errors
        const shouldReconnect = 
          event.code !== 1000 && 
          event.code !== 1006 && 
          event.code !== 1008 &&
          !event.wasClean;
          
        if (shouldReconnect) {
          reconnectTimeoutRef.current = setTimeout(() => {
            if (wsRef.current === null) {
              connect(gender).catch(console.error);
            }
          }, 3000);
        }
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Failed to connect to HeyGen:', error);
      setState({
        status: 'error',
        error: error instanceof Error ? error.message : 'Failed to connect',
        isConnected: false,
      });
      throw error;
    }
  }, []);

  const handleMessage = (message: any) => {
    // Handle different message types from HeyGen API
    switch (message.type) {
      case 'status':
        if (message.status === 'listening') {
          setState((prev) => ({ ...prev, status: 'listening' }));
        } else if (message.status === 'speaking') {
          setState((prev) => ({ ...prev, status: 'speaking' }));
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
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: message.message || 'Unknown error',
        }));
        break;
      default:
        console.log('Unknown message type:', message.type);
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

    try {
      // Send audio data to HeyGen
      // Convert to appropriate format based on HeyGen API requirements
      if (typeof audioData === 'string') {
        // Base64 string - send as JSON message
        wsRef.current.send(
          JSON.stringify({
            type: 'audio',
            data: audioData,
            format: 'base64',
          })
        );
      } else {
        // ArrayBuffer - send as binary
        wsRef.current.send(audioData);
      }
    } catch (error) {
      console.error('Failed to send audio chunk:', error);
      throw error;
    }
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnect');
      wsRef.current = null;
    }

    setState({
      status: 'idle',
      error: null,
      isConnected: false,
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
  };
};

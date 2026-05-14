import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import {
  LiveKitRoom,
  useTracks,
  VideoTrack,
  isTrackReference,
  useConnectionState,
  useRoomContext,
  useRemoteParticipants,
  AudioSession,
} from '@livekit/react-native';
import { RoomEvent, Track } from 'livekit-client';
import { useHeyGenStream, StreamStatus, TranscriptEvent } from '../../hooks/useHeyGenStream';
import { useHeyGenVoiceCapture } from '../../hooks/useHeyGenVoiceCapture';
import { AgentGender } from '../../constants/heygen';
import { Device, useDevices } from '../../contexts/DeviceContext';
import type { Area } from '../../contexts/AreaContext';
import { useAreas } from '../../contexts/AreaContext';
import type { Gateway } from '../../contexts/GatewayContext';
import { useGateways } from '../../contexts/GatewayContext';
import { useScenes } from '../../contexts/SceneContext';
import type { Scene } from '../../contexts/SceneContext';
import {
  controlHuaweiBulb,
  getStoredHuaweiCredentials,
  runSceneWithHuaweiSync,
  savePowerState,
} from '../../services/huaweiSmartApi';
import {
  getSmartHomeIntent,
  isOpenAIConfigured,
} from '../../services/openaiSmartHome';
import { useAvatarSmartHomeTranscript } from '../../hooks/useAvatarSmartHomeHandler';
import { it } from '../../locale/it';
import VoiceControls from './VoiceControls';
import VoiceAnimation from './VoiceAnimation';
import DebugLogPanel from './DebugLogPanel';

interface HeyGenSessionProps {
  gender: AgentGender;
  onClose: () => void;
  welcomeOnConnect?: boolean;
  welcomeMessage?: string;
}

export function AvatarRoomContent({
  gender,
  onClose,
  onRetry,
  debugLog,
  debugLines,
  streamStatus,
  error,
  pcmLevel = 0,
  useWebSocketVoice = false,
  onTranscriptEvent,
  registerRoom,
}: {
  gender: AgentGender;
  onClose: () => void;
  onRetry?: () => void;
  debugLog: (line: string) => void;
  debugLines: string[];
  streamStatus: StreamStatus;
  error: string | null;
  pcmLevel?: number;
  /** When true, we send voice via WebSocket (PCM) only – don’t use LiveKit mic to avoid two consumers. */
  useWebSocketVoice?: boolean;
  onTranscriptEvent?: (event: TranscriptEvent) => void;
  registerRoom?: (room: import('livekit-client').Room | null) => void;
}) {
  const connectionState = useConnectionState();
  const room = useRoomContext();

  useEffect(() => {
    registerRoom?.(room ?? null);
    return () => {
      registerRoom?.(null);
    };
  }, [room, registerRoom]);

  const remoteParticipants = useRemoteParticipants();
  // Subscribe to Camera and ScreenShare (HeyGen may use either for avatar video)
  const tracks = useTracks(
    [Track.Source.Camera, Track.Source.ScreenShare],
    { onlySubscribed: false }
  );
  const videoTrackRef = tracks.find((t) => isTrackReference(t)) ?? null;
  const [micLevel, setMicLevel] = useState(0);
  const displayLevel = Math.max(pcmLevel, micLevel);

  useEffect(() => {
    debugLog(`[livekit] remoteParticipants=${remoteParticipants.length} tracks=${tracks.length}`);
  }, [remoteParticipants.length, tracks.length, debugLog]);

  useEffect(() => {
    if (!room) return;
    let mounted = true;
    const tick = () => {
      if (!mounted) return;
      const level = room.localParticipant.audioLevel ?? 0;
      setMicLevel(Math.max(0, Math.min(1, level)));
    };
    tick();
    const id = setInterval(tick, 120);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [room]);

  useEffect(() => {
    debugLog(`[livekit] connectionState=${String(connectionState)}`);
  }, [connectionState, debugLog]);

  useEffect(() => {
    if (!room) return;
    const logMicState = () => {
      const pubs = Array.from(room.localParticipant.audioTrackPublications.values());
      const enabled = (room.localParticipant as any).isMicrophoneEnabled;
      const hasAudio = pubs.some((p) => p.track && p.kind === 'audio');
      debugLog(
        `[livekit] local mic enabled=${String(enabled)} publishedAudioTracks=${pubs.length} hasAudio=${hasAudio}`,
      );
      if (hasAudio) {
        debugLog('[livekit] Your mic is published to the room. If the avatar still does not respond, HeyGen may require sending your voice via their WebSocket (PCM) instead of LiveKit.');
      }
    };
    room.on(RoomEvent.LocalTrackPublished, logMicState);
    room.on(RoomEvent.LocalTrackUnpublished, logMicState);
    logMicState();
    return () => {
      room.off(RoomEvent.LocalTrackPublished, logMicState);
      room.off(RoomEvent.LocalTrackUnpublished, logMicState);
    };
  }, [room, debugLog]);

  useEffect(() => {
    if (!room || !onTranscriptEvent) return;
    const onData = (payload: Uint8Array) => {
      try {
        const raw = new TextDecoder().decode(payload);
        const msg = JSON.parse(raw) as any;
        const rawType = String(msg?.type ?? msg?.event_type ?? 'unknown');
        const text = typeof msg?.message === 'string' ? msg.message : typeof msg?.text === 'string' ? msg.text : null;
        if (!text || !text.trim()) return;
        const lower = rawType.toLowerCase();
        const source: TranscriptEvent['source'] = lower.includes('user')
          ? 'user'
          : lower.includes('avatar')
            ? 'avatar'
            : 'event';
        // Only forward actual transcription events so we don't run the handler multiple times per utterance
        // (e.g. LiveAvatar may send user.transcription multiple times or other user.* events with text).
        const isUserTranscription = source === 'user' && lower.includes('transcription');
        const isAvatarTranscription = source === 'avatar' && lower.includes('transcription');
        if (!isUserTranscription && !isAvatarTranscription) return;
        debugLog(`[LIVEKIT_EVT] ${source} type=${rawType} text="${text.trim()}"`);
        onTranscriptEvent({
          source,
          text: text.trim(),
          rawType,
        });
      } catch {
        // ignore malformed/unknown room data messages
      }
    };
    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [room, onTranscriptEvent, debugLog]);

  useEffect(() => {
    if (!room || String(connectionState).toLowerCase() !== 'connected') return;
    const lp = room.localParticipant as any;
    const run = async () => {
      try {
        if (useWebSocketVoice) {
          if (typeof lp.setMicrophoneEnabled === 'function') {
            await lp.setMicrophoneEnabled(false);
            debugLog('[livekit] mic disabled (using WebSocket voice only)');
          }
          return;
        }
        await AudioSession.startAudioSession();
        debugLog('[livekit] AudioSession started');
        if (typeof lp.setMicrophoneEnabled === 'function') {
          debugLog('[livekit] ensuring microphone is enabled…');
          await lp.setMicrophoneEnabled(true);
          debugLog('[livekit] microphone enable requested');
        }
      } catch (e) {
        debugLog(
          `[livekit] audio/mic setup failed: ${e instanceof Error ? e.message : String(e)}`,
        );
      }
    };
    run();
  }, [room, connectionState, useWebSocketVoice, debugLog]);

  const isListening =
    streamStatus === 'listening' || streamStatus === 'connected';
  const statusMessage =
    streamStatus === 'speaking'
      ? it.agentSession.speaking
      : isListening
        ? it.agentSession.speakNow
        : it.agentSession.connecting;

  return (
    <View style={styles.avatarRoot}>
      <View style={styles.videoContainer}>
        {videoTrackRef ? (
          <View style={styles.videoWrapper}>
            <VideoTrack
              trackRef={videoTrackRef}
              style={styles.videoTrack}
              objectFit="contain"
            />
          </View>
        ) : (
          <View style={styles.placeholder}>
            <VoiceAnimation size={100} color="#A61E1D" />
            <Text className="text-white mt-3 text-sm">
              {statusMessage}
            </Text>
          </View>
        )}
      </View>

      {/* Interaction status + mic volume bar */}
      <View style={styles.statusSection}>
        <Text
          style={[
            styles.statusText,
            {
              color:
                streamStatus === 'speaking'
                  ? '#2E7D32'
                  : isListening
                    ? '#A61E1D'
                    : '#6B6B6B',
            },
          ]}
        >
          {statusMessage}
        </Text>
        <View style={styles.volumeBarContainer}>
          <Text style={styles.volumeLabel}>{it.agentSession.yourVoice}</Text>
          <View style={styles.volumeTrack}>
            <View
              style={[
                styles.volumeFill,
                { width: `${Math.round(displayLevel * 100)}%` },
              ]}
            />
          </View>
        </View>
      </View>

      <VoiceControls
        state={error ? 'error' : streamStatus === 'listening' ? 'listening' : streamStatus === 'speaking' ? 'speaking' : 'listening'}
        onStop={onClose}
        onRetry={error ? onRetry : undefined}
        error={error}
      />
    </View>
  );
}

const HeyGenSession: React.FC<HeyGenSessionProps> = ({
  gender,
  onClose,
  welcomeOnConnect = false,
  welcomeMessage,
}) => {
  const { devices, setDevicePower } = useDevices();
  const { areas } = useAreas();
  const { gateways, selectedGateway } = useGateways();
  const { scenes, getScenesByGatewayId } = useScenes();
  const [debugLines, setDebugLines] = useState<string[]>([]);
  const [showDebug, setShowDebug] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pcmLevel, setPcmLevel] = useState(0);
  const devicesRef = useRef<Device[]>(devices);
  const areasRef = useRef<Area[]>(areas);
  const gatewaysRef = useRef<Gateway[]>(gateways);
  const selectedGatewayRef = useRef<Gateway | null>(selectedGateway);
  const scenesRef = useRef<Scene[]>(scenes);
  const lastHandledRef = useRef<{ text: string; ts: number }>({ text: '', ts: 0 });
  const speakRef = useRef<(text: string) => Promise<void>>(async () => {});
  const interruptRef = useRef<() => Promise<void>>(async () => {});
  const welcomeSpokenRef = useRef(false);

  const addDebugLine = useCallback((line: string) => {
    setDebugLines((prev) => [...prev.slice(-98), line]);
  }, []);

  useEffect(() => {
    devicesRef.current = devices;
  }, [devices]);
  useEffect(() => {
    areasRef.current = areas;
  }, [areas]);
  useEffect(() => {
    gatewaysRef.current = gateways;
  }, [gateways]);
  useEffect(() => {
    selectedGatewayRef.current = selectedGateway;
  }, [selectedGateway]);
  useEffect(() => {
    scenesRef.current = scenes;
  }, [scenes]);

  const handleTranscript = useAvatarSmartHomeTranscript({
    speakRef,
    interruptRef,
    devicesRef,
    areasRef,
    gatewaysRef,
    selectedGatewayRef,
    scenesRef,
    lastHandledRef,
    setDevicePower,
    addDebugLine,
    getScenesByGatewayId,
    getStoredHuaweiCredentials,
    controlHuaweiBulb,
    savePowerState,
    runSceneWithHuaweiSync,
    isOpenAIConfigured,
    getSmartHomeIntent,
  });

  const heyGenStream = useHeyGenStream(undefined, undefined, addDebugLine, handleTranscript);
  const streamStatus = heyGenStream.state.status;

  useEffect(() => {
    speakRef.current = heyGenStream.speakText;
    interruptRef.current = heyGenStream.interruptAvatar;
  }, [heyGenStream.speakText, heyGenStream.interruptAvatar]);

  useEffect(() => {
    if (!welcomeOnConnect || !welcomeMessage?.trim()) return;
    if (welcomeSpokenRef.current) return;
    if (streamStatus !== 'listening' && streamStatus !== 'connected') return;
    welcomeSpokenRef.current = true;
    const text = welcomeMessage.trim();
    void (async () => {
      try {
        addDebugLine('[ui] welcome prompt');
        await heyGenStream.speakText(text);
      } catch (e) {
        addDebugLine(`[welcome] speak failed: ${e}`);
      }
    })();
  }, [welcomeOnConnect, welcomeMessage, streamStatus, heyGenStream.speakText, addDebugLine]);

  useHeyGenVoiceCapture({
    sendAudioChunk: heyGenStream.sendAudioChunk,
    enabled: !!heyGenStream.state.livekitToken && heyGenStream.state.isConnected,
    muted: false,
    onDebug: addDebugLine,
    onLevel: setPcmLevel,
  });

  const initializeSession = useCallback(async () => {
    setError(null);
    try {
      addDebugLine('[ui] connecting…');
      await heyGenStream.connect(gender);
      setIsInitialized(true);
      addDebugLine('[ui] session initialized');
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      setError(it.agentSession.initFailed);
      addDebugLine(`[ui] init error: ${detail}`);
    }
  }, [gender, heyGenStream.connect, addDebugLine]);

  useEffect(() => {
    initializeSession();
  }, []);

  const cleanup = useCallback(async () => {
    await heyGenStream.disconnect();
  }, [heyGenStream.disconnect]);

  const handleStop = useCallback(async () => {
    await cleanup();
    onClose();
  }, [cleanup, onClose]);

  const handleRetry = useCallback(async () => {
    setError(null);
    setIsInitialized(false);
    await cleanup();
    setTimeout(() => initializeSession(), 500);
  }, [cleanup, initializeSession]);

  if (!isInitialized && !error) {
    return (
      <View className="flex-1 justify-center items-center px-6">
        <ActivityIndicator size="large" color="#A61E1D" />
        <Text className="text-lg text-gray-900 mt-4 font-medium">{it.agentSession.connectHeyGen}</Text>
        <Text className="text-sm text-gray-500 mt-2">{it.agentSession.waitSeconds}</Text>
        <TouchableOpacity
          onPress={() => setShowDebug((v) => !v)}
          className="mt-6 px-3 py-1.5 rounded-full bg-gray-100"
        >
          <Text className="text-xs text-gray-500">{showDebug ? it.agentSession.hideLogs : it.agentSession.showLogs}</Text>
        </TouchableOpacity>
        {showDebug && (
          <View className="w-full mt-4 max-h-40">
            <DebugLogPanel title={it.agentSession.debugTitle} lines={debugLines} />
          </View>
        )}
      </View>
    );
  }

  const { livekitUrl, livekitToken } = heyGenStream.state;

  // LiveKit expects wss:// for serverUrl; HeyGen may return https://
  const serverUrl = livekitUrl?.replace(/^https:\/\//, 'wss://') ?? livekitUrl ?? '';

  if (livekitUrl && livekitToken) {
    return (
      <LiveKitRoom
        key={livekitToken}
        serverUrl={serverUrl}
        token={livekitToken}
        connect={true}
        audio={true}
        video={false}
        options={{ adaptiveStream: { pixelDensity: 'screen' } }}
        onDisconnected={handleStop}
      >
        <View className="flex-1 px-4">
          <AvatarRoomContent
            gender={gender}
            onClose={handleStop}
            onRetry={handleRetry}
            debugLog={addDebugLine}
            debugLines={showDebug ? debugLines : []}
            streamStatus={streamStatus}
            error={error}
            pcmLevel={pcmLevel}
            useWebSocketVoice={heyGenStream.state.isConnected}
            onTranscriptEvent={handleTranscript}
          />
          <View className="py-3 flex-row justify-center">
            <TouchableOpacity
              onPress={() => setShowDebug((v) => !v)}
              className="px-3 py-1.5 rounded-full bg-gray-100"
              activeOpacity={0.8}
            >
              <Text className="text-xs text-gray-500">{showDebug ? it.agentSession.hideLogs : it.agentSession.showLogs}</Text>
            </TouchableOpacity>
          </View>
          {showDebug && (
            <View className="max-h-32">
              <DebugLogPanel title={it.agentSession.debugTitle} lines={debugLines} />
            </View>
          )}
        </View>
      </LiveKitRoom>
    );
  }

  return (
    <View className="items-center py-6">
      <View className="w-24 h-24 rounded-full bg-[#A61E1D] justify-center items-center mb-6">
        <Text className="text-4xl">{gender === 'male' ? '👨' : '👩'}</Text>
      </View>
      <Text className="text-lg font-semibold text-gray-900 mb-1">
        {gender === 'male' ? it.agentSession.maleAgent : it.agentSession.femaleAgent}
      </Text>
      {error && (
        <Text className="text-sm text-red-600 text-center px-4 mb-4">{error}</Text>
      )}
      <VoiceControls
        state={error ? 'error' : 'listening'}
        onStop={handleStop}
        onRetry={error ? handleRetry : undefined}
        error={error}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  avatarRoot: {
    flex: 1,
    paddingHorizontal: 16,
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 240,
  },
  videoWrapper: {
    width: '100%',
    height: 280,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  videoTrack: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: 280,
    borderRadius: 16,
    backgroundColor: '#111827',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusSection: {
    marginTop: 16,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  volumeBarContainer: {
    marginBottom: 4,
    marginTop: 4,
  },
  volumeLabel: {
    fontSize: 12,
    color: '#6B6B6B',
    marginBottom: 6,
  },
  volumeTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  volumeFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#A61E1D',
  },
});

export default HeyGenSession;

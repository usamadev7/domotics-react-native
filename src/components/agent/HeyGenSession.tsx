import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import {
  LiveKitRoom,
  useTracks,
  VideoTrack,
  isTrackReference,
  AudioSession,
  useConnectionState,
  useRoomContext,
} from '@livekit/react-native';
import { RoomEvent, Track } from 'livekit-client';
import { useMicrophone } from '../../hooks/useMicrophone';
import { useHeyGenStream, StreamStatus } from '../../hooks/useHeyGenStream';
import { AgentGender } from '../../constants/heygen';
import { checkHeyGenConfig } from '../../utils/heygenConfigCheck';
import VoiceControls from './VoiceControls';
import VoiceAnimation from './VoiceAnimation';
import DebugLogPanel from './DebugLogPanel';

interface HeyGenSessionProps {
  gender: AgentGender;
  onClose: () => void;
}

function AvatarRoomContent({
  gender,
  onClose,
  onRetry,
  debugLog,
  debugLines,
  streamStatus,
  error,
}: {
  gender: AgentGender;
  onClose: () => void;
  onRetry?: () => void;
  debugLog: (line: string) => void;
  debugLines: string[];
  streamStatus: StreamStatus;
  error: string | null;
}) {
  const connectionState = useConnectionState();
  const room = useRoomContext();
  const tracks = useTracks([Track.Source.Camera], { onlySubscribed: true });
  const videoTrack = tracks.find(t => isTrackReference(t));
  const [micLevel, setMicLevel] = useState(0);
  const [micEnabled, setMicEnabled] = useState<boolean | null>(null);

  // LiveKit's Participant.audioLevel is a 0..1 speaking level signal.
  // This is more reliable for "mic input meter" than track volume hooks.
  useEffect(() => {
    if (!room) return;

    let mounted = true;
    const tick = () => {
      if (!mounted) return;
      const level = room.localParticipant.audioLevel || 0;
      setMicLevel(Math.max(0, Math.min(1, level)));
      // LiveKit exposes mic enabled state via local participant helpers.
      const enabled = (room.localParticipant as any).isMicrophoneEnabled;
      setMicEnabled(typeof enabled === 'boolean' ? enabled : null);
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
      debugLog(
        `[livekit] local mic enabled=${String(enabled)} publishedAudioTracks=${pubs.length}`,
      );
    };

    const onPub = () => logMicState();
    const onUnpub = () => logMicState();
    logMicState();

    room.on(RoomEvent.LocalTrackPublished, onPub);
    room.on(RoomEvent.LocalTrackUnpublished, onUnpub);
    return () => {
      room.off(RoomEvent.LocalTrackPublished, onPub);
      room.off(RoomEvent.LocalTrackUnpublished, onUnpub);
    };
  }, [room, debugLog]);

  // Force-enable mic after connected (sometimes audio={true} isn't enough on some devices)
  useEffect(() => {
    if (!room) return;
    if (String(connectionState).toLowerCase() !== 'connected') return;
    const enable = async () => {
      try {
        const lp: any = room.localParticipant as any;
        if (typeof lp.setMicrophoneEnabled === 'function') {
          debugLog('[livekit] ensuring microphone is enabled…');
          await lp.setMicrophoneEnabled(true);
          debugLog('[livekit] microphone enable requested');
        }
      } catch (e) {
        debugLog(
          `[livekit] microphone enable failed: ${e instanceof Error ? e.message : String(e)}`,
        );
      }
    };
    enable();
  }, [room, connectionState, debugLog]);

  const getVoiceControlState = (): 'idle' | 'listening' | 'speaking' | 'error' => {
    if (error || streamStatus === 'error') return 'error';
    if (streamStatus === 'speaking') return 'speaking';
    if (streamStatus === 'listening' || streamStatus === 'connected') return 'listening';
    return 'idle';
  };

  const badge =
    getVoiceControlState() === 'speaking'
      ? 'SPEAKING'
      : getVoiceControlState() === 'listening'
        ? 'LISTENING'
        : getVoiceControlState() === 'error'
          ? 'ERROR'
          : 'READY';

  return (
    <View className="flex-1 px-4 pt-3 pb-6">
      <View className="rounded-3xl bg-white border border-gray-200 overflow-hidden">
        {/* Header */}
        <View className="px-4 pt-4 pb-3 flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-base font-semibold text-gray-900">
              {gender === 'male' ? 'Male Agent' : 'Female Agent'}
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">
              LiveKit {String(connectionState)} · Mic{' '}
              {micEnabled === null ? '—' : micEnabled ? 'ON' : 'OFF'}
            </Text>
          </View>
          <View className="px-3 py-1 rounded-full bg-[#A61E1D]/10">
            <Text className="text-xs font-semibold text-[#A61E1D]">{badge}</Text>
          </View>
        </View>

        {/* Video */}
        <View className="w-full aspect-square bg-gray-100 items-center justify-center">
          {videoTrack && isTrackReference(videoTrack) ? (
            <VideoTrack trackRef={videoTrack} style={{ width: '100%', height: '100%' } as any} />
          ) : (
            <View className="items-center justify-center">
              <View className="w-24 h-24 rounded-full bg-[#A61E1D] items-center justify-center">
                <Text className="text-5xl">{gender === 'male' ? '👨' : '👩'}</Text>
              </View>
              <Text className="text-xs text-gray-500 mt-3">Avatar video will appear here</Text>
            </View>
          )}
        </View>

        {/* Meter + animation */}
        <View className="px-4 py-4">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-xs font-medium text-gray-700">Mic level</Text>
            <Text className="text-xs text-gray-500">{micLevel.toFixed(2)}</Text>
          </View>
          <View className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
            <View
              className="h-3 rounded-full bg-[#A61E1D]"
              style={{ width: `${Math.round(micLevel * 100)}%` }}
            />
          </View>

          <View className="mt-4 items-center">
            {(streamStatus === 'listening' || streamStatus === 'speaking') && (
              <VoiceAnimation
                size={68}
                color={streamStatus === 'speaking' ? '#2E7D32' : '#A61E1D'}
              />
            )}
            <Text className="text-sm text-gray-600 mt-3 text-center">
              {getVoiceControlState() === 'listening'
                ? 'Speak now…'
                : getVoiceControlState() === 'speaking'
                  ? 'Avatar is responding…'
                  : getVoiceControlState() === 'error'
                    ? 'Something went wrong'
                    : 'Ready'}
            </Text>
          </View>
        </View>
      </View>

      <View className="items-center mt-4">
        <VoiceControls
          state={getVoiceControlState()}
          onStop={onClose}
          onRetry={error ? onRetry : undefined}
          error={error}
        />
      </View>

      {debugLines.length > 0 && (
        <View className="mt-4">
          <DebugLogPanel title="HeyGen / LiveKit debug" lines={debugLines} />
        </View>
      )}
    </View>
  );
}

const HeyGenSession: React.FC<HeyGenSessionProps> = ({ gender, onClose }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [streamStatus, setStreamStatus] = useState<StreamStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [showDebug, setShowDebug] = useState(true);
  const [debugLines, setDebugLines] = useState<string[]>([]);

  const addDebugLine = useCallback((line: string) => {
    const ts = new Date().toISOString().slice(11, 19);
    setDebugLines(prev => {
      const next = [`${ts} ${line}`, ...prev];
      return next.slice(0, 60);
    });
  }, []);

  const microphone = useMicrophone();
  const heyGenStream = useHeyGenStream(undefined, undefined, addDebugLine);

  useEffect(() => {
    const setup = async () => {
      await AudioSession.startAudioSession();
    };
    setup();
    return () => {
      AudioSession.stopAudioSession();
    };
  }, []);

  useEffect(() => {
    initializeSession();
    return () => {
      cleanup();
    };
  }, []);

  useEffect(() => {
    setStreamStatus(heyGenStream.state.status);
    setError(heyGenStream.state.error);
    addDebugLine(
      `[ui] streamStatus=${heyGenStream.state.status} isConnected=${String(heyGenStream.state.isConnected)}`,
    );
  }, [heyGenStream.state.status, heyGenStream.state.error]);

  async function initializeSession() {
    try {
      const configCheck = checkHeyGenConfig();
      if (!configCheck.isValid) {
        setError(`Configuration Error: ${configCheck.issues.join(', ')}`);
        addDebugLine(`[mic] config invalid: ${configCheck.issues.join(', ')}`);
        return;
      }

      let attempts = 0;
      const maxAttempts = 50;
      while (!microphone.state.isInitialized && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }

      if (!microphone.state.isInitialized) {
        if (microphone.state.permissionError) {
          setError(`Audio initialization failed: ${microphone.state.permissionError}`);
          addDebugLine(`[mic] audio init failed: ${microphone.state.permissionError}`);
        } else {
          setError('Audio system initialization timeout. Please try again or restart the app.');
          addDebugLine('[mic] audio init timeout');
        }
        return;
      }

      const hasPermission = await microphone.requestPermission();
      if (!hasPermission) {
        setError('Microphone permission denied');
        addDebugLine('[mic] permission denied');
        return;
      }
      addDebugLine('[mic] permission granted');

      await heyGenStream.connect(gender);
      setIsInitialized(true);
      addDebugLine('[ui] session initialized');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize');
      addDebugLine(`[ui] init error: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  async function cleanup() {
    await heyGenStream.disconnect();
  }

  async function handleStop() {
    await cleanup();
    onClose();
  }

  async function handleRetry() {
    setError(null);
    setIsInitialized(false);
    setStreamStatus('idle');
    await cleanup();
    setTimeout(() => initializeSession(), 500);
  }

  if (!isInitialized && !error) {
    return (
      <View className="items-center py-6">
        <ActivityIndicator size="large" color="#A61E1D" />
        <Text className="text-base text-gray-600 mt-4">Initializing audio system...</Text>
        <Text className="text-sm text-gray-500 mt-2">This may take a few seconds</Text>
        {showDebug && (
          <View className="w-full px-4">
            <DebugLogPanel title="Debug" lines={debugLines} />
          </View>
        )}
      </View>
    );
  }

  const { livekitUrl, livekitToken } = heyGenStream.state;

  if (livekitUrl && livekitToken) {
    return (
      <LiveKitRoom
        serverUrl={livekitUrl}
        token={livekitToken}
        connect={true}
        audio={true}
        video={false}
        options={{ adaptiveStream: { pixelDensity: 'screen' } }}
        onDisconnected={handleStop}
      >
        <View className="w-full px-4 pt-2 flex-row justify-end">
          <TouchableOpacity
            onPress={() => setShowDebug(v => !v)}
            className="px-3 py-1 rounded-full bg-gray-100 border border-gray-200"
            activeOpacity={0.8}
          >
            <Text className="text-xs text-gray-700">{showDebug ? 'Hide logs' : 'Show logs'}</Text>
          </TouchableOpacity>
        </View>
        <AvatarRoomContent
          gender={gender}
          onClose={handleStop}
          onRetry={handleRetry}
          debugLog={addDebugLine}
          debugLines={showDebug ? debugLines : []}
          streamStatus={streamStatus}
          error={error}
        />
      </LiveKitRoom>
    );
  }

  return (
    <View className="items-center py-6">
      <View className="w-24 h-24 rounded-full bg-[#A61E1D] justify-center items-center mb-6">
        <Text className="text-4xl">{gender === 'male' ? '👨' : '👩'}</Text>
      </View>
      <Text className="text-lg font-semibold text-gray-900 mb-1">
        {gender === 'male' ? 'Male Agent' : 'Female Agent'}
      </Text>
      <VoiceControls
        state={error ? 'error' : 'listening'}
        onStop={handleStop}
        onRetry={error ? handleRetry : undefined}
        error={error}
      />
    </View>
  );
};

export default HeyGenSession;

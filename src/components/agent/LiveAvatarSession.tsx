/**
 * LiveAvatar session (FULL mode): replaces HeyGen Interactive Avatar (sunset Mar 2026).
 * Uses same smart-home voice logic; session and TTS via LiveAvatar API + LiveKit data channel.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { LiveKitRoom } from '@livekit/react-native';
import { useLiveAvatarStream, type LiveAvatarStreamStatus } from '../../hooks/useLiveAvatarStream';
import type { TranscriptEvent } from '../../hooks/useHeyGenStream';
import { AgentGender } from '../../constants/liveavatar';
import { AvatarRoomContent } from './HeyGenSession';
import VoiceControls from './VoiceControls';
import DebugLogPanel from './DebugLogPanel';
import { Device, useDevices } from '../../contexts/DeviceContext';
import { Area, useAreas } from '../../contexts/AreaContext';
import { Gateway, useGateways } from '../../contexts/GatewayContext';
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
  type SmartHomeContext,
} from '../../services/openaiSmartHome';
import { useAvatarSmartHomeTranscript } from '../../hooks/useAvatarSmartHomeHandler';

interface LiveAvatarSessionProps {
  gender: AgentGender;
  onClose: () => void;
  welcomeOnConnect?: boolean;
  welcomeMessage?: string;
}

const LiveAvatarSession: React.FC<LiveAvatarSessionProps> = ({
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
  const [isHoldingToTalk, setIsHoldingToTalk] = useState(false);

  const devicesRef = useRef<Device[]>(devices);
  const areasRef = useRef<Area[]>(areas);
  const gatewaysRef = useRef<Gateway[]>(gateways);
  const selectedGatewayRef = useRef<Gateway | null>(selectedGateway);
  const scenesRef = useRef<Scene[]>(scenes);
  const lastHandledRef = useRef<{ text: string; ts: number }>({ text: '', ts: 0 });
  const speakRef = useRef<(text: string) => Promise<void>>(async () => {});
  const interruptRef = useRef<() => Promise<void>>(async () => {});
  const welcomeSpokenRef = useRef(false);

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

  const addDebugLine = useCallback((line: string) => {
    setDebugLines((prev) => [...prev.slice(-98), line]);
  }, []);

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

  const liveAvatar = useLiveAvatarStream(addDebugLine);
  const streamStatus = liveAvatar.state.status as LiveAvatarStreamStatus;

  useEffect(() => {
    speakRef.current = liveAvatar.speakText;
    interruptRef.current = liveAvatar.interruptAvatar;
  }, [liveAvatar.speakText, liveAvatar.interruptAvatar]);

  useEffect(() => {
    if (!welcomeOnConnect || !welcomeMessage?.trim()) return;
    if (welcomeSpokenRef.current) return;
    if (streamStatus !== 'listening' && streamStatus !== 'connected') return;
    welcomeSpokenRef.current = true;
    const text = welcomeMessage.trim();
    void (async () => {
      try {
        addDebugLine('[liveavatar] welcome prompt');
        await liveAvatar.speakText(text);
      } catch (e) {
        addDebugLine(`[welcome] speak failed: ${e}`);
      }
    })();
  }, [welcomeOnConnect, welcomeMessage, streamStatus, liveAvatar.speakText, addDebugLine]);

  const initializeSession = useCallback(async () => {
    setError(null);
    try {
      addDebugLine('[liveavatar] connecting…');
      await liveAvatar.connect(gender);
      setIsInitialized(true);
      addDebugLine('[liveavatar] session initialized');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to initialize';
      setError(msg);
      addDebugLine(`[liveavatar] init error: ${msg}`);
    }
  }, [gender, liveAvatar.connect, addDebugLine]);

  useEffect(() => {
    initializeSession();
  }, []);

  const cleanup = useCallback(async () => {
    await liveAvatar.disconnect();
  }, [liveAvatar.disconnect]);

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
        <Text className="text-lg text-gray-900 mt-4 font-medium">Connecting to LiveAvatar...</Text>
        <Text className="text-sm text-gray-500 mt-2">This may take a few seconds</Text>
        <TouchableOpacity
          onPress={() => setShowDebug((v) => !v)}
          className="mt-6 px-3 py-1.5 rounded-full bg-gray-100"
        >
          <Text className="text-xs text-gray-500">{showDebug ? 'Hide logs' : 'Show logs'}</Text>
        </TouchableOpacity>
        {showDebug && (
          <View className="w-full mt-4 max-h-40">
            <DebugLogPanel title="Debug" lines={debugLines} />
          </View>
        )}
      </View>
    );
  }

  const { livekitUrl, livekitToken } = liveAvatar.state;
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
            pcmLevel={0}
            useWebSocketVoice={false}
            onTranscriptEvent={handleTranscript}
            isHoldingToTalk={isHoldingToTalk}
            onHoldToTalkStart={() => setIsHoldingToTalk(true)}
            onHoldToTalkEnd={() => setIsHoldingToTalk(false)}
            registerRoom={liveAvatar.registerRoom}
          />
          <View className="py-3 flex-row justify-center">
            <TouchableOpacity
              onPress={() => setShowDebug((v) => !v)}
              className="px-3 py-1.5 rounded-full bg-gray-100"
              activeOpacity={0.8}
            >
              <Text className="text-xs text-gray-500">{showDebug ? 'Hide logs' : 'Show logs'}</Text>
            </TouchableOpacity>
          </View>
          {showDebug && (
            <View className="max-h-32">
              <DebugLogPanel title="Debug" lines={debugLines} />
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
        {gender === 'male' ? 'Male Agent' : 'Female Agent'}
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

export default LiveAvatarSession;

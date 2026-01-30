import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import {
  LiveKitRoom,
  useTracks,
  VideoTrack,
  isTrackReference,
  AudioSession,
} from '@livekit/react-native';
import { Track } from 'livekit-client';
import { useMicrophone } from '../../hooks/useMicrophone';
import { useHeyGenStream, StreamStatus } from '../../hooks/useHeyGenStream';
import { AgentGender } from '../../constants/heygen';
import { checkHeyGenConfig } from '../../utils/heygenConfigCheck';
import VoiceControls from './VoiceControls';
import VoiceAnimation from './VoiceAnimation';

interface HeyGenSessionProps {
  gender: AgentGender;
  onClose: () => void;
}

function AvatarRoomContent({
  gender,
  onClose,
  onRetry,
  streamStatus,
  error,
}: {
  gender: AgentGender;
  onClose: () => void;
  onRetry?: () => void;
  streamStatus: StreamStatus;
  error: string | null;
}) {
  const tracks = useTracks([Track.Source.Camera], { onlySubscribed: true });
  const videoTrack = tracks.find(t => isTrackReference(t));

  const getVoiceControlState = (): 'idle' | 'listening' | 'speaking' | 'error' => {
    if (error || streamStatus === 'error') return 'error';
    if (streamStatus === 'speaking') return 'speaking';
    if (streamStatus === 'listening' || streamStatus === 'connected') return 'listening';
    return 'idle';
  };

  return (
    <View className="items-center py-6 flex-1">
      {/* Avatar video or placeholder */}
      <View className="w-48 h-48 rounded-2xl overflow-hidden bg-[#A61E1D] mb-6 items-center justify-center">
        {videoTrack && isTrackReference(videoTrack) ? (
          <VideoTrack trackRef={videoTrack} style={{ width: 192, height: 192 }} />
        ) : (
          <Text className="text-6xl">{gender === 'male' ? '👨' : '👩'}</Text>
        )}
      </View>

      {/* Voice animation */}
      {(streamStatus === 'listening' || streamStatus === 'speaking') && (
        <View className="mb-6">
          <VoiceAnimation size={80} color={streamStatus === 'speaking' ? '#2E7D32' : '#A61E1D'} />
        </View>
      )}

      <Text className="text-lg font-semibold text-gray-900 mb-1">
        {gender === 'male' ? 'Male Agent' : 'Female Agent'}
      </Text>
      <Text className="text-sm text-gray-600 mb-4">
        Speak naturally - your voice is being sent to the avatar
      </Text>

      <VoiceControls
        state={getVoiceControlState()}
        onStop={onClose}
        onRetry={error ? onRetry : undefined}
        error={error}
      />
    </View>
  );
}

const HeyGenSession: React.FC<HeyGenSessionProps> = ({ gender, onClose }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [streamStatus, setStreamStatus] = useState<StreamStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const disconnectRef = useRef<() => Promise<void>>();

  const microphone = useMicrophone();
  const heyGenStream = useHeyGenStream();

  useEffect(() => {
    disconnectRef.current = heyGenStream.disconnect;
  }, [heyGenStream.disconnect]);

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
  }, [heyGenStream.state.status, heyGenStream.state.error]);

  async function initializeSession() {
    try {
      const configCheck = checkHeyGenConfig();
      if (!configCheck.isValid) {
        setError(`Configuration Error: ${configCheck.issues.join(', ')}`);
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
        } else {
          setError('Audio system initialization timeout. Please try again or restart the app.');
        }
        return;
      }

      const hasPermission = await microphone.requestPermission();
      if (!hasPermission) {
        setError('Microphone permission denied');
        return;
      }

      await heyGenStream.connect(gender);
      setIsInitialized(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize');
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
        <AvatarRoomContent
          gender={gender}
          onClose={handleStop}
          onRetry={handleRetry}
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

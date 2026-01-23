import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Audio } from 'expo-av';
import { useMicrophone, UseMicrophoneReturn } from '../../hooks/useMicrophone';
import { useHeyGenStream, StreamStatus } from '../../hooks/useHeyGenStream';
import { AgentGender } from '../../constants/heygen';
import { checkHeyGenConfig } from '../../utils/heygenConfigCheck';
import VoiceControls from './VoiceControls';
import VoiceAnimation from './VoiceAnimation';

interface HeyGenSessionProps {
  gender: AgentGender;
  onClose: () => void;
}

const HeyGenSession: React.FC<HeyGenSessionProps> = ({ gender, onClose }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [streamStatus, setStreamStatus] = useState<StreamStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const soundRef = useRef<Audio.Sound | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Define audio/video handlers before using them
  const handleAudioReceived = React.useCallback(async (audioData: ArrayBuffer) => {
    try {
      // Stop any currently playing sound
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      // Convert ArrayBuffer to base64 for Expo Audio
      const base64 = arrayBufferToBase64(audioData);
      const uri = `data:audio/mp3;base64,${base64}`;

      // Play the audio response
      const { sound } = await Audio.Sound.createAsync({ uri });
      soundRef.current = sound;
      await sound.playAsync();

      // Clean up when playback finishes
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
          soundRef.current = null;
        }
      });
    } catch (err) {
      console.error('Error playing audio response:', err);
    }
  }, []);

  const handleVideoReceived = React.useCallback((videoData: ArrayBuffer) => {
    // Handle video stream if needed
    // HeyGen may send video frames that can be rendered
    console.log('Video data received:', videoData.byteLength, 'bytes');
  }, []);

  const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const microphone = useMicrophone();
  const heyGenStream = useHeyGenStream(
    handleAudioReceived,
    handleVideoReceived
  );

  // Initialize session on mount
  useEffect(() => {
    initializeSession();
    return () => {
      cleanup();
    };
  }, []);

  // Update stream status when HeyGen state changes
  useEffect(() => {
    setStreamStatus(heyGenStream.state.status);
    setError(heyGenStream.state.error);
  }, [heyGenStream.state.status, heyGenStream.state.error]);

  async function initializeSession() {
    try {
      // Validate HeyGen configuration first
      const configCheck = checkHeyGenConfig();
      if (!configCheck.isValid) {
        const errorMessage = `Configuration Error: ${configCheck.issues.join(', ')}`;
        console.error(errorMessage);
        setError(errorMessage);
        return;
      }

      // Wait for audio system to initialize (give it more time)
      let attempts = 0;
      const maxAttempts = 50; // Increased from 10 to 50 (5 seconds total)
      while (!microphone.state.isInitialized && attempts < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        attempts++;
      }

      if (!microphone.state.isInitialized) {
        // Check if there was an initialization error
        if (microphone.state.permissionError) {
          setError(`Audio initialization failed: ${microphone.state.permissionError}`);
        } else {
          setError('Audio system initialization timeout. Please try again or restart the app.');
        }
        return;
      }

      // Request microphone permission
      const hasPermission = await microphone.requestPermission();
      if (!hasPermission) {
        setError('Microphone permission denied');
        return;
      }

      // Connect to HeyGen
      await heyGenStream.connect(gender);
      setIsInitialized(true);

      // Start continuous recording and streaming
      startStreaming();
    } catch (err) {
      console.error('Failed to initialize session:', err);
      setError(err instanceof Error ? err.message : 'Failed to initialize');
    }
  }

  async function startStreaming() {
    try {
      // Ensure audio is initialized before starting recording
      if (!microphone.state.isInitialized) {
        setError('Audio system not initialized. Please try again.');
        return;
      }

      // Start microphone recording
      await microphone.startRecording();

      // Set up real-time audio streaming
      // For production, you'd want to use WebRTC or a more sophisticated streaming approach
      // This is a simplified implementation that sends audio periodically
      // Note: Expo Audio Recording doesn't provide real-time chunks directly,
      // so this approach reads the recording file periodically
      recordingIntervalRef.current = setInterval(async () => {
        if (microphone.state.isRecording && heyGenStream.state.isConnected) {
          try {
            // In a real implementation, you'd stream audio chunks in real-time
            // For now, we'll use the recording URI approach
            // This requires the HeyGen API to accept file uploads or base64 audio
            const uri = microphone.getRecordingUri();
            if (uri) {
              // Convert audio file to base64 and send
              // Note: This is a placeholder - actual implementation depends on HeyGen API
              // You may need to use fetch to read the file or use a different streaming method
              console.log('Audio URI available:', uri);
            }
          } catch (err) {
            console.error('Error processing audio:', err);
          }
        }
      }, 1000); // Check every second
    } catch (err) {
      console.error('Failed to start streaming:', err);
      setError(err instanceof Error ? err.message : 'Failed to start streaming');
    }
  }


  async function cleanup() {
    // Clear intervals
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }

    // Stop recording
    if (microphone.state.isRecording) {
      await microphone.stopRecording().catch(console.error);
    }

    // Disconnect from HeyGen
    heyGenStream.disconnect();

    // Stop audio playback
    if (soundRef.current) {
      await soundRef.current.unloadAsync().catch(console.error);
      soundRef.current = null;
    }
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
    // Small delay before retrying
    setTimeout(() => {
      initializeSession();
    }, 500);
  }

  const getVoiceControlState = (): 'idle' | 'listening' | 'speaking' | 'error' => {
    if (error || streamStatus === 'error') return 'error';
    if (streamStatus === 'speaking') return 'speaking';
    if (streamStatus === 'listening' || streamStatus === 'connected') return 'listening';
    return 'idle';
  };

  if (!isInitialized && !error) {
    return (
      <View className="items-center py-6">
        <ActivityIndicator size="large" color="#A61E1D" />
        <Text className="text-base text-gray-600 mt-4">Initializing audio system...</Text>
        <Text className="text-sm text-gray-500 mt-2">This may take a few seconds</Text>
      </View>
    );
  }

  return (
    <View className="items-center py-6">
      {/* Avatar placeholder - can be replaced with video stream */}
      <View className="w-24 h-24 rounded-full bg-[#A61E1D] justify-center items-center mb-6">
        <Text className="text-4xl">{gender === 'male' ? '👨' : '👩'}</Text>
      </View>

      {/* Voice animation - shows pulsing when listening/speaking */}
      {(streamStatus === 'listening' || streamStatus === 'speaking') && (
        <View className="mb-6">
          <VoiceAnimation
            size={80}
            color={streamStatus === 'speaking' ? '#2E7D32' : '#A61E1D'}
          />
        </View>
      )}

      {/* Status text */}
      <Text className="text-lg font-semibold text-gray-900 mb-1">
        {gender === 'male' ? 'Male Agent' : 'Female Agent'}
      </Text>

      {/* Voice controls */}
      <VoiceControls
        state={getVoiceControlState()}
        onStop={handleStop}
        onRetry={error ? handleRetry : undefined}
        error={error}
      />
    </View>
  );
};

export default HeyGenSession;

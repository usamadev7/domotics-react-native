import { useState, useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';
import { Audio } from 'expo-av';

export interface MicrophoneState {
  isRecording: boolean;
  hasPermission: boolean;
  permissionError: string | null;
  isInitialized: boolean;
}

export interface UseMicrophoneReturn {
  state: MicrophoneState;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<void>;
  requestPermission: () => Promise<boolean>;
  getRecordingUri: () => string | null;
  setOnRecordingStatusUpdate: (callback: (status: Audio.RecordingStatus) => void) => void;
}

/**
 * Hook for managing microphone access and audio recording
 * Handles permissions, recording state, and audio data capture
 */
export const useMicrophone = (): UseMicrophoneReturn => {
  const [state, setState] = useState<MicrophoneState>({
    isRecording: false,
    hasPermission: false,
    permissionError: null,
    isInitialized: false,
  });

  const recordingRef = useRef<Audio.Recording | null>(null);
  const audioUriRef = useRef<string | null>(null);
  const onStatusUpdateRef = useRef<((status: Audio.RecordingStatus) => void) | undefined>(undefined);

  // Initialize audio mode
  useEffect(() => {
    let isMounted = true;

    const initializeAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });

        if (isMounted) {
          setState(prev => ({ ...prev, isInitialized: true }));
        }
      } catch (error) {
        if (isMounted) {
          const errorMessage =
            error instanceof Error ? error.message : 'Failed to initialize audio system';
          setState(prev => ({
            ...prev,
            permissionError: errorMessage,
            isInitialized: false,
          }));
        }
      }
    };

    // Small delay to ensure component is ready
    const timer = setTimeout(() => {
      initializeAudio();
    }, 100);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      // Cleanup on unmount
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(() => {});
      }
    };
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      const hasPermission = status === 'granted';

      setState(prev => ({
        ...prev,
        hasPermission,
        permissionError: hasPermission ? null : 'Microphone permission denied',
      }));

      return hasPermission;
    } catch (error) {
      console.error('Permission request error:', error);
      setState(prev => ({
        ...prev,
        hasPermission: false,
        permissionError: 'Failed to request microphone permission',
      }));
      return false;
    }
  }, []);

  const startRecording = useCallback(async (): Promise<void> => {
    if (!state.isInitialized) {
      throw new Error('Audio system not initialized');
    }

    if (!state.hasPermission) {
      const granted = await requestPermission();
      if (!granted) {
        throw new Error('Microphone permission required');
      }
    }

    try {
      // Clean up any existing recording and wait for native release
      if (recordingRef.current) {
        await recordingRef.current.stopAndUnloadAsync();
        recordingRef.current = null;
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      // Brief delay to ensure audio session is fully ready
      await new Promise(resolve => setTimeout(resolve, 200));

      // Use preset only - custom options can cause "recorder not prepared" on iOS Simulator
      // Note: iOS Simulator does NOT support audio recording - use a physical device
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
        status => {
          // Recording status updates
          if (status.isDoneRecording) {
            setState(prev => ({ ...prev, isRecording: false }));
          }
          // Call custom status update handler if provided
          if (onStatusUpdateRef.current) {
            onStatusUpdateRef.current(status);
          }
        },
      );

      recordingRef.current = recording;
      setState(prev => ({ ...prev, isRecording: true, permissionError: null }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to start recording';
      const isRecorderError = /recorder|prepare|not prepared/i.test(message);
      const simulatorHint =
        Platform.OS === 'ios' && isRecorderError
          ? ' Recording is not supported on the iOS Simulator—please test on a physical device.'
          : '';
      setState(prev => ({
        ...prev,
        isRecording: false,
        permissionError: `Failed to start recording.${simulatorHint}`,
      }));
      throw new Error(`Failed to start recording.${simulatorHint}`);
    }
  }, [state.hasPermission, state.isInitialized, requestPermission]);

  const stopRecording = useCallback(async (): Promise<void> => {
    if (!recordingRef.current) {
      return;
    }

    try {
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      audioUriRef.current = uri;
      recordingRef.current = null;
      setState(prev => ({ ...prev, isRecording: false }));
    } catch (error) {
      console.error('Failed to stop recording:', error);
      setState(prev => ({
        ...prev,
        isRecording: false,
        permissionError: 'Failed to stop recording',
      }));
      throw error;
    }
  }, []);

  const getRecordingUri = useCallback((): string | null => {
    return audioUriRef.current;
  }, []);

  // Set status update callback
  const setOnRecordingStatusUpdate = useCallback(
    (callback: (status: Audio.RecordingStatus) => void) => {
      onStatusUpdateRef.current = callback;
    },
    [],
  );

  return {
    state,
    startRecording,
    stopRecording,
    requestPermission,
    getRecordingUri,
    setOnRecordingStatusUpdate,
  };
};

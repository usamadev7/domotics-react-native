import { useState, useEffect, useRef, useCallback } from 'react';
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
  onRecordingStatusUpdate?: (status: Audio.RecordingStatus) => void;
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
  const onStatusUpdateRef = useRef<((status: Audio.RecordingStatus) => void) | undefined>();

  // Initialize audio mode
  useEffect(() => {
    let isMounted = true;
    
    const initializeAudio = async () => {
      try {
        console.log('Initializing audio system...');
        
        // Set audio mode with retry logic
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
        
        if (isMounted) {
          console.log('Audio system initialized successfully');
          setState((prev) => ({ ...prev, isInitialized: true }));
        }
      } catch (error) {
        console.error('Failed to initialize audio:', error);
        if (isMounted) {
          const errorMessage = error instanceof Error 
            ? error.message 
            : 'Failed to initialize audio system';
          setState((prev) => ({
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
        recordingRef.current.stopAndUnloadAsync().catch(console.error);
      }
    };
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      const hasPermission = status === 'granted';

      setState((prev) => ({
        ...prev,
        hasPermission,
        permissionError: hasPermission ? null : 'Microphone permission denied',
      }));

      return hasPermission;
    } catch (error) {
      console.error('Permission request error:', error);
      setState((prev) => ({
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
      // Clean up any existing recording
      if (recordingRef.current) {
        await recordingRef.current.stopAndUnloadAsync();
      }

      const { recording } = await Audio.Recording.createAsync(
        {
          ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
          android: {
            extension: '.m4a',
            outputFormat: Audio.AndroidOutputFormat.MPEG_4,
            audioEncoder: Audio.AndroidAudioEncoder.AAC,
            sampleRate: 16000,
            numberOfChannels: 1,
            bitRate: 128000,
          },
          ios: {
            extension: '.m4a',
            outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
            audioQuality: Audio.IOSAudioQuality.HIGH,
            sampleRate: 16000,
            numberOfChannels: 1,
            bitRate: 128000,
            linearPCMBitDepth: 16,
            linearPCMIsBigEndian: false,
            linearPCMIsFloat: false,
          },
        },
        (status) => {
          // Recording status updates
          if (status.isDoneRecording) {
            setState((prev) => ({ ...prev, isRecording: false }));
          }
          // Call custom status update handler if provided
          if (onStatusUpdateRef.current) {
            onStatusUpdateRef.current(status);
          }
        }
      );

      recordingRef.current = recording;
      setState((prev) => ({ ...prev, isRecording: true, permissionError: null }));
    } catch (error) {
      console.error('Failed to start recording:', error);
      setState((prev) => ({
        ...prev,
        isRecording: false,
        permissionError: 'Failed to start recording',
      }));
      throw error;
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
      setState((prev) => ({ ...prev, isRecording: false }));
    } catch (error) {
      console.error('Failed to stop recording:', error);
      setState((prev) => ({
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
    []
  );

  return {
    state,
    startRecording,
    stopRecording,
    requestPermission,
    getRecordingUri,
    onRecordingStatusUpdate: setOnRecordingStatusUpdate,
  };
};

/**
 * Captures microphone PCM at 16kHz mono and sends raw S16 bytes to HeyGen.
 * The websocket layer protobuf-encodes these bytes into pipecat.Frame.
 */
import { useEffect, useRef } from 'react';
import { AudioRecorder, AudioManager } from 'react-native-audio-api';

const HEYGEN_SAMPLE_RATE = 16000;
const BUFFER_LENGTH = 512;

function float32ToS16PcmBuffer(float32Array: Float32Array): ArrayBuffer {
  const len = float32Array.length;
  const int16 = new Int16Array(len);
  for (let i = 0; i < len; i++) {
    const s = Math.max(-32768, Math.min(32767, Math.floor(float32Array[i] * 32768)));
    int16[i] = s;
  }
  return int16.buffer;
}

export interface UseHeyGenVoiceCaptureOptions {
  sendAudioChunk: (data: ArrayBuffer | string) => Promise<void>;
  enabled: boolean;
  muted?: boolean;
  onDebug?: (message: string) => void;
  /** Callback with 0–1 level so the UI can show a volume bar when using WebSocket voice (LiveKit mic may be unused). */
  onLevel?: (level: number) => void;
}

function rmsLevel(float32: Float32Array): number {
  if (float32.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < float32.length; i++) sum += float32[i] * float32[i];
  return Math.min(1, Math.sqrt(sum / float32.length) * 4);
}

export function useHeyGenVoiceCapture({
  sendAudioChunk,
  enabled,
  muted = false,
  onDebug,
  onLevel,
}: UseHeyGenVoiceCaptureOptions): void {
  const recorderRef = useRef<AudioRecorder | null>(null);
  const sendRef = useRef(sendAudioChunk);
  const debugRef = useRef(onDebug);
  const onLevelRef = useRef(onLevel);
  const mutedRef = useRef(muted);
  sendRef.current = sendAudioChunk;
  debugRef.current = onDebug;
  onLevelRef.current = onLevel;
  mutedRef.current = muted;

  useEffect(() => {
    if (!enabled) return;

    const debug = (msg: string) => debugRef.current?.(msg);

    let recorder: AudioRecorder;
    try {
      recorder = new AudioRecorder();
      recorderRef.current = recorder;
    } catch (e) {
      debug(`[voice-capture] AudioRecorder init failed: ${e}`);
      return;
    }

    let isActive = true;

    const startCapture = async () => {
      try {
        const permission = await AudioManager.requestRecordingPermissions();
        if (permission !== 'Granted') {
          debug('[voice-capture] Microphone permission not granted');
          return;
        }
        AudioManager.setAudioSessionOptions({
          iosCategory: 'playAndRecord',
          iosMode: 'default',
          iosOptions: ['defaultToSpeaker', 'allowBluetoothA2DP'],
        });
        const activated = await AudioManager.setAudioSessionActivity(true);
        if (!activated) {
          debug('[voice-capture] Could not activate audio session');
          return;
        }

        recorder.onAudioReady(
          {
            sampleRate: HEYGEN_SAMPLE_RATE,
            bufferLength: BUFFER_LENGTH,
            channelCount: 1,
          },
          ({ buffer, numFrames }) => {
            if (!isActive || numFrames === 0) return;
            try {
              if (mutedRef.current) {
                onLevelRef.current?.(0);
                return;
              }
              const channel = buffer.getChannelData(0);
              const floats = channel.length >= numFrames ? channel.subarray(0, numFrames) : channel;
              const float32 = new Float32Array(floats);
              onLevelRef.current?.(rmsLevel(float32));
              const pcmBuffer = float32ToS16PcmBuffer(float32);
              sendRef.current(pcmBuffer).catch(() => {});
            } catch (e) {
              // ignore per-chunk errors
            }
          },
        );

        const result = recorder.start();
        if (result.status === 'error') {
          debug(`[voice-capture] start failed: ${result.message}`);
          return;
        }
        debug('[voice-capture] Sending voice chunks via WebSocket (S16 PCM @16kHz)');
      } catch (e) {
        debug(`[voice-capture] Error: ${e instanceof Error ? e.message : String(e)}`);
      }
    };

    startCapture();

    return () => {
      isActive = false;
      onLevelRef.current?.(0);
      try {
        recorder.clearOnAudioReady?.();
        recorder.stop?.();
      } catch (_) {}
      AudioManager.setAudioSessionActivity(false).catch(() => {});
      recorderRef.current = null;
    };
  }, [enabled]);
}

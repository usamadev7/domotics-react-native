/**
 * Captures microphone PCM at 24kHz mono and sends to HeyGen via sendAudioChunk (WebSocket).
 * HeyGen expects PCM 16-bit 24kHz base64 for streaming.chat voice input.
 */
import { useEffect, useRef } from 'react';
import { AudioRecorder, AudioManager } from 'react-native-audio-api';

const HEYGEN_SAMPLE_RATE = 24000;
const BUFFER_DURATION_SEC = 0.1;
const BUFFER_LENGTH = Math.floor(HEYGEN_SAMPLE_RATE * BUFFER_DURATION_SEC);

function float32ToInt16PcmBase64(float32Array: Float32Array): string {
  const len = float32Array.length;
  const int16 = new Int16Array(len);
  for (let i = 0; i < len; i++) {
    const s = Math.max(-32768, Math.min(32767, Math.floor(float32Array[i] * 32768)));
    int16[i] = s;
  }
  const uint8 = new Uint8Array(int16.buffer);
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < uint8.length; i += 3) {
    const a = uint8[i] ?? 0;
    const b = uint8[i + 1] ?? 0;
    const c = uint8[i + 2] ?? 0;
    out += chars[a >> 2];
    out += chars[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < uint8.length ? chars[((b & 15) << 2) | (c >> 6)] : '=';
    out += i + 2 < uint8.length ? chars[c & 63] : '=';
  }
  return out;
}

export interface UseHeyGenVoiceCaptureOptions {
  sendAudioChunk: (data: ArrayBuffer | string) => Promise<void>;
  enabled: boolean;
  onDebug?: (message: string) => void;
}

export function useHeyGenVoiceCapture({
  sendAudioChunk,
  enabled,
  onDebug,
}: UseHeyGenVoiceCaptureOptions): void {
  const recorderRef = useRef<AudioRecorder | null>(null);
  const sendRef = useRef(sendAudioChunk);
  const debugRef = useRef(onDebug);
  sendRef.current = sendAudioChunk;
  debugRef.current = onDebug;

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
              const channel = buffer.getChannelData(0);
              const floats = channel.length >= numFrames ? channel.subarray(0, numFrames) : channel;
              const base64 = float32ToInt16PcmBase64(new Float32Array(floats));
              sendRef.current(base64).catch(() => {});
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
        debug('[voice-capture] Sending your voice to the avatar via WebSocket (PCM 24kHz)');
      } catch (e) {
        debug(`[voice-capture] Error: ${e instanceof Error ? e.message : String(e)}`);
      }
    };

    startCapture();

    return () => {
      isActive = false;
      try {
        recorder.clearOnAudioReady?.();
        recorder.stop?.();
      } catch (_) {}
      AudioManager.setAudioSessionActivity(false).catch(() => {});
      recorderRef.current = null;
    };
  }, [enabled]);
}

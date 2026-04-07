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
  type SmartHomeIntent,
} from '../../services/openaiSmartHome';
import VoiceControls from './VoiceControls';
import VoiceAnimation from './VoiceAnimation';
import DebugLogPanel from './DebugLogPanel';

interface HeyGenSessionProps {
  gender: AgentGender;
  onClose: () => void;
  welcomeOnConnect?: boolean;
  welcomeMessage?: string;
}

const normalizeText = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const detectPowerIntent = (value: string): boolean | null => {
  const text = normalizeText(value);
  const onPhrases = ['turn on', 'switch on', 'power on', 'open', 'start', 'activate'];
  const offPhrases = ['turn off', 'switch off', 'power off', 'close', 'stop', 'deactivate'];
  if (onPhrases.some((p) => text.includes(p))) return true;
  if (offPhrases.some((p) => text.includes(p))) return false;
  return null;
};

const findTargetDevice = (devices: Device[], transcript: string): Device | null => {
  const text = normalizeText(transcript);
  let best: { score: number; device: Device } | null = null;

  for (const d of devices) {
    const name = normalizeText(d.name);
    if (!name) continue;
    let score = 0;
    // Full name match (e.g. "df light", "main light", "my light")
    if (text.includes(name)) score += 10;
    // Each word in device name that appears in transcript
    for (const token of name.split(/\s+/)) {
      if (token.length < 2) continue;
      if (text.includes(token)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { score, device: d };
    }
  }
  return best?.device ?? null;
};

const findTargetGateway = (gateways: Gateway[], transcript: string): Gateway | null => {
  const text = normalizeText(transcript);
  let best: { score: number; gateway: Gateway } | null = null;
  for (const g of gateways) {
    const name = normalizeText(g.name);
    if (!name) continue;
    let score = 0;
    if (text.includes(name)) score += 10;
    for (const token of name.split(' ')) {
      if (token.length < 2) continue;
      if (text.includes(token)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { score, gateway: g };
    }
  }
  return best?.gateway ?? null;
};

const findTargetArea = (areas: Area[], transcript: string): Area | null => {
  const text = normalizeText(transcript);
  let best: { score: number; area: Area } | null = null;
  for (const a of areas) {
    const name = normalizeText(a.name);
    if (!name) continue;
    let score = 0;
    if (text.includes(name)) score += 10;
    for (const token of name.split(' ')) {
      if (token.length < 2) continue;
      if (text.includes(token)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { score, area: a };
    }
  }
  return best?.area ?? null;
};

const isHomeInfoQuery = (value: string): boolean => {
  const text = normalizeText(value);
  const cues = [
    'gateway',
    'area',
    'device',
    'which',
    'what',
    'how many',
    'list',
    'show',
    'status',
    'in this gateway',
  ];
  return cues.some((c) => text.includes(c));
};

const isSceneListQuery = (value: string): boolean => {
  const text = normalizeText(value);
  return (
    /scenes?|modes?/.test(text) &&
    (/\b(which|what|list|show|do i have|are there)\b/.test(text) || text.includes('what scenes'))
  );
};

const isSceneRunQuery = (value: string): boolean => {
  const text = normalizeText(value);
  const runCues = [
    'run scene', 'activate scene', 'start scene', 'run mode', 'activate mode',
    'run the', 'activate the', 'turn on scene',
    'can you run', 'please run', 'hey ai run', 'run the', 'execute scene',
  ];
  return runCues.some((c) => text.includes(c)) ||
    (text.includes('scene') && (text.includes('run') || text.includes('activate') || text.includes('start') || text.includes('execute')));
};

const findTargetScene = (scenes: Scene[], transcript: string): Scene | null => {
  const text = normalizeText(transcript);
  let best: { score: number; scene: Scene } | null = null;
  for (const s of scenes) {
    const name = normalizeText(s.name);
    if (!name) continue;
    let score = 0;
    if (text.includes(name)) score += 10;
    for (const token of name.split(' ')) {
      if (token.length < 2) continue;
      if (text.includes(token)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { score, scene: s };
    }
  }
  return best?.scene ?? null;
};

const findDeviceByNameAndRoom = (
  devices: Device[],
  areas: Area[],
  deviceName: string,
  roomName?: string
): Device | null => {
  const wantName = normalizeText(deviceName);
  const wantRoom = roomName ? normalizeText(roomName) : null;
  let candidates = devices.filter((d) => {
    const n = normalizeText(d.name);
    return n === wantName || n.includes(wantName) || wantName.includes(n);
  });
  if (wantRoom && candidates.length > 1) {
    const areaId = areas.find((a) => normalizeText(a.name) === wantRoom || normalizeText(a.name).includes(wantRoom))?.id;
    if (areaId) candidates = candidates.filter((d) => d.areaId === areaId);
  }
  return candidates[0] ?? null;
};

const findAreaByName = (areas: Area[], roomName: string): Area | null =>
  areas.find((a) => normalizeText(a.name) === normalizeText(roomName) || normalizeText(a.name).includes(normalizeText(roomName))) ?? null;

const findSceneByName = (scenes: Scene[], sceneName: string): Scene | null =>
  scenes.find((s) => normalizeText(s.name) === normalizeText(sceneName) || normalizeText(s.name).includes(normalizeText(sceneName))) ?? null;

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
  isHoldingToTalk = false,
  onHoldToTalkStart,
  onHoldToTalkEnd,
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
  isHoldingToTalk?: boolean;
  onHoldToTalkStart?: () => void;
  onHoldToTalkEnd?: () => void;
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
  const [micEnabled, setMicEnabled] = useState<boolean | null>(null);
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
      ? 'Avatar is speaking…'
      : isListening
        ? 'Speak now — avatar can hear you'
        : 'Connecting…';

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
          <Text style={styles.volumeLabel}>Your voice</Text>
          <View style={styles.volumeTrack}>
            <View
              style={[
                styles.volumeFill,
                { width: `${Math.round(displayLevel * 100)}%` },
              ]}
            />
          </View>
        </View>
        <View style={styles.pushToTalkSection}>
          <Text style={styles.pushToTalkHint}>
            {isHoldingToTalk ? 'Listening... release to mute' : 'Mic muted - hold to talk'}
          </Text>
          <TouchableOpacity
            onPressIn={onHoldToTalkStart}
            onPressOut={onHoldToTalkEnd}
            onPress={undefined}
            activeOpacity={0.85}
            style={[styles.pushToTalkButton, isHoldingToTalk && styles.pushToTalkButtonActive]}
          >
            <Text style={styles.pushToTalkButtonText}>
              {isHoldingToTalk ? 'Talking...' : 'Hold to Talk'}
            </Text>
          </TouchableOpacity>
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

  const handleTranscript = useCallback(
    async (event: TranscriptEvent) => {
      if (event.source === 'avatar') return;
      const normalizedText = normalizeText(event.text);

      // --- Optional OpenAI path: when key is set, send transcript + context to OpenAI, execute intent, avatar speaks reply ---
      if (isOpenAIConfigured()) {
        const gw = selectedGatewayRef.current;
        const allAreas = areasRef.current;
        const allDevices = devicesRef.current;
        const allScenes = gw ? getScenesByGatewayId(gw.id) : [];
        const areaById = new Map(allAreas.map((a) => [a.id, a]));

        const context: SmartHomeContext = {
          gatewayName: gw?.name ?? 'Unknown',
          areas: allAreas.map((a) => ({ id: a.id, name: a.name })),
          devices: allDevices.map((d) => ({
            id: d.id,
            name: d.name,
            areaId: d.areaId,
            areaName: areaById.get(d.areaId)?.name ?? '',
            deviceTypeId: d.deviceTypeId ?? 'light',
          })),
          scenes: allScenes.map((s) => ({ id: s.id, name: s.name })),
        };

        const intent = await getSmartHomeIntent(event.text, context);
        if (intent) {
          try {
            let replyToSpeak = intent.reply;

            if (intent.intent === 'device_power') {
              const device = findDeviceByNameAndRoom(allDevices, allAreas, intent.deviceName, intent.room);
              if (!device) {
                const roomList = allAreas.map((a) => a.name).join(', ');
                const lightList = allDevices.filter((d) => d.deviceTypeId === 'light').map((d) => d.name).slice(0, 6).join(', ');
                if (intent.room && !allAreas.some((a) => normalizeText(a.name) === normalizeText(intent.room!))) {
                  replyToSpeak = `You don't have a room called "${intent.room}". Your rooms are: ${roomList}.`;
                } else {
                  replyToSpeak = lightList
                    ? `I couldn't find a light called "${intent.deviceName}". Your lights include: ${lightList}.`
                    : `I couldn't find a light called "${intent.deviceName}". Your rooms are: ${roomList}.`;
                }
              } else {
                if (device.deviceId && gw) {
                  const creds = await getStoredHuaweiCredentials();
                  if (creds?.userName) {
                    await controlHuaweiBulb({ hostId: gw.gatewayId, eleId: device.deviceId, userName: creds.userName, turnOn: intent.on });
                    await savePowerState(device.deviceId, intent.on);
                  }
                }
                await setDevicePower(device.id, intent.on);
                replyToSpeak = `Done. Turned ${intent.on ? 'on' : 'off'} ${device.name}.`;
              }
            } else if (intent.intent === 'room_lights') {
              const area = findAreaByName(allAreas, intent.room);
              if (!area) {
                replyToSpeak = `You don't have a room called "${intent.room}" in this gateway. Your rooms are: ${allAreas.map((a) => a.name).join(', ')}.`;
              } else {
                const bulbs = allDevices.filter((d) => d.areaId === area.id && (d.deviceTypeId === 'light'));
                if (bulbs.length === 0) {
                  replyToSpeak = `There are no lights in ${area.name}.`;
                } else {
                  const creds = gw ? await getStoredHuaweiCredentials() : null;
                  for (const d of bulbs) {
                    if (d.deviceId && creds?.userName && gw) {
                      await controlHuaweiBulb({ hostId: gw.gatewayId, eleId: d.deviceId, userName: creds.userName, turnOn: intent.on });
                      await savePowerState(d.deviceId, intent.on);
                    }
                    await setDevicePower(d.id, intent.on);
                  }
                  const names = bulbs.map((b) => b.name).join(bulbs.length === 2 ? ' and ' : ', ');
                  replyToSpeak = `Done. Turned ${intent.on ? 'on' : 'off'} ${bulbs.length} light${bulbs.length === 1 ? '' : 's'} in ${area.name}: ${names}.`;
                }
              }
            } else if (intent.intent === 'run_scene') {
              const scene = findSceneByName(allScenes, intent.sceneName);
              if (!scene) {
                replyToSpeak = allScenes.length === 0
                  ? 'You have no scenes yet. Create one in the Mode tab.'
                  : `I couldn't find a scene called "${intent.sceneName}". Your scenes are: ${allScenes.map((s) => s.name).join(', ')}.`;
              } else if (gw) {
                await runSceneWithHuaweiSync({
                  scene,
                  devices: allDevices,
                  setDevicePower,
                  selectedGateway: gw,
                  getCredentials: getStoredHuaweiCredentials,
                });
                replyToSpeak = `Done. I ran the scene "${scene.name}".`;
              }
            }
            // list_scenes, list_devices, list_areas, chat: keep OpenAI's reply
            addDebugLine(`[OpenAI] ${intent.intent} -> ${replyToSpeak.slice(0, 50)}...`);
            await interruptRef.current();
            await speakRef.current(replyToSpeak);
            return;
          } catch (e) {
            addDebugLine(`[OpenAI] execute failed: ${e}`);
            await interruptRef.current();
            await speakRef.current('Something went wrong. Please try again.');
            return;
          }
        }
      }

      // --- Scene list: "which scenes", "what scenes do I have", "list scenes" ---
      if (isSceneListQuery(event.text)) {
        const gw = selectedGatewayRef.current;
        const sceneList = gw ? getScenesByGatewayId(gw.id) : [];
        if (sceneList.length === 0) {
          await interruptRef.current();
          await speakRef.current(
            gw
              ? `You have no scenes for ${gw.name} yet. Create one in the Mode tab.`
              : 'Select a gateway first to see its scenes.'
          );
          return;
        }
        await interruptRef.current();
        await speakRef.current(
          `You have ${sceneList.length} scene${sceneList.length === 1 ? '' : 's'}: ${sceneList.map((s) => s.name).join(', ')}.`
        );
        return;
      }

      // --- Scene run: "run scene X", "activate Good Morning" ---
      if (isSceneRunQuery(event.text)) {
        const gw = selectedGatewayRef.current;
        const allScenes = gw ? getScenesByGatewayId(gw.id) : [];
        const target = findTargetScene(allScenes, event.text);
        if (!target) {
          await interruptRef.current();
          await speakRef.current(
            allScenes.length === 0
              ? 'You have no scenes yet. Create one in the Mode tab.'
              : `I couldn't find that scene. Your scenes are: ${allScenes.map((s) => s.name).join(', ')}.`
          );
          return;
        }
        try {
          await runSceneWithHuaweiSync({
            scene: target,
            devices: devicesRef.current,
            setDevicePower,
            selectedGateway: gw,
            getCredentials: getStoredHuaweiCredentials,
          });
          addDebugLine(`[agent-action] ran scene: ${target.name}`);
          await interruptRef.current();
          await speakRef.current(`Done. I ran the scene "${target.name}".`);
        } catch (e) {
          addDebugLine(`[agent-action] run scene failed: ${e}`);
          await interruptRef.current();
          await speakRef.current('Failed to run that scene. Please try again.');
        }
        return;
      }

      const intent = detectPowerIntent(event.text);
      if (intent === null) {
        if (!isHomeInfoQuery(event.text)) return;

        const allGateways = gatewaysRef.current;
        const allAreas = areasRef.current;
        const allDevices = devicesRef.current;

        const requestedGateway = findTargetGateway(allGateways, event.text) ?? selectedGatewayRef.current;
        const requestedArea = findTargetArea(allAreas, event.text);
        const normalizedText = normalizeText(event.text);
        const asksHowMany = normalizedText.includes('how many');
        const asksGateway = /\bgateways?\b/.test(normalizedText);
        const asksArea = /\bareas?\b/.test(normalizedText);
        const asksDevice = /\bdevices?\b/.test(normalizedText);

        // Broad hierarchy question: gateway -> areas -> devices
        const wantsHierarchy =
          normalizedText.includes('gateway') &&
          normalizedText.includes('area') &&
          normalizedText.includes('device');
        if (wantsHierarchy) {
          if (!requestedGateway) {
            await interruptRef.current();
            await speakRef.current('No gateway is selected yet. Please add or select a gateway first.');
            return;
          }
          const gatewayAreas = allAreas.filter((a) => a.gatewayId === requestedGateway.id);
          if (gatewayAreas.length === 0) {
            await interruptRef.current();
            await speakRef.current(`${requestedGateway.name} has no areas yet.`);
            return;
          }
          const parts: string[] = [];
          for (const area of gatewayAreas) {
            const areaDevices = allDevices.filter((d) => d.areaId === area.id);
            const deviceText = areaDevices.length
              ? areaDevices.map((d) => `${d.name} (${d.isOn ? 'on' : 'off'})`).join(', ')
              : 'no devices';
            parts.push(`${area.name}: ${deviceText}`);
          }
          await interruptRef.current();
          await speakRef.current(`In gateway ${requestedGateway.name}, ${parts.join('. ')}`);
          return;
        }

        if (asksHowMany && asksGateway) {
          await interruptRef.current();
          await speakRef.current(`You have ${allGateways.length} gateways.`);
          return;
        }

        if (asksHowMany && asksArea) {
          if (!requestedGateway) {
            await interruptRef.current();
            await speakRef.current(`You have ${allAreas.length} areas across all gateways.`);
            return;
          }
          const gatewayAreas = allAreas.filter((a) => a.gatewayId === requestedGateway.id);
          await interruptRef.current();
          await speakRef.current(`${requestedGateway.name} has ${gatewayAreas.length} areas.`);
          return;
        }

        if (asksHowMany && asksDevice) {
          if (requestedArea) {
            const areaDevices = allDevices.filter((d) => d.areaId === requestedArea.id);
            await interruptRef.current();
            await speakRef.current(`${requestedArea.name} has ${areaDevices.length} devices.`);
            return;
          }
          if (requestedGateway) {
            const gatewayAreaIds = allAreas
              .filter((a) => a.gatewayId === requestedGateway.id)
              .map((a) => a.id);
            const count = allDevices.filter((d) => gatewayAreaIds.includes(d.areaId)).length;
            await interruptRef.current();
            await speakRef.current(`${requestedGateway.name} has ${count} devices.`);
            return;
          }
          await interruptRef.current();
          await speakRef.current(`You have ${allDevices.length} devices in total.`);
          return;
        }

        if (normalizedText.includes('list gateway') || normalizedText.includes('which gateway')) {
          if (allGateways.length === 0) {
            await interruptRef.current();
            await speakRef.current('You have no gateways yet.');
            return;
          }
          await interruptRef.current();
          await speakRef.current(`Your gateways are: ${allGateways.map((g) => g.name).join(', ')}`);
          return;
        }

        if (normalizedText.includes('area')) {
          const gw = requestedGateway;
          if (!gw) {
            await interruptRef.current();
            await speakRef.current('Please tell me which gateway you want, or select one first.');
            return;
          }
          const gatewayAreas = allAreas.filter((a) => a.gatewayId === gw.id);
          if (gatewayAreas.length === 0) {
            await interruptRef.current();
            await speakRef.current(`${gw.name} has no areas yet.`);
            return;
          }
          await interruptRef.current();
          await speakRef.current(`Areas in ${gw.name} are: ${gatewayAreas.map((a) => a.name).join(', ')}`);
          return;
        }

        if (normalizedText.includes('device')) {
          if (requestedArea) {
            const areaDevices = allDevices.filter((d) => d.areaId === requestedArea.id);
            if (areaDevices.length === 0) {
              await interruptRef.current();
              await speakRef.current(`${requestedArea.name} has no devices yet.`);
              return;
            }
            await interruptRef.current();
            await speakRef.current(
              `Devices in ${requestedArea.name} are: ${areaDevices
                .map((d) => `${d.name} (${d.isOn ? 'on' : 'off'})`)
                .join(', ')}`,
            );
            return;
          }

          const gw = requestedGateway;
          if (!gw) {
            await interruptRef.current();
            await speakRef.current('Please tell me which area or gateway you mean.');
            return;
          }
          const gatewayAreas = allAreas.filter((a) => a.gatewayId === gw.id);
          const byArea = gatewayAreas
            .map((a) => {
              const areaDevices = allDevices.filter((d) => d.areaId === a.id);
              return `${a.name}: ${areaDevices.length ? areaDevices.map((d) => d.name).join(', ') : 'no devices'}`;
            })
            .join('. ');
          await interruptRef.current();
          await speakRef.current(`Devices in gateway ${gw.name}. ${byArea}`);
          return;
        }

        await interruptRef.current();
        await speakRef.current(
          'I can check gateways, areas, and devices from your app. For example: how many gateways do I have, which areas are in this gateway, or which devices are in living room.',
        );
        return;
      }

      const now = Date.now();
      if (lastHandledRef.current.text === normalizedText && now - lastHandledRef.current.ts < 2500) {
        return;
      }
      lastHandledRef.current = { text: normalizedText, ts: now };

      const targetAreaMentioned = findTargetArea(areasRef.current, event.text);

      // --- Single device (optionally in a room): "turn on DF light in kitchen", "turn off main light" ---
      // If user says "in [room]", look for the device only in that room so "DF light in kitchen" picks the right one.
      const candidateDevicesForDevice = targetAreaMentioned
        ? devicesRef.current.filter((d) => d.areaId === targetAreaMentioned.id)
        : devicesRef.current;
      let target = findTargetDevice(candidateDevicesForDevice, event.text);

      if (target) {
        const gw = selectedGatewayRef.current;
        if (target.deviceId && gw) {
          const creds = await getStoredHuaweiCredentials();
          if (creds?.userName) {
            try {
              await controlHuaweiBulb({
                hostId: gw.gatewayId,
                eleId: target.deviceId,
                userName: creds.userName,
                turnOn: intent,
              });
              await savePowerState(target.deviceId, intent);
            } catch (e) {
              console.warn('[agent] Huawei control failed for', target.name, e);
            }
          }
        }
        await setDevicePower(target.id, intent);
        addDebugLine(`[agent-action] ${intent ? 'ON' : 'OFF'} -> ${target.name}`);
        await interruptRef.current();
        await speakRef.current(`Okay, turning ${intent ? 'on' : 'off'} ${target.name}.`);
        return;
      }

      // --- Room-level lights: "turn on kitchen lights", "turn off the lights in living room" ---
      const wantsRoomLights =
        (normalizedText.includes('light') || normalizedText.includes('lights')) && !!targetAreaMentioned;
      if (intent !== null && wantsRoomLights && targetAreaMentioned) {
        const areaBulbs = devicesRef.current.filter(
          (d) => d.areaId === targetAreaMentioned.id && d.deviceTypeId === 'light'
        );
        if (areaBulbs.length === 0) {
          await interruptRef.current();
          await speakRef.current(`There are no lights in ${targetAreaMentioned.name}.`);
          return;
        }
        const gw = selectedGatewayRef.current;
        const creds = gw ? await getStoredHuaweiCredentials() : null;
        for (const d of areaBulbs) {
          if (d.deviceId && creds?.userName) {
            try {
              await controlHuaweiBulb({
                hostId: gw!.gatewayId,
                eleId: d.deviceId,
                userName: creds.userName,
                turnOn: intent,
              });
              await savePowerState(d.deviceId, intent);
            } catch (e) {
              console.warn('[agent] Huawei control failed for', d.name, e);
            }
          }
          await setDevicePower(d.id, intent);
        }
        addDebugLine(`[agent-action] ${intent ? 'ON' : 'OFF'} -> ${areaBulbs.length} lights in ${targetAreaMentioned.name}`);
        await interruptRef.current();
        const bulbNames = areaBulbs.map((b) => b.name).join(areaBulbs.length === 2 ? ' and ' : ', ');
        await speakRef.current(
          `Done. Turned ${intent ? 'on' : 'off'} ${areaBulbs.length} light${areaBulbs.length === 1 ? '' : 's'} in ${targetAreaMentioned.name}: ${bulbNames}.`
        );
        return;
      }

      // --- Fallback: single device by name (no room), e.g. "turn off main light" when only one "main light" ---
      target = findTargetDevice(devicesRef.current, event.text);
      if (!target) {
        addDebugLine(`[agent-action] no target device found for: "${event.text}"`);
        await interruptRef.current();
        await speakRef.current('I heard your command, but I could not find that device.');
        return;
      }

      const gw = selectedGatewayRef.current;
      if (target.deviceId && gw) {
        const creds = await getStoredHuaweiCredentials();
        if (creds?.userName) {
          try {
            await controlHuaweiBulb({
              hostId: gw.gatewayId,
              eleId: target.deviceId,
              userName: creds.userName,
              turnOn: intent,
            });
            await savePowerState(target.deviceId, intent);
          } catch (e) {
            console.warn('[agent] Huawei control failed for', target.name, e);
          }
        }
      }
      await setDevicePower(target.id, intent);
      addDebugLine(`[agent-action] ${intent ? 'ON' : 'OFF'} -> ${target.name}`);
      await interruptRef.current();
      await speakRef.current(`Okay, turning ${intent ? 'on' : 'off'} ${target.name}.`);
    },
    [setDevicePower, addDebugLine, getScenesByGatewayId],
  );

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
    muted: !isHoldingToTalk,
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
      const msg = err instanceof Error ? err.message : 'Failed to initialize';
      setError(msg);
      addDebugLine(`[ui] init error: ${msg}`);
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
        <Text className="text-lg text-gray-900 mt-4 font-medium">Connecting to agent...</Text>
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
            isHoldingToTalk={isHoldingToTalk}
            onHoldToTalkStart={() => setIsHoldingToTalk(true)}
            onHoldToTalkEnd={() => setIsHoldingToTalk(false)}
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
  pushToTalkSection: {
    marginTop: 14,
    alignItems: 'center',
  },
  pushToTalkHint: {
    fontSize: 12,
    color: '#6B6B6B',
    marginBottom: 8,
  },
  pushToTalkButton: {
    backgroundColor: '#111827',
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  pushToTalkButtonActive: {
    backgroundColor: '#A61E1D',
  },
  pushToTalkButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

export default HeyGenSession;

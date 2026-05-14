/**
 * Shared smart-home voice transcript handler for HeyGen and LiveAvatar sessions.
 * Used by HeyGenSession and LiveAvatarSession so both get the same device/scene/OpenAI logic.
 */
import { useCallback, useRef } from 'react';
import type { MutableRefObject } from 'react';
import type { TranscriptEvent } from './useHeyGenStream';
import type { Device } from '../contexts/DeviceContext';
import type { Area } from '../contexts/AreaContext';
import type { Gateway } from '../contexts/GatewayContext';
import type { Scene } from '../contexts/SceneContext';
import type { SmartHomeContext } from '../services/openaiSmartHome';
import {
  normalizeVoiceText,
  detectPowerIntent,
  isHomeInfoQuery,
  isSceneListQuery,
  isSceneRunQuery,
  av,
  joinNamesIt,
  deviceStateLabel,
} from '../locale/agentVoice';

const findTargetDevice = (devices: Device[], transcript: string): Device | null => {
  const text = normalizeVoiceText(transcript);
  let best: { score: number; device: Device } | null = null;
  for (const d of devices) {
    const name = normalizeVoiceText(d.name);
    if (!name) continue;
    let score = 0;
    if (text.includes(name)) score += 10;
    for (const token of name.split(/\s+/)) {
      if (token.length < 2) continue;
      if (text.includes(token)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { score, device: d };
  }
  return best?.device ?? null;
};

const findTargetGateway = (gateways: Gateway[], transcript: string): Gateway | null => {
  const text = normalizeVoiceText(transcript);
  let best: { score: number; gateway: Gateway } | null = null;
  for (const g of gateways) {
    const name = normalizeVoiceText(g.name);
    if (!name) continue;
    let score = 0;
    if (text.includes(name)) score += 10;
    for (const token of name.split(' ')) {
      if (token.length < 2) continue;
      if (text.includes(token)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { score, gateway: g };
  }
  return best?.gateway ?? null;
};

const findTargetArea = (areas: Area[], transcript: string): Area | null => {
  const text = normalizeVoiceText(transcript);
  let best: { score: number; area: Area } | null = null;
  for (const a of areas) {
    const name = normalizeVoiceText(a.name);
    if (!name) continue;
    let score = 0;
    if (text.includes(name)) score += 10;
    for (const token of name.split(' ')) {
      if (token.length < 2) continue;
      if (text.includes(token)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { score, area: a };
  }
  return best?.area ?? null;
};

const findTargetScene = (scenes: Scene[], transcript: string): Scene | null => {
  const text = normalizeVoiceText(transcript);
  let best: { score: number; scene: Scene } | null = null;
  for (const s of scenes) {
    const name = normalizeVoiceText(s.name);
    if (!name) continue;
    let score = 0;
    if (text.includes(name)) score += 10;
    for (const token of name.split(' ')) {
      if (token.length < 2) continue;
      if (text.includes(token)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { score, scene: s };
  }
  return best?.scene ?? null;
};

const findDeviceByNameAndRoom = (
  devices: Device[],
  areas: Area[],
  deviceName: string,
  roomName?: string,
): Device | null => {
  const wantName = normalizeVoiceText(deviceName);
  const wantRoom = roomName ? normalizeVoiceText(roomName) : null;
  let candidates = devices.filter((d) => {
    const n = normalizeVoiceText(d.name);
    return n === wantName || n.includes(wantName) || wantName.includes(n);
  });
  if (wantRoom && candidates.length > 1) {
    const areaId = areas.find((a) => normalizeVoiceText(a.name) === wantRoom || normalizeVoiceText(a.name).includes(wantRoom))?.id;
    if (areaId) candidates = candidates.filter((d) => d.areaId === areaId);
  }
  return candidates[0] ?? null;
};

const findAreaByName = (areas: Area[], roomName: string): Area | null =>
  areas.find((a) => normalizeVoiceText(a.name) === normalizeVoiceText(roomName) || normalizeVoiceText(a.name).includes(normalizeVoiceText(roomName))) ?? null;

const findSceneByName = (scenes: Scene[], sceneName: string): Scene | null =>
  scenes.find((s) => normalizeVoiceText(s.name) === normalizeVoiceText(sceneName) || normalizeVoiceText(s.name).includes(normalizeVoiceText(sceneName))) ?? null;

export interface AvatarSmartHomeDeps {
  speakRef: MutableRefObject<(text: string) => Promise<void>>;
  interruptRef: MutableRefObject<() => Promise<void>>;
  devicesRef: MutableRefObject<Device[]>;
  areasRef: MutableRefObject<Area[]>;
  gatewaysRef: MutableRefObject<Gateway[]>;
  selectedGatewayRef: MutableRefObject<Gateway | null>;
  scenesRef: MutableRefObject<Scene[]>;
  lastHandledRef: MutableRefObject<{ text: string; ts: number }>;
  setDevicePower: (deviceId: string, on: boolean) => void | Promise<void>;
  addDebugLine: (line: string) => void;
  getScenesByGatewayId: (gatewayId: string) => Scene[];
  getStoredHuaweiCredentials: () => Promise<{ userName?: string } | null>;
  controlHuaweiBulb: (opts: { hostId: string; eleId: string; userName: string; turnOn: boolean }) => Promise<void>;
  savePowerState: (eleId: string, on: boolean) => Promise<void>;
  runSceneWithHuaweiSync: (opts: {
    scene: Scene;
    devices: Device[];
    setDevicePower: (id: string, isOn: boolean) => Promise<void>;
    selectedGateway: Gateway;
    getCredentials: () => Promise<{ userName: string } | null>;
  }) => Promise<void>;
  isOpenAIConfigured: () => boolean;
  getSmartHomeIntent: (text: string, context: SmartHomeContext) => Promise<{ intent: string; reply: string; deviceName?: string; room?: string; sceneName?: string; on?: boolean } | null>;
}

const DEDUPE_MS = 5000;

export function useAvatarSmartHomeTranscript(deps: AvatarSmartHomeDeps): (event: TranscriptEvent) => Promise<void> {
  const {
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
  } = deps;

  const isHandlingRef = useRef(false);

  return useCallback(
    async (event: TranscriptEvent) => {
      if (event.source === 'avatar') return;
      if (isHandlingRef.current) return;
      const normalizedText = normalizeVoiceText(event.text);

      const last = lastHandledRef.current;
      const now = Date.now();
      const sameText = last.text === normalizedText && now - last.ts < DEDUPE_MS;
      const lastIsPrefix = last.text.length > 0 && normalizedText.startsWith(last.text) && now - last.ts < DEDUPE_MS;
      const thisIsPrefix = normalizedText.length > 0 && last.text.startsWith(normalizedText) && now - last.ts < DEDUPE_MS;
      if (sameText || lastIsPrefix || thisIsPrefix) return;

      isHandlingRef.current = true;
      try {

      if (isOpenAIConfigured()) {
        const gw = selectedGatewayRef.current;
        const allAreas = areasRef.current;
        const allDevices = devicesRef.current;
        const allScenes = gw ? getScenesByGatewayId(gw.id) : [];
        const areaById = new Map(allAreas.map((a) => [a.id, a]));
        const context: SmartHomeContext = {
          gatewayName: gw?.name ?? av.gatewayUnknown,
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
              const device = findDeviceByNameAndRoom(allDevices, allAreas, intent.deviceName ?? '', intent.room);
              if (!device) {
                const roomList = allAreas.map((a) => a.name).join(', ');
                const lightList = allDevices.filter((d) => d.deviceTypeId === 'light').map((d) => d.name).slice(0, 6).join(', ');
                if (intent.room && !allAreas.some((a) => normalizeVoiceText(a.name) === normalizeVoiceText(intent.room!))) {
                  replyToSpeak = av.roomNotFound(intent.room!, roomList);
                } else {
                  replyToSpeak = lightList
                    ? av.lightNotFoundWithList(intent.deviceName ?? '', lightList)
                    : av.lightNotFoundRooms(intent.deviceName ?? '', roomList);
                }
              } else {
                if (device.deviceId && gw) {
                  const creds = await getStoredHuaweiCredentials();
                  if (creds?.userName) {
                    await controlHuaweiBulb({ hostId: gw.gatewayId, eleId: device.deviceId, userName: creds.userName, turnOn: intent.on ?? true });
                    await savePowerState(device.deviceId, intent.on ?? true);
                  }
                }
                await setDevicePower(device.id, intent.on ?? true);
                replyToSpeak = av.devicePowerDone(!!intent.on, device.name);
              }
            } else if (intent.intent === 'room_lights') {
              const area = findAreaByName(allAreas, intent.room ?? '');
              if (!area) {
                replyToSpeak = av.roomNotFoundInGateway(
                  intent.room ?? '',
                  allAreas.map((a) => a.name).join(', '),
                );
              } else {
                const bulbs = allDevices.filter((d) => d.areaId === area.id && d.deviceTypeId === 'light');
                if (bulbs.length === 0) {
                  replyToSpeak = av.noLightsIn(area.name);
                } else {
                  const creds = gw ? await getStoredHuaweiCredentials() : null;
                  for (const d of bulbs) {
                    if (d.deviceId && creds?.userName && gw) {
                      await controlHuaweiBulb({ hostId: gw.gatewayId, eleId: d.deviceId, userName: creds.userName, turnOn: intent.on ?? true });
                      await savePowerState(d.deviceId, intent.on ?? true);
                    }
                    await setDevicePower(d.id, intent.on ?? true);
                  }
                  const names = joinNamesIt(bulbs.map((b) => b.name));
                  replyToSpeak = av.roomLightsDone(!!intent.on, bulbs.length, area.name, names);
                }
              }
            } else if (intent.intent === 'run_scene') {
              const scene = findSceneByName(allScenes, intent.sceneName ?? '');
              if (!scene) {
                replyToSpeak = allScenes.length === 0
                  ? av.noScenesYet
                  : av.sceneNamedNotFound(intent.sceneName ?? '', allScenes.map((s) => s.name).join(', '));
              } else if (gw) {
                await runSceneWithHuaweiSync({
                  scene,
                  devices: allDevices,
                  setDevicePower: (id, isOn) => Promise.resolve(setDevicePower(id, isOn)),
                  selectedGateway: gw,
                  getCredentials: async () => {
                    const c = await getStoredHuaweiCredentials();
                    return c?.userName != null ? { userName: c.userName } : null;
                  },
                });
                replyToSpeak = av.ranScene(scene.name);
              }
            }
            addDebugLine(`[OpenAI] ${intent.intent} -> ${replyToSpeak.slice(0, 50)}...`);
            await interruptRef.current();
            await speakRef.current(replyToSpeak);
            return;
          } catch (e) {
            addDebugLine(`[OpenAI] execute failed: ${e}`);
            await interruptRef.current();
            await speakRef.current(av.openaiError);
            return;
          }
        }
      }

      if (isSceneListQuery(event.text)) {
        const gw = selectedGatewayRef.current;
        const sceneList = gw ? getScenesByGatewayId(gw.id) : [];
        if (sceneList.length === 0) {
          await interruptRef.current();
          await speakRef.current(
            gw ? av.noScenesForGateway(gw.name) : av.selectGatewayForScenes,
          );
          return;
        }
        await interruptRef.current();
        await speakRef.current(av.sceneCount(sceneList.length, sceneList.map((s) => s.name).join(', ')));
        return;
      }

      if (isSceneRunQuery(event.text)) {
        const gw = selectedGatewayRef.current;
        const allScenes = gw ? getScenesByGatewayId(gw.id) : [];
        const target = findTargetScene(allScenes, event.text);
        if (!target) {
          await interruptRef.current();
          await speakRef.current(
            allScenes.length === 0
              ? av.noScenesYet
              : av.sceneNotFoundList(allScenes.map((s) => s.name).join(', ')),
          );
          return;
        }
        try {
          await runSceneWithHuaweiSync({
            scene: target,
            devices: devicesRef.current,
            setDevicePower: (id, isOn) => Promise.resolve(setDevicePower(id, isOn)),
            selectedGateway: gw!,
            getCredentials: async () => {
              const c = await getStoredHuaweiCredentials();
              return c?.userName != null ? { userName: c.userName } : null;
            },
          });
          addDebugLine(`[agent-action] ran scene: ${target.name}`);
          await interruptRef.current();
          await speakRef.current(av.ranScene(target.name));
        } catch (e) {
          addDebugLine(`[agent-action] run scene failed: ${e}`);
          await interruptRef.current();
          await speakRef.current(av.runSceneFailed);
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
        const asksHowMany =
          normalizedText.includes('how many') ||
          normalizedText.includes('quanti') ||
          normalizedText.includes('quante');
        const asksGateway = /\b(gateways?)\b/.test(normalizedText);
        const asksArea = /\b(areas?|aree|zone|stanze)\b/.test(normalizedText);
        const asksDevice = /\b(devices?|dispositivi)\b/.test(normalizedText);
        const wantsHierarchy =
          normalizedText.includes('gateway') &&
          (normalizedText.includes('area') ||
            normalizedText.includes('zona') ||
            normalizedText.includes('stanza')) &&
          (normalizedText.includes('device') || normalizedText.includes('dispositivo'));
        if (wantsHierarchy) {
          if (!requestedGateway) {
            await interruptRef.current();
            await speakRef.current(av.noGatewaySelected);
            return;
          }
          const gatewayAreas = allAreas.filter((a) => a.gatewayId === requestedGateway.id);
          if (gatewayAreas.length === 0) {
            await interruptRef.current();
            await speakRef.current(av.gatewayNoAreas(requestedGateway.name));
            return;
          }
          const parts = gatewayAreas.map((a) => {
            const areaDevices = allDevices.filter((d) => d.areaId === a.id);
            return `${a.name}: ${
              areaDevices.length
                ? areaDevices.map((d) => `${d.name} (${deviceStateLabel(d.isOn)})`).join(', ')
                : av.noDevicesInArea
            }`;
          });
          await interruptRef.current();
          await speakRef.current(av.gatewayHierarchy(requestedGateway.name, parts.join('. ')));
          return;
        }
        if (asksHowMany && asksGateway) {
          await interruptRef.current();
          await speakRef.current(av.gatewayCount(allGateways.length));
          return;
        }
        if (asksHowMany && asksArea) {
          if (!requestedGateway) {
            await interruptRef.current();
            await speakRef.current(av.areaCountAll(allAreas.length));
            return;
          }
          const gatewayAreas = allAreas.filter((a) => a.gatewayId === requestedGateway.id);
          await interruptRef.current();
          await speakRef.current(av.gatewayAreaCount(requestedGateway.name, gatewayAreas.length));
          return;
        }
        if (asksHowMany && asksDevice) {
          if (requestedArea) {
            const areaDevices = allDevices.filter((d) => d.areaId === requestedArea.id);
            await interruptRef.current();
            await speakRef.current(av.areaDeviceCount(requestedArea.name, areaDevices.length));
            return;
          }
          if (requestedGateway) {
            const gatewayAreaIds = allAreas.filter((a) => a.gatewayId === requestedGateway.id).map((a) => a.id);
            const count = allDevices.filter((d) => gatewayAreaIds.includes(d.areaId)).length;
            await interruptRef.current();
            await speakRef.current(av.gatewayDeviceCount(requestedGateway.name, count));
            return;
          }
          await interruptRef.current();
          await speakRef.current(av.deviceTotal(allDevices.length));
          return;
        }
        if (
          normalizedText.includes('list gateway') ||
          normalizedText.includes('which gateway') ||
          normalizedText.includes('lista gateway') ||
          normalizedText.includes('quali gateway')
        ) {
          if (allGateways.length === 0) {
            await interruptRef.current();
            await speakRef.current(av.noGateways);
            return;
          }
          await interruptRef.current();
          await speakRef.current(av.gatewaysList(allGateways.map((g) => g.name).join(', ')));
          return;
        }
        if (normalizedText.includes('area')) {
          const gw = requestedGateway;
          if (!gw) {
            await interruptRef.current();
            await speakRef.current(av.whichGatewayFirst);
            return;
          }
          const gatewayAreas = allAreas.filter((a) => a.gatewayId === gw.id);
          if (gatewayAreas.length === 0) {
            await interruptRef.current();
            await speakRef.current(av.gatewayNoAreas(gw.name));
            return;
          }
          await interruptRef.current();
          await speakRef.current(av.areasInGateway(gw.name, gatewayAreas.map((a) => a.name).join(', ')));
          return;
        }
        if (normalizedText.includes('device')) {
          if (requestedArea) {
            const areaDevices = allDevices.filter((d) => d.areaId === requestedArea.id);
            if (areaDevices.length === 0) {
              await interruptRef.current();
              await speakRef.current(av.areaNoDevices(requestedArea.name));
              return;
            }
            await interruptRef.current();
            await speakRef.current(
              av.devicesInArea(
                requestedArea.name,
                areaDevices.map((d) => `${d.name} (${deviceStateLabel(d.isOn)})`).join(', '),
              ),
            );
            return;
          }
          const gw = requestedGateway;
          if (!gw) {
            await interruptRef.current();
            await speakRef.current(av.whichAreaOrGateway);
            return;
          }
          const gatewayAreas = allAreas.filter((a) => a.gatewayId === gw.id);
          const byArea = gatewayAreas
            .map((a) => {
              const areaDevices = allDevices.filter((d) => d.areaId === a.id);
              return `${a.name}: ${areaDevices.length ? areaDevices.map((d) => d.name).join(', ') : av.noDevicesInArea}`;
            })
            .join('. ');
          await interruptRef.current();
          await speakRef.current(av.devicesInGatewayByArea(gw.name, byArea));
          return;
        }
        await interruptRef.current();
        await speakRef.current(av.helpHint);
        return;
      }

      const now = Date.now();
      if (lastHandledRef.current.text === normalizedText && now - lastHandledRef.current.ts < 2500) return;
      lastHandledRef.current = { text: normalizedText, ts: now };

      const targetAreaMentioned = findTargetArea(areasRef.current, event.text);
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
        await speakRef.current(av.turning(intent, target.name));
        return;
      }

      const wantsRoomLights =
        (normalizedText.includes('light') ||
          normalizedText.includes('lights') ||
          normalizedText.includes('luce') ||
          normalizedText.includes('luci')) &&
        !!targetAreaMentioned;
      if (intent !== null && wantsRoomLights && targetAreaMentioned) {
        const areaBulbs = devicesRef.current.filter(
          (d) => d.areaId === targetAreaMentioned.id && d.deviceTypeId === 'light',
        );
        if (areaBulbs.length === 0) {
          await interruptRef.current();
          await speakRef.current(av.noLightsIn(targetAreaMentioned.name));
          return;
        }
        const gw = selectedGatewayRef.current;
        const creds = gw ? await getStoredHuaweiCredentials() : null;
        for (const d of areaBulbs) {
          if (d.deviceId && creds?.userName && gw) {
            try {
              await controlHuaweiBulb({
                hostId: gw.gatewayId,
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
        const bulbNames = joinNamesIt(areaBulbs.map((b) => b.name));
        await speakRef.current(av.roomLightsDone(intent, areaBulbs.length, targetAreaMentioned.name, bulbNames));
        return;
      }

      target = findTargetDevice(devicesRef.current, event.text);
      if (!target) {
        addDebugLine(`[agent-action] no target device found for: "${event.text}"`);
        await interruptRef.current();
        await speakRef.current(av.heardNoDevice);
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
      await speakRef.current(av.turning(intent, target.name));
      } finally {
        isHandlingRef.current = false;
      }
    },
    [
      setDevicePower,
      addDebugLine,
      getScenesByGatewayId,
      getStoredHuaweiCredentials,
      controlHuaweiBulb,
      savePowerState,
      runSceneWithHuaweiSync,
      isOpenAIConfigured,
      getSmartHomeIntent,
      speakRef,
      interruptRef,
      devicesRef,
      areasRef,
      gatewaysRef,
      selectedGatewayRef,
      scenesRef,
      lastHandledRef,
    ],
  );
}

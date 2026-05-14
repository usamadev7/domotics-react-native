/**
 * Italian voice/text normalization, intent cues, and spoken replies for the avatar.
 * Supports Italian and English utterances; strips accents for robust matching.
 */

export function normalizeVoiceText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectPowerIntent(value: string): boolean | null {
  const text = normalizeVoiceText(value);
  const onPhrases = [
    'turn on',
    'switch on',
    'power on',
    'open',
    'start',
    'activate',
    'accendi',
    'apri',
    'avvia',
    'attiva',
    'metti acceso',
    'accendere',
  ];
  const offPhrases = [
    'turn off',
    'switch off',
    'power off',
    'close',
    'stop',
    'deactivate',
    'spegni',
    'chiudi',
    'ferma',
    'disattiva',
    'metti spento',
  ];
  if (onPhrases.some((p) => text.includes(p))) return true;
  if (offPhrases.some((p) => text.includes(p))) return false;
  return null;
}

export function isHomeInfoQuery(value: string): boolean {
  const text = normalizeVoiceText(value);
  const cues = [
    'gateway',
    'area',
    'device',
    'zona',
    'stanza',
    'dispositivo',
    'which',
    'what',
    'quale',
    'quali',
    'cosa',
    'che',
    'how many',
    'quanti',
    'quante',
    'quanto',
    'list',
    'lista',
    'elenco',
    'show',
    'mostra',
    'status',
    'stato',
    'in this gateway',
    'in questo gateway',
  ];
  return cues.some((c) => text.includes(c));
}

export function isSceneListQuery(value: string): boolean {
  const text = normalizeVoiceText(value);
  const hasSceneWord = /scenes?|modes?|\bscene\b|\bscena\b|scenari|modalita/.test(text);
  const listish =
    /\b(which|what|list|show|do i have|are there)\b/.test(text) ||
    /\b(quale|quali|lista|elenco|mostra)\b/.test(text) ||
    text.includes('what scenes') ||
    text.includes('quali scene');
  return hasSceneWord && listish;
}

export function isSceneRunQuery(value: string): boolean {
  const text = normalizeVoiceText(value);
  const runCues = [
    'run scene',
    'activate scene',
    'start scene',
    'run mode',
    'activate mode',
    'run the',
    'activate the',
    'turn on scene',
    'can you run',
    'please run',
    'execute scene',
    'esegui scena',
    'avvia scena',
    'attiva scena',
    'lancia scena',
    'esegui la scena',
    'attiva la scena',
  ];
  const hasRun =
    text.includes('run') ||
    text.includes('activate') ||
    text.includes('start') ||
    text.includes('execute') ||
    text.includes('esegui') ||
    text.includes('avvia') ||
    text.includes('attiva') ||
    text.includes('lancia');
  const hasScene = text.includes('scene') || text.includes('scena');
  return runCues.some((c) => text.includes(c)) || (hasScene && hasRun);
}

/** Join device names in Italian (e.g. "A e B" for two items). */
export function joinNamesIt(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} e ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
}

export const av = {
  gatewayUnknown: 'Sconosciuto',
  openaiError: 'Qualcosa è andato storto. Riprova.',
  noScenesYet: 'Non hai ancora scene. Creane una nella scheda Modalità.',
  noScenesForGateway: (gw: string) =>
    `Non hai ancora scene per ${gw}. Creane una nella scheda Modalità.`,
  selectGatewayForScenes: 'Seleziona prima un gateway per vedere le scene.',
  sceneNotFoundList: (names: string) =>
    `Non ho trovato quella scena. Le tue scene sono: ${names}.`,
  sceneNamedNotFound: (sceneName: string, names: string) =>
    `Non ho trovato una scena chiamata "${sceneName}". Le tue scene sono: ${names}.`,
  sceneCount: (n: number, list: string) =>
    `Hai ${n} ${n === 1 ? 'scena' : 'scene'}: ${list}.`,
  ranScene: (name: string) => `Fatto. Ho eseguito la scena "${name}".`,
  runSceneFailed: 'Impossibile eseguire quella scena. Riprova.',
  noGatewaySelected: 'Nessun gateway selezionato. Aggiungi o seleziona prima un gateway.',
  gatewayNoAreas: (name: string) => `${name} non ha ancora aree.`,
  gatewayHierarchy: (gw: string, parts: string) => `Nel gateway ${gw}, ${parts}.`,
  gatewayCount: (n: number) => `Hai ${n} gateway.`,
  areaCountAll: (n: number) => `Hai ${n} aree su tutti i gateway.`,
  gatewayAreaCount: (gw: string, n: number) => `${gw} ha ${n} aree.`,
  areaDeviceCount: (area: string, n: number) => `${area} ha ${n} dispositivi.`,
  gatewayDeviceCount: (gw: string, n: number) => `${gw} ha ${n} dispositivi.`,
  deviceTotal: (n: number) => `Hai ${n} dispositivi in totale.`,
  noGateways: 'Non hai ancora gateway.',
  gatewaysList: (names: string) => `I tuoi gateway sono: ${names}.`,
  whichGatewayFirst:
    'Dimmi quale gateway vuoi usare, oppure selezionalo prima dall’app.',
  areasInGateway: (gw: string, names: string) => `Le aree in ${gw} sono: ${names}.`,
  areaNoDevices: (area: string) => `${area} non ha ancora dispositivi.`,
  devicesInArea: (area: string, details: string) => `I dispositivi in ${area} sono: ${details}.`,
  whichAreaOrGateway: 'Dimmi quale area o gateway intendi.',
  devicesInGatewayByArea: (gw: string, byArea: string) => `Dispositivi nel gateway ${gw}. ${byArea}.`,
  helpHint:
    'Posso controllare gateway, aree e dispositivi. Per esempio: quanti gateway ho, quali aree ci sono in questo gateway, quali dispositivi ci sono in salotto.',
  roomNotFound: (room: string, roomList: string) =>
    `Non hai una stanza chiamata "${room}". Le tue stanze sono: ${roomList}.`,
  lightNotFoundWithList: (deviceName: string, lightList: string) =>
    `Non ho trovato una lampada chiamata "${deviceName}". Le tue luci includono: ${lightList}.`,
  lightNotFoundRooms: (deviceName: string, roomList: string) =>
    `Non ho trovato una lampada chiamata "${deviceName}". Le tue stanze sono: ${roomList}.`,
  roomNotFoundInGateway: (room: string, roomList: string) =>
    `Non hai una stanza chiamata "${room}" in questo gateway. Le tue stanze sono: ${roomList}.`,
  noLightsIn: (area: string) => `Non ci sono luci in ${area}.`,
  devicePowerDone: (on: boolean, name: string) =>
    `Fatto. Ho ${on ? 'acceso' : 'spento'} ${name}.`,
  roomLightsDone: (on: boolean, count: number, area: string, names: string) =>
    `Fatto. Ho ${on ? 'acceso' : 'spento'} ${count} ${count === 1 ? 'luce' : 'luci'} in ${area}: ${names}.`,
  turning: (on: boolean, name: string) =>
    `Ok, ${on ? 'accendo' : 'spengo'} ${name}.`,
  heardNoDevice: 'Ho capito il comando, ma non ho trovato quel dispositivo.',
  stateOn: 'acceso',
  stateOff: 'spento',
  noDevicesInArea: 'nessun dispositivo',
} as const;

export function deviceStateLabel(isOn: boolean | undefined): string {
  return isOn ? av.stateOn : av.stateOff;
}

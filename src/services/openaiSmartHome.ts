/**
 * Optional OpenAI integration for smart home voice commands.
 * When EXPO_PUBLIC_OPENAI_API_KEY is set, the app sends the user's
 * transcript + device/scene context to OpenAI and gets a structured intent
 * plus a reply for the avatar to speak.
 */

const RAW_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY?.trim() || '';
// Treat placeholder as "not configured" so we don't call the API until user adds a real key
const OPENAI_API_KEY =
  RAW_KEY && RAW_KEY !== 'sk-your_openai_key_here' && !RAW_KEY.startsWith('sk-your_')
    ? RAW_KEY
    : '';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export type SmartHomeContext = {
  gatewayName: string;
  areas: Array<{ id: string; name: string }>;
  devices: Array<{ id: string; name: string; areaId: string; areaName: string; deviceTypeId: string }>;
  scenes: Array<{ id: string; name: string }>;
};

export type DevicePowerIntent = {
  intent: 'device_power';
  deviceName: string;
  room?: string;
  on: boolean;
  reply: string;
};

export type RoomLightsIntent = {
  intent: 'room_lights';
  room: string;
  on: boolean;
  reply: string;
};

export type RunSceneIntent = {
  intent: 'run_scene';
  sceneName: string;
  reply: string;
};

export type ListScenesIntent = {
  intent: 'list_scenes';
  reply: string;
};

export type ListDevicesIntent = {
  intent: 'list_devices';
  room?: string;
  reply: string;
};

export type ListAreasIntent = {
  intent: 'list_areas';
  reply: string;
};

export type ChatOnlyIntent = {
  intent: 'chat';
  reply: string;
};

export type SmartHomeIntent =
  | DevicePowerIntent
  | RoomLightsIntent
  | RunSceneIntent
  | ListScenesIntent
  | ListDevicesIntent
  | ListAreasIntent
  | ChatOnlyIntent;

export function isOpenAIConfigured(): boolean {
  return OPENAI_API_KEY.length > 0;
}

function buildSystemPrompt(ctx: SmartHomeContext): string {
  const areaList = ctx.areas.map((a) => a.name).join(', ') || 'none';
  const deviceList = ctx.devices
    .map((d) => `${d.name} (in ${d.areaName})`)
    .join('; ') || 'none';
  const sceneList = ctx.scenes.map((s) => s.name).join(', ') || 'none';

  return `Sei un assistente vocale per la casa smart. L'utente ha un gateway: ${ctx.gatewayName}.

Aree (stanze): ${areaList}

Dispositivi (luci): ${deviceList}

Scene: ${sceneList}

Rispondi con un solo oggetto JSON, senza markdown né altro testo. Usa uno di questi intent:

1) Accendere/spegnere una luce: {"intent":"device_power","deviceName":"<nome esatto dispositivo>","room":"<nome area se detto>","on":true|false,"reply":"<breve frase che l'avatar pronuncerà>"}
2) Luci in una stanza: {"intent":"room_lights","room":"<nome area>","on":true|false,"reply":"<breve frase>"}
3) Eseguire una scena: {"intent":"run_scene","sceneName":"<nome esatto scena>","reply":"<breve frase>"}
4) Elenco scene: {"intent":"list_scenes","reply":"<breve frase con elenco o nessuna scena>"}
5) Elenco dispositivi: {"intent":"list_devices","room":"<nome area opzionale>","reply":"<breve frase>"}
6) Elenco aree: {"intent":"list_areas","reply":"<breve frase>"}
7) Chat generica / non chiaro: {"intent":"chat","reply":"<risposta breve e cordiale>"}

Usa i nomi esatti dagli elenchi. "reply" deve essere una breve frase in italiano che l'avatar pronuncerà (es. "Fatto, ho acceso la lampada in cucina.").`;
}

export async function getSmartHomeIntent(
  userText: string,
  context: SmartHomeContext
): Promise<SmartHomeIntent | null> {
  if (!OPENAI_API_KEY) return null;

  const systemPrompt = buildSystemPrompt(context);

  try {
    const res = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userText },
        ],
        max_tokens: 256,
        temperature: 0.2,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.warn('[OpenAI] API error:', res.status, err);
      return null;
    }

    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) return null;

    const raw = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const parsed = JSON.parse(raw) as SmartHomeIntent;

    if (!parsed?.intent || !parsed?.reply) return null;
    return parsed;
  } catch (e) {
    console.warn('[OpenAI] getSmartHomeIntent failed:', e);
    return null;
  }
}

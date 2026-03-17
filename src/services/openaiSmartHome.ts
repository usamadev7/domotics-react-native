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

  return `You are a smart home voice assistant. The user has one gateway: ${ctx.gatewayName}.

Areas (rooms): ${areaList}

Devices (lights): ${deviceList}

Scenes: ${sceneList}

Respond with exactly one JSON object, no markdown, no extra text. Use one of these intents:

1) Turn one light on/off: {"intent":"device_power","deviceName":"<exact device name>","room":"<area name if user said it>","on":true|false,"reply":"<short sentence for the avatar to say>"}
2) Turn all lights in a room on/off: {"intent":"room_lights","room":"<area name>","on":true|false,"reply":"<short sentence>"}
3) Run a scene: {"intent":"run_scene","sceneName":"<exact scene name>","reply":"<short sentence>"}
4) List scenes: {"intent":"list_scenes","reply":"<short sentence listing the scenes or saying there are none>"}
5) List devices: {"intent":"list_devices","room":"<optional area name>","reply":"<short sentence>"}
6) List areas: {"intent":"list_areas","reply":"<short sentence>"}
7) General chat / unclear: {"intent":"chat","reply":"<friendly short reply>"}

Use exact names from the lists above. reply should be one short sentence the avatar will speak (e.g. "Done, I turned on the DF light in the kitchen.").`;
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

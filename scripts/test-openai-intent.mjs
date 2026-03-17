/**
 * One-off test: verify OpenAI key and getSmartHomeIntent-style request.
 * Run: node scripts/test-openai-intent.mjs
 */
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// Parse .env
let apiKey = '';
try {
  const env = readFileSync(join(root, '.env'), 'utf8');
  for (const line of env.split('\n')) {
    const m = line.match(/^\s*EXPO_PUBLIC_OPENAI_API_KEY\s*=\s*(.+?)\s*$/);
    if (m) {
      apiKey = (m[1] || '').trim().replace(/^["']|["']$/g, '');
      break;
    }
  }
} catch (e) {
  console.error('Could not read .env:', e.message);
  process.exit(1);
}

if (!apiKey || apiKey === 'sk-your_openai_key_here' || apiKey.startsWith('sk-your_')) {
  console.error('No valid EXPO_PUBLIC_OPENAI_API_KEY in .env (or still placeholder).');
  process.exit(1);
}

const context = {
  gatewayName: 'Casa AI',
  areas: [{ id: 'area_1', name: 'Kitchen' }, { id: 'area_2', name: 'Living room' }],
  devices: [
    { id: 'd1', name: 'DF light', areaId: 'area_1', areaName: 'Kitchen', deviceTypeId: 'light' },
    { id: 'd2', name: 'Main light', areaId: 'area_1', areaName: 'Kitchen', deviceTypeId: 'light' },
    { id: 'd3', name: 'Luce Tavolo', areaId: 'area_2', areaName: 'Living room', deviceTypeId: 'light' },
  ],
  scenes: [{ id: 's1', name: 'Reverse light' }, { id: 's2', name: 'Evening' }],
};

const systemPrompt = `You are a smart home voice assistant. The user has one gateway: ${context.gatewayName}.

Areas (rooms): ${context.areas.map((a) => a.name).join(', ')}

Devices (lights): ${context.devices.map((d) => `${d.name} (in ${d.areaName})`).join('; ')}

Scenes: ${context.scenes.map((s) => s.name).join(', ')}

Respond with exactly one JSON object, no markdown, no extra text. Use one of these intents:

1) Turn one light on/off: {"intent":"device_power","deviceName":"<exact device name>","room":"<area name if user said it>","on":true|false,"reply":"<short sentence for the avatar to say>"}
2) Turn all lights in a room on/off: {"intent":"room_lights","room":"<area name>","on":true|false,"reply":"<short sentence>"}
3) Run a scene: {"intent":"run_scene","sceneName":"<exact scene name>","reply":"<short sentence>"}
4) List scenes: {"intent":"list_scenes","reply":"<short sentence listing the scenes or saying there are none>"}
5) List devices: {"intent":"list_devices","room":"<optional area name>","reply":"<short sentence>"}
6) List areas: {"intent":"list_areas","reply":"<short sentence>"}
7) General chat / unclear: {"intent":"chat","reply":"<friendly short reply>"}

Use exact names from the lists above. reply should be one short sentence the avatar will speak.`;

const testPhrases = [
  'Turn on the DF light in kitchen',
  'Turn off main light',
  'Run the reverse light scene',
  'Which scenes do I have?',
];

console.log('OpenAI key: found (length', apiKey.length, ')\n');
console.log('Testing', testPhrases.length, 'phrases...\n');

for (const userText of testPhrases) {
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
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
      console.log('FAIL:', userText);
      console.log('  HTTP', res.status, await res.text());
      continue;
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) {
      console.log('FAIL:', userText, '(empty response)');
      continue;
    }

    const raw = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const parsed = JSON.parse(raw);
    console.log('OK:', userText);
    console.log('  ->', JSON.stringify(parsed, null, 2));
    console.log('');
  } catch (e) {
    console.log('FAIL:', userText);
    console.log('  Error:', e.message);
    console.log('');
  }
}

console.log('Done.');

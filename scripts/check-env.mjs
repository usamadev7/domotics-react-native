/**
 * Check that .env has all required keys for HeyGen + AI testing.
 * Run: node scripts/check-env.mjs
 * Does not print secret values.
 */
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = join(__dirname, '..', '.env');

const required = [
  { key: 'EXPO_PUBLIC_HEYGEN_API_KEY', desc: 'HeyGen API key (required for avatar)' },
  { key: 'EXPO_PUBLIC_HEYGEN_MALE_AVATAR_ID', desc: 'HeyGen male interactive avatar ID' },
  { key: 'EXPO_PUBLIC_HEYGEN_FEMALE_AVATAR_ID', desc: 'HeyGen female interactive avatar ID' },
];

const optional = [
  { key: 'EXPO_PUBLIC_OPENAI_API_KEY', desc: 'OpenAI key for AI voice (optional)' },
  { key: 'EXPO_PUBLIC_HUAWEI_BASE_URL', desc: 'Huawei API base URL (optional)' },
];

function parseEnv(path) {
  if (!existsSync(path)) return {};
  const raw = readFileSync(path, 'utf8');
  const out = {};
  for (const line of raw.split('\n')) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = (m[2] || '').replace(/^["']|["']$/g, '').trim();
  }
  return out;
}

const env = parseEnv(envPath);
const placeholder = (v) => !v || v.includes('your_') || v === 'sk-your_openai_key_here' || v.startsWith('sk-your_');

console.log('=== Config check for HeyGen + AI ===\n');

let ok = true;
for (const { key, desc } of required) {
  const v = env[key];
  const set = v && !placeholder(v);
  if (!set) ok = false;
  console.log(set ? '  OK' : '  MISSING', key);
  if (!set && v) console.log('      (value looks like placeholder)');
}
console.log('');
for (const { key, desc } of optional) {
  const v = env[key];
  const set = v && !placeholder(v);
  console.log(set ? '  OK' : '  (optional)', key);
}
console.log('\n' + (ok ? 'Ready for HeyGen. Restart Metro/build after any .env change.' : 'Fix missing required keys in .env then restart.'));
console.log('====================================');

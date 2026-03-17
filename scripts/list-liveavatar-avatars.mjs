/**
 * List LiveAvatar public avatars. Use the id (UUID) in .env as EXPO_PUBLIC_LIVEAVATAR_MALE_AVATAR_ID etc.
 * Run: node scripts/list-liveavatar-avatars.mjs
 */
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = join(__dirname, '..', '.env');

function getEnv(key) {
  if (!existsSync(envPath)) return '';
  const raw = readFileSync(envPath, 'utf8');
  for (const line of raw.split('\n')) {
    const m = line.match(new RegExp(`^\\s*${key}\\s*=\\s*(.+?)\\s*$`));
    if (m) return (m[1] || '').replace(/^["']|["']$/g, '').trim();
  }
  return '';
}

const apiKey = getEnv('EXPO_PUBLIC_LIVEAVATAR_API_KEY');
if (!apiKey) {
  console.error('Set EXPO_PUBLIC_LIVEAVATAR_API_KEY in .env first.');
  process.exit(1);
}

const url = 'https://api.liveavatar.com/v1/avatars/public?page_size=50';
console.log('Fetching LiveAvatar public avatars...\n');

const res = await fetch(url, {
  method: 'GET',
  headers: { 'X-API-KEY': apiKey },
});

if (!res.ok) {
  console.error('API error:', res.status, await res.text());
  process.exit(1);
}

const json = await res.json();
const data = json.data ?? json;
const results = data.results ?? [];

if (results.length === 0) {
  console.log('No public avatars returned.');
  process.exit(0);
}

console.log('LiveAvatar public avatars (copy id to .env):\n');
results.forEach((a, i) => {
  const voice = a.default_voice?.name ? ` voice=${a.default_voice.name}` : '';
  const status = a.status ?? '—';
  console.log(`  ${i + 1}. ${a.id}  ${a.name}  (${status})${voice}`);
});
console.log('\nIn .env set for example:\n  EXPO_PUBLIC_LIVEAVATAR_MALE_AVATAR_ID=' + (results[0]?.id ?? '<uuid>'));

/**
 * List your HeyGen streaming (interactive) avatars via API.
 * Run: node scripts/list-heygen-avatars.mjs
 * Use the avatar_id values in .env for EXPO_PUBLIC_HEYGEN_MALE_AVATAR_ID / FEMALE_AVATAR_ID.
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

const apiKey = getEnv('EXPO_PUBLIC_HEYGEN_API_KEY');
if (!apiKey || apiKey.includes('your_api_key')) {
  console.error('Set EXPO_PUBLIC_HEYGEN_API_KEY in .env first.');
  process.exit(1);
}

const url = 'https://api.heygen.com/v1/streaming/avatar.list';
console.log('Fetching streaming avatars from HeyGen API...\n');

const res = await fetch(url, {
  method: 'GET',
  headers: { 'X-Api-Key': apiKey },
});

if (!res.ok) {
  console.error('API error:', res.status, await res.text());
  process.exit(1);
}

const json = await res.json();
const list = Array.isArray(json.data) ? json.data : [];

if (list.length === 0) {
  console.log('No streaming avatars returned. Your plan may not include Interactive Avatar, or the list may be empty.');
  console.log('You can still try known public IDs in .env, e.g. Wayne_20240711, Brandon_expressive2_public');
  process.exit(0);
}

console.log('Streaming avatars you can use (copy avatar_id to .env):\n');
list.forEach((a, i) => {
  const name = a.pose_name || a.avatar_id || '—';
  const pub = a.is_public ? ' (public)' : '';
  console.log(`  ${i + 1}. ${a.avatar_id}  —  ${name}${pub}`);
});
console.log('\nIn .env set for example:\n  EXPO_PUBLIC_HEYGEN_MALE_AVATAR_ID=' + (list[0]?.avatar_id || 'avatar_id_here'));
console.log('  EXPO_PUBLIC_HEYGEN_FEMALE_AVATAR_ID=<pick another from list if needed>');

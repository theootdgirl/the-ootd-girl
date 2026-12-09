// Pulls the owner's latest Instagram posts at build time (ADR 0007).
//
// Reads INSTAGRAM_TOKEN (a long-lived Instagram User token, stored as a GitHub
// secret), refreshes it so it keeps working, then writes
//   src/data/instagram.generated.json   post list for the site
//   public/instagram/<id>.jpg           self-hosted copies of the images
// Both are git-ignored. Without a token, or on any error, it writes nothing
// and exits 0, so the site still builds and simply hides the feed.
// The token is never printed or written to disk.
import { mkdir, writeFile, rm } from 'node:fs/promises';

const API = 'https://graph.instagram.com';
const LIMIT = 9;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const OUT_JSON = 'src/data/instagram.generated.json';
const OUT_DIR = 'public/instagram';

const token = process.env.INSTAGRAM_TOKEN?.trim();
const warn = (msg) => console.log(`::warning::Instagram feed: ${msg}`);

const okImageHost = (url) => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && (u.hostname.endsWith('.cdninstagram.com') || u.hostname.endsWith('.fbcdn.net'));
  } catch {
    return false;
  }
};
const okPermalink = (url) => typeof url === 'string' && url.startsWith('https://www.instagram.com/');

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).pathname}`);
  return res.json();
}

async function main() {
  if (!token) {
    console.log('Instagram feed: no INSTAGRAM_TOKEN set, skipping.');
    return;
  }

  // Keep the token alive: a refresh extends a long-lived token by 60 days.
  try {
    const r = await getJson(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`);
    const days = Math.floor((r.expires_in ?? 0) / 86400);
    console.log(`Instagram feed: token refreshed, valid for about ${days} days.`);
    if (r.access_token && r.access_token !== token)
      warn('Instagram issued a new token string. Update the INSTAGRAM_TOKEN secret before the old one expires.');
  } catch (e) {
    warn(`token refresh failed (${e.message}). It may be under 24 hours old, or expired.`);
  }

  const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
  const data = await getJson(`${API}/me/media?fields=${fields}&limit=${LIMIT}&access_token=${encodeURIComponent(token)}`);

  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });
  const posts = [];
  for (const m of data.data ?? []) {
    const image = m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url;
    if (!/^\d+$/.test(String(m.id)) || !okImageHost(image) || !okPermalink(m.permalink)) continue;
    const res = await fetch(image, { signal: AbortSignal.timeout(20000) });
    const type = res.headers.get('content-type') ?? '';
    if (!res.ok || !type.startsWith('image/')) continue;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length > MAX_IMAGE_BYTES) continue;
    await writeFile(`${OUT_DIR}/${m.id}.jpg`, bytes);
    posts.push({
      id: String(m.id),
      caption: String(m.caption ?? '').slice(0, 400),
      type: m.media_type,
      permalink: m.permalink,
      timestamp: m.timestamp,
      image: `/instagram/${m.id}.jpg`,
    });
  }
  await writeFile(OUT_JSON, JSON.stringify(posts, null, 2));
  console.log(`Instagram feed: saved ${posts.length} posts.`);
}

main().catch((e) => {
  warn(`skipped (${e.message}).`);
  process.exitCode = 0;
});

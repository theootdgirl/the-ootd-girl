// Pulls the owner's latest Instagram posts at build time (ADR 0007).
//
// Two sources, first one configured wins:
//   BEHOLD_FEED_URL  a Behold.so JSON feed (https://feeds.behold.so/<id>).
//                    Connected with Instagram login only, no Facebook needed.
//   INSTAGRAM_TOKEN  a token from the Meta app "OOTD Site". Either
//                    - a system-user token (starts with EAA, never expires)
//                      from "API setup with Unified login"; read through
//                      graph.facebook.com and needs INSTAGRAM_USER_ID, or
//                    - an Instagram User token (IGAA...), refreshed each run.
// Writes
//   src/data/instagram.generated.json   post list for the site
//   public/instagram/<id>.<ext>         self-hosted copies of the images
// Both are git-ignored. With no source, or on any error, it writes nothing
// and exits 0, so the site still builds and simply hides the feed.
// Tokens are never printed or written to disk.
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

// Every post, newest first (pages of 50). The cap only guards the build size.
const LIMIT = 200;
const PAGE = 50;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const OUT_JSON = 'src/data/instagram.generated.json';
const OUT_DIR = 'public/instagram';
const OUT_COUNT = 'src/data/instagram-count.generated.json';
const SNAPSHOT = 'snapshot/instagram';

const warn = (msg) => console.log(`::warning::Instagram feed: ${msg}`);

const hostOk = (url, suffixes) => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && suffixes.some((s) => u.hostname === s || u.hostname.endsWith(`.${s}`));
  } catch {
    return false;
  }
};
const okPermalink = (url) => typeof url === 'string' && url.startsWith('https://www.instagram.com/');

async function getJson(url, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
  if (!res.ok) {
    // Meta's error text says why (rate limit, expired token...). It never contains the token.
    const why = await res
      .json()
      .then((j) =>
        j?.error
          ? ` (${j.error.code ?? ''}${j.error.error_subcode ? `/${j.error.error_subcode}` : ''}: ${String(j.error.message ?? '').slice(0, 200)})`
          : '',
      )
      .catch(() => '');
    throw new Error(`HTTP ${res.status} from ${new URL(url).hostname}${new URL(url).pathname.split('/').slice(0, 2).join('/')}${why}`);
  }
  return res.json();
}

/** Behold JSON feed → normalized posts. */
async function fromBehold(feedUrl) {
  if (!/^https:\/\/feeds\.behold\.so\/[A-Za-z0-9_-]+$/.test(feedUrl)) throw new Error('BEHOLD_FEED_URL is not a feeds.behold.so URL');
  const feed = await getJson(feedUrl);
  return (feed.posts ?? []).map((p) => ({
    id: String(p.id),
    caption: p.caption ?? '',
    type: p.mediaType,
    permalink: p.permalink,
    timestamp: p.timestamp,
    image: p.sizes?.medium?.mediaUrl ?? p.sizes?.large?.mediaUrl,
    hosts: ['behold.pictures'],
  }));
}

/** Instagram API with Instagram Login → normalized posts. */
async function fromInstagram(token) {
  const API = 'https://graph.instagram.com';
  try {
    const r = await getJson(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`);
    console.log(`Instagram feed: token refreshed, valid for about ${Math.floor((r.expires_in ?? 0) / 86400)} days.`);
    if (r.access_token && r.access_token !== token) warn('Instagram issued a new token string. Update the INSTAGRAM_TOKEN secret.');
  } catch (e) {
    warn(`token refresh failed (${e.message}). It may be under 24 hours old, or expired.`);
  }
  const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
  const data = await getJson(`${API}/me/media?fields=${fields}&limit=${PAGE}&access_token=${encodeURIComponent(token)}`);
  return (data.data ?? []).map((m) => ({
    id: String(m.id),
    caption: m.caption ?? '',
    type: m.media_type,
    permalink: m.permalink,
    timestamp: m.timestamp,
    image: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url,
    hosts: ['cdninstagram.com', 'fbcdn.net'],
  }));
}

/** Unified login system-user token → Graph API on graph.facebook.com. */
async function fromGraph(token, userId) {
  if (!/^\d+$/.test(userId ?? '')) throw new Error('INSTAGRAM_USER_ID is missing or not numeric');
  const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
  const items = [];
  let next = `https://graph.facebook.com/v27.0/${userId}/media?fields=${fields}&limit=${PAGE}`;
  while (next && items.length < LIMIT) {
    const page = await getJson(next, token);
    items.push(...(page.data ?? []));
    next = page.paging?.next;
    if (next && !hostOk(next, ['graph.facebook.com'])) next = undefined;
  }
  return items.slice(0, LIMIT).map((m) => ({
    id: String(m.id),
    caption: m.caption ?? '',
    type: m.media_type,
    permalink: m.permalink,
    timestamp: m.timestamp,
    image: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url,
    hosts: ['cdninstagram.com', 'fbcdn.net'],
  }));
}

const EXT = { 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png' };

async function main() {
  const feedUrl = process.env.BEHOLD_FEED_URL?.trim();
  const token = process.env.INSTAGRAM_TOKEN?.trim();
  let raw;
  if (feedUrl) raw = await fromBehold(feedUrl);
  else if (token?.startsWith('EAA')) raw = await fromGraph(token, process.env.INSTAGRAM_USER_ID?.trim());
  else if (token) raw = await fromInstagram(token);
  else {
    console.log('Instagram feed: no BEHOLD_FEED_URL or INSTAGRAM_TOKEN set, skipping.');
    return;
  }

  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });
  const posts = [];
  for (const p of raw.slice(0, LIMIT)) {
    if (!/^[\w-]+$/.test(p.id) || !hostOk(p.image, p.hosts) || !okPermalink(p.permalink)) continue;
    const res = await fetch(p.image, { signal: AbortSignal.timeout(20000) });
    const ext = EXT[(res.headers.get('content-type') ?? '').split(';')[0].trim()];
    if (!res.ok || !ext) continue;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length > MAX_IMAGE_BYTES) continue;
    await writeFile(`${OUT_DIR}/${p.id}.${ext}`, bytes);
    posts.push({
      id: p.id,
      caption: String(p.caption ?? '').slice(0, 2200), // Instagram's own limit; shop links sit at the end
      type: String(p.type ?? ''),
      permalink: p.permalink,
      timestamp: String(p.timestamp ?? ''),
      image: `/instagram/${p.id}.${ext}`,
    });
  }
  for (const p of posts) {
    const links = p.caption.split('\n').filter((l) => l.includes('~') && l.includes('https://')).length;
    console.log(`Instagram feed: ${p.permalink} has ${links} shop link${links === 1 ? '' : 's'} in its caption.`);
  }
  await writeFile(OUT_JSON, JSON.stringify(posts, null, 2));
  console.log(`Instagram feed: saved ${posts.length} posts.`);
  // Compare with the number of posts Instagram says the account has.
  if (token?.startsWith('EAA')) {
    try {
      const me = await getJson(`https://graph.facebook.com/v27.0/${process.env.INSTAGRAM_USER_ID?.trim()}?fields=media_count`, token);
      const mediaCount = Number(me.media_count);
      await writeFile(OUT_COUNT, JSON.stringify({ mediaCount, saved: posts.length }));
      if (posts.length < mediaCount) warn(`Instagram has ${mediaCount} posts but only ${posts.length} were saved.`);
      else console.log(`Instagram feed: all ${mediaCount} posts on Instagram were saved.`);
    } catch (e) {
      warn(`could not read the account's post count (${e.message}).`);
    }
  }
}

/**
 * When Instagram can't be read (rate limit, outage), keep the posts the live
 * site already has instead of dropping them: copy its instagram-posts.json and
 * images. The site check then flags the run.
 */
async function keepLivePosts(reason) {
  const base = process.env.LIVE_SITE_URL ?? 'https://theootdgirl.github.io/the-ootd-girl';
  try {
    const res = await fetch(`${base}/instagram-posts.json`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const posts = await res.json();
    if (!Array.isArray(posts) || posts.length === 0) throw new Error('no posts');
    await rm(OUT_DIR, { recursive: true, force: true });
    await mkdir(OUT_DIR, { recursive: true });
    const kept = [];
    for (const p of posts) {
      if (!/^[\w-]+$/.test(p.id) || !/^\/instagram\/[\w-]+\.(jpg|webp|png)$/.test(p.image) || !okPermalink(p.permalink)) continue;
      const img = await fetch(`${base}${p.image}`, { signal: AbortSignal.timeout(20000) });
      if (!img.ok) continue;
      await writeFile(`public${p.image}`, Buffer.from(await img.arrayBuffer()));
      kept.push(p);
    }
    await writeFile(OUT_JSON, JSON.stringify(kept, null, 2));
    await writeFile(OUT_COUNT, JSON.stringify({ mediaCount: null, saved: kept.length, fallback: reason }));
    warn(`could not read Instagram (${reason}); kept the ${kept.length} posts already on the live site.`);
  } catch (e) {
    await keepSnapshot(reason, e.message);
  }
}

/**
 * Last resort: the snapshot committed in the repo (snapshot/instagram/), so a
 * blocked API can never empty the Looks section. It is refreshed by hand
 * (posts.json plus one image per post); normal runs use the live site first.
 */
async function keepSnapshot(reason, liveError) {
  try {
    const posts = JSON.parse(await readFile(`${SNAPSHOT}/posts.json`, 'utf8'));
    await rm(OUT_DIR, { recursive: true, force: true });
    await mkdir(OUT_DIR, { recursive: true });
    for (const p of posts) await copyFile(`${SNAPSHOT}${p.image.replace(/^\/instagram/, '')}`, `public${p.image}`);
    await writeFile(OUT_JSON, JSON.stringify(posts, null, 2));
    await writeFile(OUT_COUNT, JSON.stringify({ mediaCount: null, saved: posts.length, fallback: `${reason}; snapshot used` }));
    warn(
      `could not read Instagram (${reason}) or the live site's posts (${liveError}); used the ${posts.length} posts in the repo snapshot.`,
    );
  } catch (e) {
    warn(
      `could not read Instagram (${reason}), the live site's posts (${liveError}) or the snapshot (${e.message}). The feed is hidden this run.`,
    );
  }
}

main().catch(async (e) => {
  await keepLivePosts(e.message);
  process.exitCode = 0;
});

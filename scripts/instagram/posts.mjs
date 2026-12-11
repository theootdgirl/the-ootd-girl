// Archives every post on the owner's Instagram account (full caption, type,
// timestamp, permalink, carousel children) and downloads its images/videos,
// so the posting style can be studied offline. Writes exports/igposts/.
//
//   INSTAGRAM_TOKEN    system-user token (EAA...) from the Meta app "OOTD Site"
//   INSTAGRAM_USER_ID  numeric Instagram user ID
// The token is sent in the Authorization header and never printed or written.
import { mkdir, writeFile } from 'node:fs/promises';

const API = 'https://graph.facebook.com/v27.0';
const token = process.env.INSTAGRAM_TOKEN?.trim();
const userId = process.env.INSTAGRAM_USER_ID?.trim();
const OUT = 'exports/igposts';
const MAX_BYTES = 60 * 1024 * 1024;

async function get(path, params = {}) {
  const url = new URL(`${API}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw new Error(`HTTP ${res.status} code ${body.error?.code ?? '?'}: ${String(body.error?.message ?? '').slice(0, 200)}`);
  return body;
}

const okMedia = (u) => {
  try {
    const h = new URL(u).hostname;
    return ['cdninstagram.com', 'fbcdn.net'].some((s) => h === s || h.endsWith(`.${s}`));
  } catch {
    return false;
  }
};

async function download(url, file) {
  if (!url || !okMedia(url)) return null;
  const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!res.ok) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_BYTES) return null;
  await writeFile(file, buf);
  return file.split('/').pop();
}

const shortcode = (permalink) => permalink.split('/').filter(Boolean).pop();

async function main() {
  if (!token?.startsWith('EAA') || !/^\d+$/.test(userId ?? '')) throw new Error('INSTAGRAM_TOKEN and INSTAGRAM_USER_ID are required');
  const profile = await get(userId, { fields: 'username,name,biography,website,followers_count,media_count' });
  const fields = 'id,caption,media_type,media_product_type,permalink,timestamp,media_url,thumbnail_url,like_count,comments_count,children{id,media_type,media_url,thumbnail_url}';
  const media = [];
  let after;
  for (let page = 0; page < 20; page++) {
    const r = await get(`${userId}/media`, { fields, limit: 50, ...(after ? { after } : {}) });
    media.push(...(r.data ?? []));
    after = r.paging?.cursors?.after;
    if (!r.paging?.next) break;
  }
  const posts = [];
  for (const m of media) {
    const code = shortcode(m.permalink);
    const dir = `${OUT}/${code}`;
    await mkdir(dir, { recursive: true });
    const items = m.children?.data?.length ? m.children.data : [m];
    const files = [];
    let i = 1;
    for (const it of items) {
      const isVideo = it.media_type === 'VIDEO';
      const f = await download(it.media_url, `${dir}/${i}.${isVideo ? 'mp4' : 'jpg'}`);
      if (f) files.push(f);
      if (isVideo) {
        const t = await download(it.thumbnail_url, `${dir}/${i}-cover.jpg`);
        if (t) files.push(t);
      }
      i++;
    }
    await writeFile(`${dir}/caption.txt`, m.caption ?? '');
    posts.push({ shortcode: code, permalink: m.permalink, timestamp: m.timestamp, media_type: m.media_type, product_type: m.media_product_type, likes: m.like_count, comments: m.comments_count, files });
  }
  await writeFile(`${OUT}/posts.json`, JSON.stringify({ fetchedAt: new Date().toISOString(), profile, posts }, null, 2));
  console.log(`Archived ${posts.length} posts.`);
}

main().catch((e) => {
  console.log(`::error::Instagram posts archive: ${e.message}`);
  process.exit(1);
});

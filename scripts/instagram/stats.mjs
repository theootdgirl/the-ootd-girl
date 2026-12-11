// Pulls profile, post and insight numbers for the owner's Instagram account
// (ADR 0015) into one JSON file for growth analysis.
//
//   INSTAGRAM_TOKEN    system-user token (EAA...) from the Meta app "OOTD Site"
//   INSTAGRAM_USER_ID  numeric Instagram user ID
//   OUT                output path (default exports/instagram-stats.json)
//
// Every metric is requested on its own, so a metric the token is not allowed
// to read (for example without instagram_manage_insights) is recorded under
// "errors" and the rest still come through. The token is sent in the
// Authorization header and is never printed or written.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const API = 'https://graph.facebook.com/v27.0';
const token = process.env.INSTAGRAM_TOKEN?.trim();
const userId = process.env.INSTAGRAM_USER_ID?.trim();
const OUT = process.env.OUT || 'exports/instagram-stats.json';
const errors = [];

async function get(path, params = {}) {
  const url = new URL(`${API}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) {
    const e = body.error ?? {};
    throw new Error(`HTTP ${res.status} code ${e.code ?? '?'}: ${String(e.message ?? '').slice(0, 200)}`);
  }
  return body;
}

async function attempt(label, fn) {
  try {
    return await fn();
  } catch (e) {
    errors.push({ label, error: e.message });
    return undefined;
  }
}

const day = 86400;
const now = Math.floor(Date.now() / 1000);

async function main() {
  if (!token?.startsWith('EAA') || !/^\d+$/.test(userId ?? '')) throw new Error('INSTAGRAM_TOKEN (EAA...) and INSTAGRAM_USER_ID are required');

  const profile = await get(userId, {
    fields: 'username,name,biography,website,followers_count,follows_count,media_count',
  });

  // All posts, newest first.
  const media = [];
  let after;
  for (let page = 0; page < 20; page++) {
    const r = await get(`${userId}/media`, {
      fields: 'id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count',
      limit: 50,
      ...(after ? { after } : {}),
    });
    media.push(...(r.data ?? []));
    after = r.paging?.cursors?.after;
    if (!r.paging?.next) break;
  }

  // Per-post insights, one metric at a time.
  const postMetrics = ['reach', 'views', 'saved', 'shares', 'total_interactions', 'likes', 'comments', 'profile_visits', 'follows', 'ig_reels_avg_watch_time'];
  for (const m of media) {
    m.insights = {};
    for (const metric of postMetrics) {
      if (metric === 'ig_reels_avg_watch_time' && m.media_product_type !== 'REELS') continue;
      if ((metric === 'profile_visits' || metric === 'follows') && m.media_product_type === 'REELS') continue;
      const r = await attempt(`post ${m.id} ${metric}`, () => get(`${m.id}/insights`, { metric }));
      const v = r?.data?.[0]?.values?.[0]?.value ?? r?.data?.[0]?.total_value?.value;
      if (v !== undefined) m.insights[metric] = v;
    }
    m.caption = String(m.caption ?? '').slice(0, 600);
  }

  // Account insights for the last 28 days (API maximum per call is 30).
  const since = now - 28 * day;
  const account = {};
  for (const metric of ['reach', 'views', 'accounts_engaged', 'total_interactions', 'likes', 'comments', 'saves', 'shares', 'replies', 'profile_links_taps', 'follows_and_unfollows']) {
    const r = await attempt(`account ${metric}`, () =>
      get(`${userId}/insights`, { metric, period: 'day', metric_type: 'total_value', since, until: now }),
    );
    if (r?.data?.[0]) account[metric] = r.data[0].total_value ?? r.data[0].values;
  }
  // Daily series.
  for (const metric of ['reach', 'follower_count']) {
    const r = await attempt(`account daily ${metric}`, () => get(`${userId}/insights`, { metric, period: 'day', since, until: now }));
    if (r?.data?.[0]?.values) account[`${metric}_daily`] = r.data[0].values;
  }
  const online = await attempt('account online_followers', () => get(`${userId}/insights`, { metric: 'online_followers', period: 'lifetime' }));
  if (online?.data?.[0]) account.online_followers = online.data[0].values;

  // Audience (Instagram only returns these with 100+ followers).
  const audience = {};
  for (const metric of ['follower_demographics', 'engaged_audience_demographics']) {
    for (const breakdown of ['age', 'gender', 'city', 'country']) {
      const r = await attempt(`${metric} ${breakdown}`, () =>
        get(`${userId}/insights`, { metric, period: 'lifetime', metric_type: 'total_value', timeframe: 'this_month', breakdown }),
      );
      if (r?.data?.[0]) audience[`${metric}_${breakdown}`] = r.data[0].total_value;
    }
  }

  const out = { fetchedAt: new Date().toISOString(), profile, media, account, audience, errors };
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(out, null, 2));
  console.log(`Instagram stats: ${media.length} posts, ${Object.keys(account).length} account metrics, ${Object.keys(audience).length} audience breakdowns, ${errors.length} metrics unavailable.`);
}

main().catch((e) => {
  console.log(`::error::Instagram stats failed (${e.message}).`);
  process.exitCode = 1;
});

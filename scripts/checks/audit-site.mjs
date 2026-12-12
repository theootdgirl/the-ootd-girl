// After the build: report, loudly, anything a visitor would see as missing.
//   - fewer posts saved than Instagram says the account has
//   - a synced post with shop links that is not in Looks
//   - a shop link without a product photo or a price
// Writes a table to the run summary and exits 1 when something is missing.
// The workflow runs it with continue-on-error, so the site still deploys.
import { appendFile, readFile } from 'node:fs/promises';

const dist = process.argv[2] ?? 'dist-pages';
const read = async (path) => JSON.parse(await readFile(path, 'utf8'));
const problems = [];
const lines = ['## Site check', ''];

const audit = await read(`${dist}/audit.json`);
const count = await read('src/data/instagram-count.generated.json').catch(() => null);

lines.push(`- Instagram posts: ${count?.mediaCount ?? 'unknown'} · saved: ${audit.posts} · looks: ${audit.looks}`);
if (!count) problems.push('Instagram could not be read this run and no posts were kept.');
else if (count.fallback)
  problems.push(`Instagram could not be read this run (${count.fallback}); the posts already on the site were kept.`);
if (count?.mediaCount && audit.posts < count.mediaCount)
  problems.push(`Instagram has ${count.mediaCount} posts but the site saved ${audit.posts}.`);
for (const p of audit.missingPosts) problems.push(`Post not in Looks: ${p}`);
for (const p of audit.pieces) problems.push(`${p.look}: ${p.piece} (${p.shop}) has no ${p.missing.join(' or ')}`);

if (problems.length) {
  lines.push('', `**${problems.length} problem(s):**`, '', ...problems.map((p) => `- ${p}`));
  for (const p of problems) console.log(`::error title=Site check::${p}`);
} else {
  lines.push('', 'Every post is in Looks and every shop link has a photo and a price.');
  console.log('Site check: every post is in Looks and every shop link has a photo and a price.');
}
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
process.exitCode = problems.length ? 1 : 0;

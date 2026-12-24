// Puts the posts saved in snapshot/instagram/ into the build (ADR 0018).
// Makes no network requests: the owner's account gives automation no access.
// To add a post, add its entry to posts.json (newest first) and its image.
// Fails the build when the snapshot is incomplete, so posts can't vanish from the site.
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const SNAPSHOT = 'snapshot/instagram';
const OUT_DIR = 'public/instagram';

const posts = JSON.parse(await readFile(`${SNAPSHOT}/posts.json`, 'utf8'));
if (!Array.isArray(posts) || posts.length === 0) throw new Error('snapshot/instagram/posts.json has no posts');

await rm(OUT_DIR, { recursive: true, force: true });
await mkdir(OUT_DIR, { recursive: true });
for (const p of posts) {
  const file = /^\/instagram\/([\w-]+\.(?:jpg|webp|png))$/.exec(p.image)?.[1];
  if (!file) throw new Error(`Unexpected image path: ${p.image}`);
  await copyFile(`${SNAPSHOT}/${file}`, `${OUT_DIR}/${file}`);
}
await writeFile('src/data/instagram.generated.json', JSON.stringify(posts, null, 2));
await writeFile('src/data/instagram-count.generated.json', JSON.stringify({ mediaCount: posts.length, saved: posts.length }));
console.log(`Instagram posts: used the ${posts.length} saved posts.`);

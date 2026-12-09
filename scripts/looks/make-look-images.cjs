// Makes the site's look images from the owner's own Instagram post photos.
// Usage: node scripts/looks/make-look-images.cjs <dir-with-jpgs>
// Each <dir>/<slug>.jpg (1440x1920, 3:4) becomes public/looks/<slug>-{540,1080}.webp.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const src = process.argv[2];
const out = path.join(__dirname, '..', '..', 'public', 'looks');
fs.mkdirSync(out, { recursive: true });
(async () => {
  for (const f of fs.readdirSync(src).filter((n) => n.endsWith('.jpg'))) {
    const slug = f.slice(0, -4);
    for (const w of [540, 1080]) {
      await sharp(path.join(src, f))
        .resize({ width: w, height: Math.round((w * 4) / 3), fit: 'cover' })
        .webp({ quality: 80 })
        .toFile(path.join(out, `${slug}-${w}.webp`));
    }
    console.log('made', slug);
  }
})();

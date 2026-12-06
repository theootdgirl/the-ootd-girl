// Builds the round site badge and icons from the owner's Instagram logo.
// Usage: node scripts/brand/make-badge.cjs <logo.jpg>
const sharp = require('sharp');
const src = process.argv[2];
(async () => {
  const meta = await sharp(src).metadata();
  console.log(meta.width, meta.height);
  const s = Math.min(meta.width, meta.height);
  // Circular mask so the black corners become transparent.
  const mask = Buffer.from(`<svg width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s * 0.478}" fill="#fff"/></svg>`);
  const round = await sharp(src)
    .extract({ left: 0, top: 0, width: s, height: s })
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
  for (const w of [96, 192, 384, 512]) await sharp(round).resize(w, w).webp({ quality: 86 }).toFile(`public/brand/badge-${w}.webp`);

  await sharp(round).resize(180, 180).flatten({ background: '#FBF5EF' }).png().toFile('public/apple-touch-icon.png');
  await sharp(round).resize(48, 48).png().toFile('public/brand/favicon-48.png');
})();

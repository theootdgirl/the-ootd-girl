/**
 * Generates illustrated demo images for fixture looks. Garment positions match
 * KIND_ANCHOR so hotspots line up. Not used for real content.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { LOOKS, type FixtureItem, type FixtureLook } from '@/data/fixtures';
import { IMAGE_HEIGHT, IMAGE_WIDTH } from '@/lib/catalog';

export const prerender = true;

export const getStaticPaths = (() =>
  LOOKS.filter((l) => l.state === 'published').map((look) => ({ params: { slug: look.slug }, props: { look } }))) satisfies GetStaticPaths;

const HEX = /^#[0-9a-fA-F]{6}$/;
const c = (hex: string) => (HEX.test(hex) ? hex : '#999999');
const stroke = 'stroke="#24201F" stroke-opacity="0.18" stroke-width="3"';

function find(look: FixtureLook, kind: FixtureItem['kind']) {
  return look.items.find((i) => i.kind === kind);
}

function render(look: FixtureLook): string {
  const skin = c(look.skin);
  const [bg1, bg2] = look.palette.map(c) as [string, string];
  const outer = find(look, 'outer');
  const top = find(look, 'top');
  const bottom = find(look, 'bottom');
  const dress = find(look, 'dress');
  const shoes = find(look, 'shoes');
  const bag = find(look, 'bag');
  const acc = find(look, 'accessory');
  const parts: string[] = [];

  // Hair and head
  parts.push(`<ellipse cx="540" cy="200" rx="88" ry="104" fill="#2A1F1B"/>`);
  parts.push(`<rect x="518" y="240" width="44" height="70" fill="${skin}"/>`);
  parts.push(`<circle cx="540" cy="192" r="62" fill="${skin}"/>`);

  // Arms (under sleeves)
  parts.push(`<path d="M372 330 L318 610 L350 618 L404 360 Z" fill="${skin}"/>`);
  parts.push(`<path d="M708 330 L762 610 L730 618 L676 360 Z" fill="${skin}"/>`);
  parts.push(`<circle cx="332" cy="628" r="20" fill="${skin}"/><circle cx="748" cy="628" r="20" fill="${skin}"/>`);

  // Legs
  parts.push(`<rect x="452" y="720" width="66" height="440" rx="20" fill="${skin}"/>`);
  parts.push(`<rect x="562" y="720" width="66" height="440" rx="20" fill="${skin}"/>`);

  if (dress) {
    parts.push(
      `<path d="M404 300 L676 300 L700 380 L690 560 L770 1060 L310 1060 L390 560 L380 380 Z" fill="${c(dress.color)}" ${stroke}/>`,
    );
    parts.push(`<path d="M404 300 L372 330 L360 470 L400 470 Z M676 300 L708 330 L720 470 L680 470 Z" fill="${c(dress.color)}"/>`);
  } else {
    if (bottom) {
      const label = bottom.label.toLowerCase();
      if (label.includes('skirt')) {
        const hem = label.includes('mini') ? 900 : 1010;
        const flare = label.includes('mini') ? 40 : 80;
        parts.push(`<path d="M396 700 L684 700 L${684 + flare} ${hem} L${396 - flare} ${hem} Z" fill="${c(bottom.color)}" ${stroke}/>`);
      } else {
        parts.push(`<path d="M396 700 L538 700 L534 1140 L392 1140 L380 900 Z" fill="${c(bottom.color)}" ${stroke}/>`);
        parts.push(`<path d="M542 700 L684 700 L700 900 L688 1140 L546 1140 Z" fill="${c(bottom.color)}" ${stroke}/>`);
      }
    }
    if (top) {
      const long = top.label.toLowerCase().includes('kurta');
      const hem = long ? 840 : 730;
      parts.push(
        `<path d="M404 296 L676 296 L712 340 L${long ? 720 : 694} ${hem} L${long ? 360 : 386} ${hem} L368 340 Z" fill="${c(top.color)}" ${stroke}/>`,
      );
      parts.push(
        `<path d="M368 340 L330 560 L372 570 L404 400 Z M712 340 L750 560 L708 570 L676 400 Z" fill="${c(top.color)}" ${stroke}/>`,
      );
      parts.push(`<path d="M500 296 L540 352 L580 296" fill="none" stroke="#24201F" stroke-opacity="0.25" stroke-width="4"/>`);
    }
    if (outer) {
      const o = c(outer.color);
      parts.push(`<path d="M366 300 L506 300 L540 440 L520 760 L344 760 L356 340 Z" fill="${o}" ${stroke}/>`);
      parts.push(`<path d="M714 300 L574 300 L540 440 L560 760 L736 760 L724 340 Z" fill="${o}" ${stroke}/>`);
      parts.push(`<path d="M366 310 L318 600 L356 612 L400 380 Z M714 310 L762 600 L724 612 L680 380 Z" fill="${o}" ${stroke}/>`);
    }
  }

  if (shoes) {
    const s = c(shoes.color);
    parts.push(`<ellipse cx="486" cy="1172" rx="56" ry="26" fill="${s}" ${stroke}/>`);
    parts.push(`<ellipse cx="596" cy="1172" rx="56" ry="26" fill="${s}" ${stroke}/>`);
  }

  if (bag) {
    const b = c(bag.color);
    parts.push(`<path d="M690 320 Q790 520 800 752" fill="none" stroke="${b}" stroke-width="8"/>`);
    parts.push(`<rect x="736" y="748" width="128" height="120" rx="14" fill="${b}" ${stroke}/>`);
  }

  if (acc) {
    const a = c(acc.color);
    if (acc.label.toLowerCase().includes('hat')) {
      parts.push(`<ellipse cx="540" cy="142" rx="170" ry="34" fill="${a}" ${stroke}/>`);
      parts.push(`<path d="M470 142 Q474 72 540 70 Q606 72 610 142 Z" fill="${a}" ${stroke}/>`);
    } else {
      parts.push(`<circle cx="480" cy="232" r="13" fill="${a}"/><circle cx="600" cy="232" r="13" fill="${a}"/>`);
      parts.push(`<circle cx="480" cy="258" r="9" fill="${a}"/><circle cx="600" cy="258" r="9" fill="${a}"/>`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}" width="${IMAGE_WIDTH}" height="${IMAGE_HEIGHT}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/>
<path d="M180 1350 L180 420 Q180 120 540 120 Q900 120 900 420 L900 1350 Z" fill="#FFFFFF" fill-opacity="0.28"/>
<ellipse cx="540" cy="1200" rx="260" ry="34" fill="#24201F" fill-opacity="0.08"/>
${parts.join('\n')}
<text x="40" y="1310" font-family="system-ui, sans-serif" font-size="26" letter-spacing="4" fill="#24201F" fill-opacity="0.55">DEMO ILLUSTRATION · ${look.code}</text>
</svg>`;
}

export const GET: APIRoute = ({ props }) => {
  const look = (props as { look: FixtureLook }).look;
  return new Response(render(look), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'X-Content-Type-Options': 'nosniff' },
  });
};

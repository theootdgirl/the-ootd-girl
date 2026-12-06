/**
 * Boutique helpers: piece thumbnails cropped from the look photo, budget
 * bands, colour swatches and the flat list of shoppable pieces.
 */
import type { Colour, GarmentKind } from '@/data/fixtures';

/** How far to zoom into the look photo for each kind of piece. */
const ZOOM: Record<GarmentKind, number> = {
  dress: 1.5,
  outer: 2,
  top: 2,
  bottom: 2,
  shoes: 3.2,
  bag: 3,
  accessory: 3.4,
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pct = (v: number) => `${(v * 100).toFixed(2)}%`;

/**
 * Inline style that positions the 4:5 look photo inside a 4:5 frame so the
 * hotspot sits in the middle, zoomed by garment kind, never showing an edge.
 */
export function cropStyle(hotspot: { x: number; y: number }, kind: GarmentKind): { width: string; left: string; top: string } {
  const z = ZOOM[kind];
  const left = clamp(0.5 - hotspot.x * z, 1 - z, 0);
  const top = clamp(0.5 - hotspot.y * z, 1 - z, 0);
  return { width: pct(z), left: pct(left), top: pct(top) };
}

export interface Budget {
  slug: string;
  label: string;
  min: number; // paise, inclusive
  max: number; // paise, exclusive
}

export const BUDGETS: Budget[] = [
  { slug: 'under-1000', label: 'Under ₹1,000', min: 0, max: 100000 },
  { slug: '1000-2000', label: '₹1,000–1,999', min: 100000, max: 200000 },
  { slug: '2000-3000', label: '₹2,000–2,999', min: 200000, max: 300000 },
  { slug: '3000-plus', label: '₹3,000 and up', min: 300000, max: Number.MAX_SAFE_INTEGER },
];

export function budgetOf(pricePaise: number | null): string {
  if (pricePaise === null) return '';
  return BUDGETS.find((b) => pricePaise >= b.min && pricePaise < b.max)?.slug ?? '';
}

export const COLOURS: { slug: Colour; label: string; swatch: string }[] = [
  { slug: 'black', label: 'Black', swatch: '#1f1a1c' },
  { slug: 'white', label: 'White & ivory', swatch: '#fffdf8' },
  { slug: 'grey', label: 'Grey', swatch: '#a9a5a6' },
  { slug: 'blue', label: 'Blue', swatch: '#6d8fbf' },
  { slug: 'green', label: 'Green', swatch: '#8fbf8a' },
  { slug: 'pink', label: 'Pink', swatch: '#efb7c2' },
  { slug: 'brown', label: 'Brown & tan', swatch: '#a8774f' },
  { slug: 'silver', label: 'Silver', swatch: '#d4d6d9' },
  { slug: 'neutral', label: 'Nude & beige', swatch: '#e2cbb2' },
  { slug: 'multi', label: 'Prints', swatch: 'conic-gradient(#efb7c2, #f7edd0, #8fbf8a, #6d8fbf, #efb7c2)' },
];

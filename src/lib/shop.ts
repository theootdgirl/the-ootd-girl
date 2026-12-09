/**
 * Boutique helpers: budget
 * bands, colour swatches and the flat list of shoppable pieces.
 */
import type { Colour } from '@/data/fixtures';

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
  { slug: 'red', label: 'Burgundy & red', swatch: '#7d1f34' },
  { slug: 'brown', label: 'Brown & tan', swatch: '#a8774f' },
  { slug: 'silver', label: 'Silver', swatch: '#d4d6d9' },
  { slug: 'neutral', label: 'Nude & beige', swatch: '#e2cbb2' },
  { slug: 'multi', label: 'Prints', swatch: 'conic-gradient(#efb7c2, #f7edd0, #8fbf8a, #6d8fbf, #efb7c2)' },
];

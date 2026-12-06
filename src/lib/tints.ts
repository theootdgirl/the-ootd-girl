/**
 * One pastel per edit, so each collection has its own colour across the site.
 * Class names are written out in full so Tailwind can see them.
 */
const TINTS: Record<string, { bg: string; css: string }> = {
  workwear: { bg: 'bg-lilac', css: 'var(--color-lilac)' },
  'petite-style': { bg: 'bg-blush', css: 'var(--color-blush)' },
  occasion: { bg: 'bg-butter', css: 'var(--color-butter)' },
  weekend: { bg: 'bg-sage', css: 'var(--color-sage)' },
  ethnic: { bg: 'bg-peach', css: 'var(--color-peach)' },
  beachwear: { bg: 'bg-sky', css: 'var(--color-sky)' },
};

const FALLBACK = { bg: 'bg-petal', css: 'var(--color-petal)' };

export function tint(slug: string | undefined) {
  return (slug && TINTS[slug]) || FALLBACK;
}

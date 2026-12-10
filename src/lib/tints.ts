/**
 * One pastel per edit, so each collection has its own colour across the site.
 * Class names are written out in full so Tailwind can see them.
 */
const TINTS: Record<string, { bg: string; css: string }> = {
  workwear: { bg: 'bg-aasmani', css: 'var(--color-aasmani)' },
  'petite-style': { bg: 'bg-gulabi', css: 'var(--color-gulabi)' },
  occasion: { bg: 'bg-haldi', css: 'var(--color-haldi)' },
  weekend: { bg: 'bg-pista', css: 'var(--color-pista)' },
  ethnic: { bg: 'bg-haldi', css: 'var(--color-haldi)' },
  beachwear: { bg: 'bg-aasmani', css: 'var(--color-aasmani)' },
};

const FALLBACK = { bg: 'bg-gulabi', css: 'var(--color-gulabi)' };

export function tint(slug: string | undefined) {
  return (slug && TINTS[slug]) || FALLBACK;
}

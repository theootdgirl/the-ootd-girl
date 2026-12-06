/** Money is stored as integer paise (INR). Never use floats for amounts. */

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function formatPaise(paise: number): string {
  if (!Number.isSafeInteger(paise) || paise < 0) {
    throw new RangeError('paise must be a non-negative safe integer');
  }
  const rupees = Math.trunc(paise / 100);
  const rest = paise % 100;
  // Format whole rupees with Intl, append paise only if present.
  const whole = inr.format(rupees);
  return rest === 0 ? whole : `${whole}.${String(rest).padStart(2, '0')}`;
}

export interface Offer {
  pricePaise: number | null;
  displayAllowed: boolean;
  observedAt: string; // ISO UTC
  expiresAt: string; // ISO UTC
}

/** A price may be shown only if display is permitted and the offer is still fresh. */
export function displayablePrice(offer: Offer | undefined, now: Date): number | null {
  if (!offer || !offer.displayAllowed || offer.pricePaise === null) return null;
  const observed = Date.parse(offer.observedAt);
  const expires = Date.parse(offer.expiresAt);
  if (Number.isNaN(observed) || Number.isNaN(expires) || expires <= observed) return null;
  if (now.getTime() >= expires || now.getTime() < observed) return null;
  return offer.pricePaise;
}

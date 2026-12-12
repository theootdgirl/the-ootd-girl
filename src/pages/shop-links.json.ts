/**
 * Shop links read from the synced Instagram captions. The owner's PC reads this
 * file each night (scripts/prices/check.mjs) to fetch each product's price and
 * photos, which the cloud build cannot reach.
 */
import { listCaptionShopLinks } from '@/lib/catalog';

export const prerender = true;

export function GET() {
  return new Response(JSON.stringify(listCaptionShopLinks(), null, 2), { headers: { 'content-type': 'application/json' } });
}

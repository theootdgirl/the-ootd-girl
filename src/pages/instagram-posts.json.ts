/**
 * The synced posts as published, so a later build can keep them if Instagram
 * cannot be read that run (scripts/instagram/fetch.mjs).
 */
import { listInstagramPosts } from '@/lib/instagram';

export const prerender = true;

export function GET() {
  return new Response(JSON.stringify(listInstagramPosts()), { headers: { 'content-type': 'application/json' } });
}

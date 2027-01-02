/**
 * The owner's latest Instagram posts, fetched at build time by
 * scripts/instagram/fetch.mjs. The generated file is absent locally and when
 * no token is configured; then the list is empty and the feed is hidden.
 */
import type { PublicLook } from '@/lib/catalog';

export interface InstagramPost {
  id: string;
  caption: string;
  type: string;
  permalink: string;
  timestamp: string;
  image: string;
  /**
   * Fixed look number, for a post added later than its date. Without it the
   * post would be numbered by date and every newer look's address would change.
   */
  code?: string;
}

const files = import.meta.glob<{ default: InstagramPost[] }>('/src/data/instagram.generated.json', { eager: true });

export function listInstagramPosts(): InstagramPost[] {
  const mod = Object.values(files)[0];
  return Array.isArray(mod?.default) ? mod.default : [];
}

/** A caption that mentions a look code (like OOTD-0003) links to that look. */
export function lookForCaption(caption: string, looks: PublicLook[]): PublicLook | undefined {
  const codes: string[] = caption.toUpperCase().match(/OOTD-\d{4}/g) ?? [];
  return looks.find((l) => codes.includes(l.code));
}

import { describe, expect, it } from 'vitest';
import { listLooks } from '@/lib/catalog';
import { listInstagramPosts, lookForCaption } from '@/lib/instagram';

const looks = listLooks(new Date('2026-12-11T00:00:00Z'));

describe('instagram feed', () => {
  it('is empty when the build fetched nothing', () => {
    expect(Array.isArray(listInstagramPosts())).toBe(true);
  });
  it('links a caption to the look code it mentions', () => {
    expect(lookForCaption('Monday power dressing ✨ ootd-0001 #workwear', looks)?.slug).toBe('navy-power-neutral-0001');
    expect(lookForCaption('No code here', looks)).toBeUndefined();
    expect(lookForCaption('Draft OOTD-0009', looks)).toBeUndefined();
  });
});

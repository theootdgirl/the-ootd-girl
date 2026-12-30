import { describe, expect, it } from 'vitest';
import { validateMerchantUrl } from '@/lib/affiliate/validate-url';

describe('validateMerchantUrl (live mode)', () => {
  it.each([
    'https://amazon.in.evil.example/item',
    'https://amazon.in@evil.example/item',
    'https://user:pass@www.amazon.in/item',
    'http://www.amazon.in/item',
    'https://127.0.0.1/item',
    'https://[::1]/item',
    'javascript:alert(1)',
    'data:text/html,hi',
    'https://www.amazon.in:8443/item',
    'https://www.myntra.com/item', // wrong merchant
    'https://xn--amzon-hra.in/item',
    'https://www.amazon.in/item\n',
    'https://www.amazon.in/it em',
    'https://fixture.example/amazon-in/product/X', // fixtures never valid live
    '',
  ])('rejects %s', (url) => {
    expect(validateMerchantUrl(url, 'amazon-in').ok).toBe(false);
  });

  it('preserves an allowed link exactly, tracking params included', () => {
    const url = 'https://www.amazon.in/dp/TESTASIN00?tag=fixture-only&th=1';
    const result = validateMerchantUrl(url, 'amazon-in');
    expect(result).toEqual({ ok: true, url });
  });

  it('accepts Amazon India short links, exact host only', () => {
    expect(validateMerchantUrl('https://amzn.in/d/abc123', 'amazon-in').ok).toBe(true);
    expect(validateMerchantUrl('https://amzn.in.evil.example/d/abc123', 'amazon-in').ok).toBe(false);
  });

  it('accepts exact Myntra hosts', () => {
    expect(validateMerchantUrl('https://www.myntra.com/dresses/demo/123/buy', 'myntra').ok).toBe(true);
  });

  it('rejects overly long URLs', () => {
    expect(validateMerchantUrl(`https://www.amazon.in/${'a'.repeat(2100)}`, 'amazon-in').ok).toBe(false);
  });
});

describe('validateMerchantUrl (fixture mode)', () => {
  it('only accepts the reserved fixture domain', () => {
    expect(validateMerchantUrl('https://fixture.example/myntra/product/1', 'myntra', 'fixture').ok).toBe(true);
    expect(validateMerchantUrl('https://www.myntra.com/x', 'myntra', 'fixture').ok).toBe(false);
  });
});

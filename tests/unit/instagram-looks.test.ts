import { describe, expect, it } from 'vitest';
import { validateMerchantUrl } from '@/lib/affiliate/validate-url';
import { captionLookText, parseCaptionPieces, postIso, shortcodeOf } from '@/lib/instagram-looks';

const caption = `A little floral, a little feminine, and a whole lot of elegance! 💜🌸

Today's look is all about soft pastel hues.

Perfect for office days and a polished brunch date.

#outfitideas

🛍️ Shop the Look 🔗👇 @myntra

Top (similar) ~ @theroadsterlife https://www.myntra.com/mailers/shirts/roadster/roadster-women-beige-&-purple-floral-printed-casual-shirt/36239707/buy

Product Code ~ 36239707

Heels ~ @bata.india https://www.myntra.com/mailers/heels/bata/bata-women-pointed-toe-slip-on-pumps/22362692/buy

Bag ~ https://evil.example.com/bag/1`;

describe('synced Instagram looks', () => {
  it('reads the shop lines from a caption', () => {
    const pieces = parseCaptionPieces(caption);
    expect(pieces).toHaveLength(2);
    expect(pieces[0]).toMatchObject({
      label: 'Beige & Purple Floral Printed Casual Shirt',
      brand: 'Roadster',
      kind: 'top',
      match: 'similar',
      merchant: 'myntra',
      externalId: '36239707',
    });
    expect(pieces[1]).toMatchObject({ brand: 'Bata', kind: 'shoes', match: 'exact', externalId: '22362692' });
  });

  it('reads a Uniqlo product link', () => {
    const url = 'https://www.uniqlo.com/in/en/products/E123456-000/00?colorDisplayCode=68&utm_source=appshare';
    expect(parseCaptionPieces(`Dress ~  ${url} `)).toMatchObject([
      { label: 'Dress', brand: 'Uniqlo', kind: 'dress', merchant: 'uniqlo', externalId: 'E123456-000', url },
    ]);
    expect(validateMerchantUrl(url, 'uniqlo').ok).toBe(true);
    expect(validateMerchantUrl('https://www.uniqlo.com.evil.example/x', 'uniqlo').ok).toBe(false);
  });

  it('reads an Amazon short link', () => {
    expect(parseCaptionPieces('Watch ~ https://amzn.in/d/abc123')).toMatchObject([
      { label: 'Watch', brand: 'Amazon', merchant: 'amazon-in', externalId: 'abc123', url: 'https://amzn.in/d/abc123' },
    ]);
  });

  it('ends a long description at a full sentence', () => {
    const long = `Title\n\nStandfirst.\n\n${'A sentence about the outfit. '.repeat(40)}`;
    const { description } = captionLookText(long);
    expect(description.length).toBeLessThanOrEqual(600);
    expect(description).toMatch(/outfit\.$/);
  });

  it('builds a title, standfirst and occasions from the caption', () => {
    const t = captionLookText(caption);
    expect(t.title).toBe('A little floral, a little feminine, and a whole lot of elegance');
    expect(t.dek).toBe("Today's look is all about soft pastel hues.");
    expect(t.collections).toEqual(['workwear', 'occasion', 'weekend']);
  });

  it('reads shortcodes and Instagram timestamps', () => {
    expect(shortcodeOf('https://www.instagram.com/p/Dg0gakLo-ca/')).toBe('Dg0gakLo-ca');
    expect(shortcodeOf('https://www.instagram.com/reel/AbC_1/')).toBe('AbC_1');
    expect(postIso({ id: '1', caption: '', type: 'IMAGE', permalink: '', image: '', timestamp: '2026-12-11T19:43:09+0000' })).toBe(
      '2026-12-11T19:43:09.000Z',
    );
  });
});

describe('shop lines from real captions', () => {
  it('reads AJIO and Meesho share links, double spaces and links without a brand handle', () => {
    const pieces = parseCaptionPieces(
      [
        "Co'ord Blazer ~ https://www.meesho.com/s/p/75dwig?utm_source=share_1 ",
        'Heels (similar) ~  https://www.myntra.com/mailers/heels/dressberry/dressberry-women-pointed-toe-stiletto-heels/21929640/buy',
        'Top ~ https://www.myntra.com/mailers/tops/mast-&-harbour/mast-&-harbour-women-white-solid-ruffle-top/1459263/buy',
        'Trousers ~ https://ajioapps.onelink.me/ybtf/d8dyz2k1 ',
      ].join('\n'),
    );
    expect(pieces.map((p) => [p.merchant, p.label, p.brand, p.kind])).toEqual([
      ['meesho', "Co'ord Blazer", 'Meesho', 'outer'],
      ['myntra', 'Pointed Toe Stiletto Heels', 'Dressberry', 'shoes'],
      ['myntra', 'White Solid Ruffle Top', 'Mast & Harbour', 'top'],
      ['ajio', 'Trousers', 'AJIO', 'bottom'],
    ]);
  });
});

describe('captionStory', () => {
  it('keeps paragraphs and lines, without emoji or the shop list', async () => {
    const { captionStory } = await import('@/lib/instagram-looks');
    const story = captionStory('✨ Hello! ♡\n\nWhat to expect?\n\n👗 Outfits\n🛍️ Finds\n\n#ootd\n\n🛍️ Shop the Look');
    expect(story).toEqual([['Hello!'], ['What to expect?'], ['Outfits', 'Finds']]);
  });
});

describe('block-format shop lists', () => {
  it('reads a label line, a name line and a 🔗 link line', () => {
    const c = `💙 Navy never goes out of style! ✨

🛍️ SHOP THE LOOK 🔗👇 @myntra

Find the outfit links in my bio!

Top 

Annabelle by Pantaloons – Floral Printed Top

🔗 https://www.myntra.com/mailers/tops/annabelle-by-pantaloons/annabelle-by-pantaloons-floral-printed-top/27257940/buy

Product Code: 27257940

SKIRT (Similar)

Addyvero – Black Solid Knee-Length Pencil Skirt

🔗 https://www.myntra.com/mailers/skirts/addyvero/addyvero-women-black-solid-knee-length-pencil-skirts/19503554/buy

Product Code: 19503554

SHOES (Similar)

Pair IE Tales

🔗 https://www.myntra.com/mailers/casual-shoes/pair-ie-tales/pair-ie-tales-round-toe-sneakers/39658624/buy

━━━━━━━━━━━━━━

#colorcombos`;
    const pieces = parseCaptionPieces(c);
    expect(pieces.map((p) => [p.externalId, p.kind, p.match, p.brand, p.label])).toEqual([
      ['27257940', 'top', 'exact', 'Annabelle By Pantaloons', 'Floral Printed Top'],
      ['19503554', 'bottom', 'similar', 'Addyvero', 'Black Solid Knee Length Pencil Skirts'],
      ['39658624', 'shoes', 'similar', 'Pair Ie Tales', 'Round Toe Sneakers'],
    ]);
  });
});

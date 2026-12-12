import { describe, expect, it } from 'vitest';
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

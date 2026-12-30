/**
 * CATALOG — the owner's real looks from Instagram @theootdgirl_.
 *
 * Photos: the owner's own Instagram posts (Instagram labels them "AI content"),
 * resized into public/looks/ by scripts/looks/make-look-images.cjs.
 * Pieces: the "Shop the Look" links from each post's caption (Myntra, Nykaa
 * Fashion, Littlebox). Names,
 * brands, prices and product photos were read from each Myntra product page
 * on the date in PRICES_CHECKED; prices hide themselves once stale.
 * Product photos are hot-linked from Myntra's image CDN, never re-hosted.
 */
import type { MerchantSlug } from '@/lib/affiliate/validate-url';
import type { Offer } from '@/lib/money';

export type GarmentKind = 'outer' | 'top' | 'bottom' | 'dress' | 'shoes' | 'bag' | 'accessory';
export type MatchKind = 'exact' | 'similar' | 'unverified';
export type Colour = 'black' | 'white' | 'grey' | 'blue' | 'green' | 'pink' | 'red' | 'brown' | 'silver' | 'neutral' | 'multi';

export interface FixtureItem {
  id: string;
  label: string;
  brand: string;
  kind: GarmentKind;
  colour: Colour;
  merchant: MerchantSlug;
  externalId: string;
  url: string;
  linkState: 'approved' | 'pending' | 'disabled';
  match: MatchKind;
  offer?: Offer;
  /** Normalized position on the 3:4 look photo. */
  hotspot: { x: number; y: number };
  /**
   * Product photos: a path on Myntra's CDN after `assets/images/`, or a full
   * https URL on another retailer's image CDN (see src/lib/images.ts).
   */
  images: string[];
}

export interface FixturePhoto {
  /** Base name of the files in public/looks/ (`<name>-540.webp`, `<name>-1080.webp`). */
  name: string;
  /** The Instagram post this look comes from. */
  permalink: string;
}

export interface FixtureLook {
  code: string;
  slug: string;
  title: string;
  dek: string; // one-line standfirst
  description: string;
  collections: string[];
  aiGenerated: boolean;
  publishedAt: string; // ISO UTC
  state: 'published' | 'draft' | 'archived';
  photo: FixturePhoto;
  items: FixtureItem[];
}

export interface FixtureCollection {
  slug: string;
  title: string;
  description: string;
}

export const MERCHANTS: Record<MerchantSlug, { name: string }> = {
  myntra: { name: 'Myntra' },
  'amazon-in': { name: 'Amazon' },
  'nykaa-fashion': { name: 'Nykaa Fashion' },
  littlebox: { name: 'Littlebox' },
  ajio: { name: 'AJIO' },
  meesho: { name: 'Meesho' },
  uniqlo: { name: 'Uniqlo' },
};

export const COLLECTIONS: FixtureCollection[] = [
  { slug: 'workwear', title: 'Workwear', description: 'Polished outfits for office days and meetings.' },
  { slug: 'occasion', title: 'Dinner & occasion', description: 'Looks that go from the desk to a dinner date.' },
  { slug: 'weekend', title: 'Brunch & weekend', description: 'Easy, put-together outfits for coffee dates and brunch.' },
];

export const PRICES_CHECKED = '2026-12-09T21:00:00Z';
/** Seen prices are shown for 14 days, then replaced by "Check price on Myntra". */
const seen = (rupees: number): Offer => ({
  pricePaise: rupees * 100,
  displayAllowed: true,
  observedAt: PRICES_CHECKED,
  expiresAt: '2026-12-23T21:00:00Z',
});

const PUMPS: FixtureItem = {
  id: 'my-43871585',
  label: 'Slim Heeled Pumps',
  brand: 'DressBerry',
  kind: 'shoes',
  colour: 'white',
  merchant: 'myntra',
  externalId: '43871585',
  url: 'https://www.myntra.com/mailers/heels/dressberry/dressberry-slim-heeled-pumps/43871585/buy',
  linkState: 'approved',
  match: 'similar',
  offer: seen(639),
  hotspot: { x: 0.42, y: 0.83 },
  images: [
    '2026/JULY/20/CBPKVhUf_004e12d7524544fc95ba15d8a96a2533.jpg',
    '2026/JULY/20/AIQtQL2U_10bcc7408b104b5eabca5ef4c1c829fc.jpg',
    '2026/JULY/20/zkRGCohT_4ba04a3957f743e3959c678445b77d26.jpg',
    '2026/JULY/20/0u6iKZJV_5bc3e5e5ce6546f098fcae32a618af47.jpg',
    '2026/JULY/20/ftj9ZCfb_83e798cf94a944e28314d1b08a0c2497.jpg',
  ],
};

const WATCH: FixtureItem = {
  id: 'my-10899600',
  label: 'Rose Gold Pyper Analogue Watch',
  brand: 'Michael Kors',
  kind: 'accessory',
  colour: 'neutral',
  merchant: 'myntra',
  externalId: '10899600',
  url: 'https://www.myntra.com/mailers/watches/michael-kors/michael-kors-women-rose-gold-pyper-analogue-watch-mk3897/10899600/buy',
  linkState: 'approved',
  match: 'similar',
  offer: seen(7587),
  hotspot: { x: 0.39, y: 0.33 },
  images: [
    '10899600/2023/12/8/3325b0a3-7850-42d3-9c47-74cf6797fa011702013184007MichaelKorsWomenRoseGoldPyperAnalogueWatchMK38971.jpg',
    '10899600/2023/12/8/68b9d949-a7fb-4d5f-a710-79c9537e650c1702013184019MichaelKorsWomenRoseGoldPyperAnalogueWatchMK38972.jpg',
    '10899600/2023/12/8/fd04875a-4b62-49b6-a800-d0567012a5631702013184030MichaelKorsWomenRoseGoldPyperAnalogueWatchMK38973.jpg',
    '10899600/2023/12/8/bd89cef9-ff3f-4f86-a0b4-b001fc01d3ae1702013184042MichaelKorsWomenRoseGoldPyperAnalogueWatchMK38974.jpg',
  ],
};

const NAVY_PANTS: FixtureItem = {
  id: 'my-19739112',
  label: 'Navy On-The-Go Straight Pants',
  brand: 'Blissclub',
  kind: 'bottom',
  colour: 'blue',
  merchant: 'myntra',
  externalId: '19739112',
  url: 'https://www.myntra.com/mailers/trousers/blissclub/blissclub-women-navy-on-the-go-straight-pants-with-zippered-pockets/19739112/buy',
  linkState: 'approved',
  match: 'exact',
  offer: seen(1259),
  hotspot: { x: 0.48, y: 0.62 },
  images: [
    '19739112/2024/8/2/862f102f-79ee-4452-86d5-f4f9c1f20e991722579728344-Blissclub-Women-Smart-Straight-Fit-High-Rise-On-The-Go-Strai-1.jpg',
    '19739112/2024/8/2/7a4c312b-3ba1-48e3-b6d4-f7821c9b88ce1722579728311-Blissclub-Women-Smart-Straight-Fit-High-Rise-On-The-Go-Strai-2.jpg',
    '19739112/2024/8/2/79590943-0176-4664-a8ca-251e4bbe36e81722579728278-Blissclub-Women-Smart-Straight-Fit-High-Rise-On-The-Go-Strai-3.jpg',
    '19739112/2024/8/2/9cd4de55-51d4-484f-b15f-f788e4fa6e841722579728244-Blissclub-Women-Smart-Straight-Fit-High-Rise-On-The-Go-Strai-4.jpg',
    '19739112/2024/8/2/9493260d-5249-4983-bc6d-19bc88605ffa1722579728210-Blissclub-Women-Smart-Straight-Fit-High-Rise-On-The-Go-Strai-5.jpg',
  ],
};

export const LOOKS: FixtureLook[] = [
  {
    code: 'OOTD-0001',
    slug: 'navy-power-neutral-0001',
    title: 'Navy, the New Power Neutral',
    dek: 'A belted navy dress with ivory pointed heels.',
    description:
      'A structured V-neck dress with a matching belt that cinches the waist. One dress for workdays, meetings and dinner plans. Styling tip: a belted dress gives structure and moves easily from work to a dinner date.',
    collections: ['workwear', 'occasion'],
    aiGenerated: true,
    publishedAt: '2026-12-07T12:00:00Z',
    state: 'published',
    photo: { name: 'navy-power-neutral-0001', permalink: 'https://www.instagram.com/p/Dgrb5o6ol9b/' },
    items: [
      {
        id: 'my-32825100',
        label: 'Formal Dress',
        brand: 'Martini',
        kind: 'dress',
        colour: 'blue',
        merchant: 'myntra',
        externalId: '32825100',
        url: 'https://www.myntra.com/mailers/dresses/martini/martini-formal-dress/32825100/buy',
        linkState: 'approved',
        match: 'exact',
        offer: seen(1527),
        hotspot: { x: 0.46, y: 0.47 },
        images: [
          '32825100/2025/3/18/dbe56b6c-bd28-4ba8-9b46-8046734ab7561742272819446-Martini-Formal-Dress-171742272818899-1.jpg',
          '32825100/2025/3/18/09122394-0017-40b6-85cc-c5eec65c23ca1742272819410-Martini-Formal-Dress-171742272818899-2.jpg',
          '32825100/2025/3/18/b6470c46-f98c-4b8c-af81-3bf3587aaffd1742272819375-Martini-Formal-Dress-171742272818899-3.jpg',
          '32825100/2025/3/18/1bff3634-cc04-4cae-a027-7df79a159a731742272819338-Martini-Formal-Dress-171742272818899-4.jpg',
          '32825100/2025/3/18/2d8fdf85-18aa-43ea-91e6-be0226cf709a1742272819303-Martini-Formal-Dress-171742272818899-5.jpg',
        ],
      },
      PUMPS,
    ],
  },
  {
    code: 'OOTD-0002',
    slug: 'white-lace-and-navy-0002',
    title: 'White Lace & Navy',
    dek: 'A lace-detail blouse, navy trousers and bow heels.',
    description:
      'White + navy + beige: an absolute classic. A lace-detail blouse, tailored navy trousers and pointed heels with a bow, for the office, a coffee date or brunch. Styling tip: let one statement detail do the talking and keep everything else simple.',
    collections: ['workwear', 'weekend'],
    aiGenerated: true,
    publishedAt: '2026-12-08T06:00:00Z',
    state: 'published',
    photo: { name: 'white-lace-and-navy-0002', permalink: 'https://www.instagram.com/p/Dgs8TKEIRgc/' },
    items: [
      {
        id: 'my-32535091',
        label: 'Women V-Neck Top',
        brand: 'Latin Quarters',
        kind: 'top',
        colour: 'white',
        merchant: 'myntra',
        externalId: '32535091',
        url: 'https://www.myntra.com/mailers/tops/latin-quarters/latin-quarters-women-v-neck-top/32535091/buy',
        linkState: 'approved',
        match: 'exact',
        offer: seen(889),
        hotspot: { x: 0.45, y: 0.36 },
        images: [
          '2025/JANUARY/29/lXonP0It_a0b5f55653274e8c981d31ce1defa728.jpg',
          '2025/JANUARY/29/k5ARtgZF_907b522586d24cb4946df14e58cab651.jpg',
          '2025/JANUARY/29/IVU839Vo_df8d53aea827475e90babb96c0b39cd5.jpg',
          '2025/JANUARY/29/SVK5kXuT_a94a3c78a6a24d5a81eefc85d2515039.jpg',
          '2025/JANUARY/29/aNQEWg3A_568c51bb4c0f4e97bbcf53f2a476e477.jpg',
        ],
      },
      NAVY_PANTS,
      {
        id: 'my-32184808',
        label: 'Stiletto Pumps with Bows',
        brand: 'Sherrif Shoes',
        kind: 'shoes',
        colour: 'white',
        merchant: 'myntra',
        externalId: '32184808',
        url: 'https://www.myntra.com/mailers/heels/sherrif-shoes/sherrif-shoes-pu-stiletto-pumps-with-bows/32184808/buy',
        linkState: 'approved',
        match: 'exact',
        offer: seen(1770),
        hotspot: { x: 0.43, y: 0.84 },
        images: [
          '32184808/2025/1/3/3d8e9bb7-db49-4db0-88f9-a8f1e125dc981735894566580SherrifShoesPUStilettoPumpswithBows1.jpg',
          '32184808/2025/1/3/e276c56e-e436-47dd-b9fa-5f7465a1107d1735894566543SherrifShoesPUStilettoPumpswithBows2.jpg',
          '32184808/2025/1/3/5d5f194f-ce7f-4f87-a4d5-eac94e892e8d1735894566652SherrifShoesPUStilettoPumpswithBows3.jpg',
          '32184808/2025/1/3/6e25e26a-ca73-4b08-8438-522d8ff95b541735894566689SherrifShoesPUStilettoPumpswithBows4.jpg',
          '32184808/2025/1/3/9cea4ffc-ff30-43c8-85bb-da64a0824af81735894566473SherrifShoesPUStilettoPumpswithBows5.jpg',
        ],
      },
      WATCH,
    ],
  },
  {
    code: 'OOTD-0003',
    slug: 'blush-and-burgundy-0003',
    title: 'Blush & Burgundy',
    dek: 'A pearl tie-neck blouse with a burgundy ruffle pencil skirt.',
    description:
      'A little blush pink, a touch of burgundy and details that do all the talking. The tie-neck blouse adds a soft touch, the ruffle pencil skirt brings the drama, and bow heels finish it. Styling tip: pair a feminine blouse with a structured skirt and keep accessories minimal.',
    collections: ['workwear', 'occasion'],
    aiGenerated: true,
    publishedAt: '2026-12-08T14:00:00Z',
    state: 'published',
    photo: { name: 'blush-and-burgundy-0003', permalink: 'https://www.instagram.com/p/DguAryaoVtv/' },
    items: [
      {
        id: 'my-34511205',
        label: 'Tie-Up Neck Workwear Top',
        brand: 'Globus',
        kind: 'top',
        colour: 'pink',
        merchant: 'myntra',
        externalId: '34511205',
        url: 'https://www.myntra.com/mailers/tops/globus/globus-tie-up-neck-cuff-sleeves-workwear-top/34511205/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(1066),
        hotspot: { x: 0.39, y: 0.27 },
        images: [
          '2025/MAY/28/O7UoaO4Z_3104a480f13f49e29793c69cefc230f0.jpg',
          '2025/MAY/28/IjlOZIy1_c50aa27d9b0b42048ada7b0ab2875358.jpg',
          '2025/MAY/28/0y8MZ1m4_0b8c20594a4e4a329496331297e4632a.jpg',
          '2025/MAY/28/NFO79K68_17dfed9921a34f7f8ab1d9035ac6436a.jpg',
          '2025/MAY/28/mV9BFhwo_912bac4363f24d338ced12adc654f333.jpg',
        ],
      },
      {
        id: 'my-13455588',
        label: 'Maroon Straight Skirt',
        brand: 'Fable Street',
        kind: 'bottom',
        colour: 'red',
        merchant: 'myntra',
        externalId: '13455588',
        url: 'https://www.myntra.com/mailers/skirts/fable-street/fable-street-women-maroon-solid-straight-skirt/13455588/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(1264),
        hotspot: { x: 0.46, y: 0.49 },
        images: [
          '13455588/2022/8/17/2e85bcf9-baae-40a6-9c53-7922e7155ca01660739147642FableStreetWomenMaroonSolidStraightSkirt1.jpg',
          '13455588/2022/8/17/c65d1992-5cf3-49fd-9269-88a0593892731660739147665FableStreetWomenMaroonSolidStraightSkirt2.jpg',
          '13455588/2022/8/17/f228e848-5f9e-4911-8c17-532d87f287f71660739147686FableStreetWomenMaroonSolidStraightSkirt3.jpg',
          '13455588/2022/8/17/db20276b-4a37-4031-b06a-53903c62fb251660739147709FableStreetWomenMaroonSolidStraightSkirt4.jpg',
          '13455588/2022/8/17/cfb94c58-5cf9-4620-b978-c8018ddaf9951660739147730FableStreetWomenMaroonSolidStraightSkirt5.jpg',
        ],
      },
      {
        id: 'my-45948432',
        label: 'Block Pumps with Bows',
        brand: 'DressBerry',
        kind: 'shoes',
        colour: 'red',
        merchant: 'myntra',
        externalId: '45948432',
        url: 'https://www.myntra.com/mailers/heels/dressberry/dressberry-block-pumps-with-bows/45948432/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(810),
        hotspot: { x: 0.43, y: 0.885 },
        images: [
          '2026/SEPTEMBER/4/22512d980ec6454e9b9567758477d8fb.jpg',
          '2026/SEPTEMBER/4/005fdc13797c4d01a84d4dd1cb36b176.jpg',
          '2026/SEPTEMBER/4/0d83dd7831a84c62ab5958c15484dfd2.jpg',
          '2026/SEPTEMBER/4/9e6bd9577d684c2e9fa6c1edb4ce6f21.jpg',
          '2026/SEPTEMBER/4/fb43db6567014ec1a74dc0ee16129b0d.jpg',
        ],
      },
    ],
  },
  {
    code: 'OOTD-0004',
    slug: 'teal-tie-neck-0004',
    title: 'Teal Tie-Neck & Black Pencil',
    dek: 'A striped-scarf teal blouse with a classic black pencil skirt.',
    description:
      'A little teal, a little elegance and a whole lot of confidence. The striped scarf-style tie neck and flowy sleeves meet a structured black pencil skirt and bow-detail heels. Styling tip: let one interesting detail do the talking and keep the rest classic.',
    collections: ['workwear'],
    aiGenerated: true,
    publishedAt: '2026-12-09T21:00:00Z',
    state: 'published',
    photo: { name: 'teal-tie-neck-0004', permalink: 'https://www.instagram.com/p/DgvjhIBoZ0x/' },
    items: [
      {
        id: 'my-36780901',
        label: 'Solid Spread Collar Casual Shirt',
        brand: 'Allen Solly Woman',
        kind: 'top',
        colour: 'green',
        merchant: 'myntra',
        externalId: '36780901',
        url: 'https://www.myntra.com/mailers/shirts/allen-solly-woman/allen-solly-woman-solid-spread-collar-casual-shirt/36780901/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(1034),
        hotspot: { x: 0.44, y: 0.27 },
        images: [
          '2025/SEPTEMBER/4/3iFQblfo_59c94e21f7e347528f77b2b9a816be6d.jpg',
          '2025/SEPTEMBER/4/71xd3NS9_1b668d6664274edab41a7a0606c31aed.jpg',
          '2025/SEPTEMBER/4/jTYSRJ2h_4a414670c90041a2913c9e394932fd8d.jpg',
          '2025/SEPTEMBER/4/txM9kLFA_aae32cdb2b2d41a8adfd3941d5e81e29.jpg',
          '2025/SEPTEMBER/4/8iYUJ7rE_dc8927c5c7844e13b1b57e4e2ff91b2f.jpg',
        ],
      },
      {
        id: 'my-33829037',
        label: 'Self-Designed Pencil Knee-Length Skirt',
        brand: 'DressBerry',
        kind: 'bottom',
        colour: 'black',
        merchant: 'myntra',
        externalId: '33829037',
        url: 'https://www.myntra.com/mailers/skirts/dressberry/dressberry-self-designed-pencil-knee-length-skirt/33829037/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(359),
        hotspot: { x: 0.45, y: 0.52 },
        images: [
          '2026/JULY/20/8XBJRJAB_76bda2a344ec481cae215896d71ce64b.jpg',
          '2026/JULY/20/HNpSAFYK_042cfc77a1a84084b6bee2c02fe9e09d.jpg',
          '2026/JULY/20/P60RNI3P_78f2166f19cd479b9b8ec58983cf004b.jpg',
          '2026/JULY/20/pwadDOgY_1ee06c6e36ad4655b4b93993d56f0ebd.jpg',
          '2026/JULY/20/eLRL94s3_9a539f3d0503459eb33de9e4185b5ba0.jpg',
        ],
      },
      {
        id: 'my-28890228',
        label: 'Embellished Pointed-Toe Block Pumps',
        brand: 'Carlton London',
        kind: 'shoes',
        colour: 'black',
        merchant: 'myntra',
        externalId: '28890228',
        url: 'https://www.myntra.com/mailers/heels/carlton-london/carlton-london-women-embellished-pointed-toe-block-pumps/28890228/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(1252),
        hotspot: { x: 0.42, y: 0.81 },
        images: [
          '28890228/2024/11/22/475809b6-91aa-4a76-a8f2-67b03b6c6fb41732270848496-Carlton-London-Women-Embellished-Pointed-Toe-Block-Pumps-992-1.jpg',
          '28890228/2024/11/22/5d2ee188-be31-4bb2-a6a6-795cdd09efc91732270848466-Carlton-London-Women-Embellished-Pointed-Toe-Block-Pumps-992-2.jpg',
          '28890228/2024/11/22/36b27feb-e8eb-4f9b-9148-77e16522eda81732270848435-Carlton-London-Women-Embellished-Pointed-Toe-Block-Pumps-992-3.jpg',
          '28890228/2024/11/22/b20a9e67-9b24-4217-a291-64b2e151b6e01732270848405-Carlton-London-Women-Embellished-Pointed-Toe-Block-Pumps-992-4.jpg',
        ],
      },
      {
        id: 'my-46859895',
        label: 'Stainless Steel Bracelet-Strap Analogue Watch',
        brand: 'DressBerry',
        kind: 'accessory',
        colour: 'silver',
        merchant: 'myntra',
        externalId: '46859895',
        url: 'https://www.myntra.com/mailers/watches/dressberry/dressberry-women-dial-&-stainless-steel-bracelet-style-straps-analogue-watch-fcb-125-l-sl-s.bl/46859895/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(1551),
        hotspot: { x: 0.36, y: 0.33 },
        images: [
          '2026/SEPTEMBER/30/bf62c15715b2445e8c2209d13d4f4bb0.jpg',
          '2026/SEPTEMBER/30/113d3fe40705480a978986edaab6bc1f.jpg',
          '2026/SEPTEMBER/30/a34cb0fd5706474588aa748974f9c52d.jpg',
          '2026/SEPTEMBER/30/d9bb0dddf32141eb98458f52b9ad9f66.jpg',
          '2026/SEPTEMBER/30/219d37b22ed64d47a625b71c296c683b.jpg',
        ],
      },
      {
        id: 'my-9567037',
        label: 'Silver-Plated CZ Kada Bracelet',
        brand: 'Peora',
        kind: 'accessory',
        colour: 'silver',
        merchant: 'myntra',
        externalId: '9567037',
        url: 'https://www.myntra.com/mailers/bracelet/peora/peora-silver-plated-alloy-cz-kada-bracelet/9567037/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(1348),
        hotspot: { x: 0.55, y: 0.245 },
        images: [
          '9567037/2022/8/9/3341e56d-ee16-4c2d-a146-73e2261e26471660031467571PeoraSilver-PlatedAlloyCZKadaBracelet2.jpg',
          '9567037/2022/8/9/1791c0a4-9972-4510-a26e-59a4dcb7b4421660031467562PeoraSilver-PlatedAlloyCZKadaBracelet1.jpg',
          '9567037/2022/8/9/d737b40f-4a96-48f0-ac92-af72a5b4531c1660031467581PeoraSilver-PlatedAlloyCZKadaBracelet3.jpg',
          '9567037/2022/8/9/573ab216-32db-4977-ab60-201be81afc041660031467589PeoraSilver-PlatedAlloyCZKadaBracelet4.jpg',
        ],
      },
    ],
  },
  {
    code: 'OOTD-0005',
    slug: 'pastel-yellow-and-chocolate-0005',
    title: 'Pastel Yellow & Chocolate Brown',
    dek: 'A vanilla wrap blouse with chocolate-brown straight trousers.',
    description:
      'Soft hues, strong silhouette. A pastel yellow wrap blouse with puff sleeves, chocolate-brown tailored trousers, nude heels and minimal gold accessories. Colour combination to bookmark: pastel yellow, chocolate brown and nude. Perfect for office days, meetings and brunch dates.',
    collections: ['workwear', 'weekend'],
    aiGenerated: true,
    publishedAt: '2026-12-10T08:27:09Z',
    state: 'published',
    photo: { name: 'pastel-yellow-and-chocolate-0005', permalink: 'https://www.instagram.com/p/DgwuEzfIrOR/' },
    items: [
      {
        id: 'lb-formal-v-neck-wrap-vanilla',
        label: 'Formal V-Neck Wrap Long Sleeve Top in Vanilla',
        brand: 'Littlebox',
        kind: 'top',
        colour: 'neutral',
        merchant: 'littlebox',
        externalId: 'formal-v-neck-wrap-long-sleeve-top-in-vanilla',
        url: 'https://littleboxindia.com/products/formal-v-neck-wrap-long-sleeve-top-in-vanilla',
        linkState: 'approved',
        match: 'exact',
        offer: seen(519),
        hotspot: { x: 0.53, y: 0.24 },
        images: [
          'https://cdn.shopify.com/s/files/1/0604/6957/5837/files/20260604080307-149.jpg',
          'https://cdn.shopify.com/s/files/1/0604/6957/5837/files/20260604080307-147.jpg',
          'https://cdn.shopify.com/s/files/1/0604/6957/5837/files/20260604080307-148.jpg',
        ],
      },
      {
        id: 'my-19740456',
        label: 'Brown On-The-Go Straight Pants with Zippered Pockets',
        brand: 'Blissclub',
        kind: 'bottom',
        colour: 'brown',
        merchant: 'myntra',
        externalId: '19740456',
        url: 'https://www.myntra.com/mailers/trousers/blissclub/blissclub-women-brown-on-the-go-straight-pants-with-zippered-pockets/19740456/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(1049),
        hotspot: { x: 0.47, y: 0.6 },
        images: [
          '19740456/2024/5/9/a2f4887d-7566-4135-b7b2-ac87271877171715246866528-Blissclub-Women-Smart-Straight-Fit-High-Rise-On-The-Go-Strai-1.jpg',
          '19740456/2024/5/9/41e9db40-383e-4db1-a8a0-627f04966f7d1715246866519-Blissclub-Women-Smart-Straight-Fit-High-Rise-On-The-Go-Strai-2.jpg',
          '19740456/2024/5/9/7c6b28d1-d6dd-4a02-821a-39b19e003c6c1715246866509-Blissclub-Women-Smart-Straight-Fit-High-Rise-On-The-Go-Strai-3.jpg',
          '19740456/2024/5/9/7dc0d3b7-9d2b-4ea4-9e17-c434918b9ed61715246866488-Blissclub-Women-Smart-Straight-Fit-High-Rise-On-The-Go-Strai-5.jpg',
          '19740456/2024/5/9/806d2268-2bc7-4d99-8b7e-10d8ee90bff21715246866474-Blissclub-Women-Smart-Straight-Fit-High-Rise-On-The-Go-Strai-6.jpg',
        ],
      },
      {
        id: 'my-47950649',
        label: 'Beige Patent Pointed-Toe Pumps',
        brand: 'Lavie',
        kind: 'shoes',
        colour: 'neutral',
        merchant: 'myntra',
        externalId: '47950649',
        url: 'https://www.myntra.com/mailers/heels/lavie/lavie-women-beige-solid-patent-finish-pointed-toe-pumps/47950649/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(839),
        hotspot: { x: 0.45, y: 0.89 },
        images: [
          '2026/NOVEMBER/3/8396b04982a241c78214443c5542156b.jpg',
          '2026/NOVEMBER/3/4e3fff4923c54a49b604f6980aac6cb5.jpg',
          '2026/NOVEMBER/3/c751f067fdcc48478c19dca51ce35ae3.jpg',
          '2026/NOVEMBER/3/caf75dd24b00462683a2df23b717c10c.jpg',
          '2026/NOVEMBER/3/f1dd21fda3bb455c85404c76938ae0a7.jpg',
        ],
      },
      { ...WATCH, id: 'my-10899600-0005', hotspot: { x: 0.36, y: 0.32 } },
    ],
  },
  {
    code: 'OOTD-0006',
    slug: 'red-and-cream-0006',
    title: 'Red Top & Cream Trousers',
    dek: 'A red top with black piping and cream trousers.',
    description:
      'Bold top, clean bottoms, effortless chic. A statement red top with black piping and dramatic sleeves, paired with classic cream trousers and nude pointed heels. Styling tip: red and cream make a timeless, striking combination; keep accessories minimal and let the sleeves shine.',
    collections: ['workwear', 'occasion'],
    aiGenerated: true,
    publishedAt: '2026-12-10T21:12:35Z',
    state: 'published',
    photo: { name: 'red-and-cream-0006', permalink: 'https://www.instagram.com/p/DgyEzN9I1Sx/' },
    items: [
      {
        id: 'nf-10985099',
        label: 'Red Pure Cotton Boat Neck Blouse',
        brand: 'Marks & Spencer',
        kind: 'top',
        colour: 'red',
        merchant: 'nykaa-fashion',
        externalId: '10985099',
        url: 'https://www.nykaafashion.com/marks-spencer-red-pure-cotton-plain-boat-neck-blouse/p/10985099',
        linkState: 'approved',
        match: 'similar',
        offer: seen(900),
        hotspot: { x: 0.5, y: 0.25 },
        images: [
          'https://adn-static1.nykaa.com/nykdesignstudio-images/pub/media/catalog/product/a/f/afd7fe9T434572KFLAME_1.jpg',
          'https://adn-static1.nykaa.com/nykdesignstudio-images/pub/media/catalog/product/a/f/afd7fe9T434572KFLAME_2.jpg',
          'https://adn-static1.nykaa.com/nykdesignstudio-images/pub/media/catalog/product/a/f/afd7fe9T434572KFLAME_3.jpg',
          'https://adn-static1.nykaa.com/nykdesignstudio-images/pub/media/catalog/product/a/f/afd7fe9T434572KFLAME_4.jpg',
          'https://adn-static1.nykaa.com/nykdesignstudio-images/pub/media/catalog/product/a/f/afd7fe9T434572KFLAME_5.jpg',
        ],
      },
      { ...WATCH, id: 'my-10899600-0006', hotspot: { x: 0.37, y: 0.34 } },
      { ...PUMPS, id: 'my-43871585-0006', hotspot: { x: 0.45, y: 0.89 } },
    ],
  },
  {
    code: 'OOTD-0007',
    slug: 'burgundy-vest-and-navy-0007',
    title: 'Burgundy Vest & Navy',
    dek: 'A tailored burgundy waistcoat with navy trousers and buckle flats.',
    description:
      'Who said workwear has to be boring? A little burgundy, a touch of navy and a whole lot of understated elegance. A button-down V-neck vest gives a structured silhouette, classic navy trousers add contrast, and matching burgundy pointed flats with delicate gold jewellery finish it. Styling tip: try rich colour combinations instead of the usual black and white; burgundy and navy is a sophisticated pair worth trying.',
    collections: ['workwear', 'occasion'],
    aiGenerated: true,
    publishedAt: '2026-12-11T07:38:36Z',
    state: 'published',
    photo: { name: 'burgundy-vest-and-navy-0007', permalink: 'https://www.instagram.com/p/DgzNf3_oEgJ/' },
    items: [
      {
        id: 'my-27173136',
        label: 'V-Neck Waistcoat',
        brand: 'Fable Street',
        kind: 'top',
        colour: 'red',
        merchant: 'myntra',
        externalId: '27173136',
        url: 'https://www.myntra.com/mailers/waistcoat/fable-street/fable-street-v-neck-waistcoat/27173136/buy',
        linkState: 'approved',
        match: 'exact',
        offer: seen(1564),
        hotspot: { x: 0.47, y: 0.3 },
        images: [
          '2026/MARCH/26/iayDS1Vy_82cd2eafef594f189237d105cb0e236f.jpg',
          '2026/MARCH/26/IkJTcvmO_4f1ab8769524445b969eacab22eccd49.jpg',
          '2026/MARCH/26/BgeesiiU_67d67d39deb440d48cf8462d0113b4b4.jpg',
          '2026/MARCH/26/6bFu7OP7_6cdcb3c183f0483882152331006c4c9d.jpg',
          '2026/MARCH/26/BCW4DAqz_085dff7501a44741bd1d097e6db46148.jpg',
        ],
      },
      { ...NAVY_PANTS, id: 'my-19739112-0007', hotspot: { x: 0.45, y: 0.63 } },
      {
        id: 'my-45288161',
        label: 'Buckle Pointed Flats',
        brand: 'Drop Bold',
        kind: 'shoes',
        colour: 'red',
        merchant: 'myntra',
        externalId: '45288161',
        url: 'https://www.myntra.com/mailers/flats/drop-bold/drop-bold-women-buckles-flats/45288161/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(799),
        hotspot: { x: 0.43, y: 0.93 },
        images: [
          '2026/AUGUST/14/e5053c59ddac44fb8b1e60efd83002a0.jpg',
          '2026/AUGUST/14/710354a3e68f4dae9c311be5ddcbd86e.jpg',
          '2026/AUGUST/14/113e92e0f87b4e16a82fa10643e8ab26.jpg',
          '2026/AUGUST/14/451e6bffa25140ea8f74c41c747b2c1e.jpg',
          '2026/AUGUST/14/1f67a200b878455e9f128d1778045adf.jpg',
        ],
      },
      { ...WATCH, id: 'my-10899600-0007', hotspot: { x: 0.36, y: 0.33 } },
    ],
  },
  {
    code: 'OOTD-0008',
    slug: 'floral-and-lilac-0008',
    title: 'Florals & Lilac',
    dek: 'A floral printed blouse with a lilac pencil skirt and pointed heels.',
    description:
      "A little floral, a little feminine and a whole lot of elegance. A collared blouse with purple and yellow flowers, a high-waisted lilac pencil skirt, matching lilac pointed heels and minimal jewellery. Styling tip: let a printed blouse do the talking and pair it with a solid bottom in one of the print's accent shades. Perfect for office days, meetings or a polished brunch date.",
    collections: ['workwear', 'weekend'],
    aiGenerated: true,
    publishedAt: '2026-12-11T19:43:09Z',
    state: 'published',
    photo: { name: 'floral-and-lilac-0008', permalink: 'https://www.instagram.com/p/Dg0gakLo-ca/' },
    items: [
      {
        id: 'my-36239707',
        label: 'Beige & Purple Floral Printed Casual Shirt',
        brand: 'Roadster',
        kind: 'top',
        colour: 'multi',
        merchant: 'myntra',
        externalId: '36239707',
        url: 'https://www.myntra.com/mailers/shirts/roadster/roadster-women-beige-&-purple-floral-printed-casual-shirt/36239707/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(594),
        hotspot: { x: 0.47, y: 0.26 },
        images: [
          '2025/AUGUST/5/U80f6JTA_b0eb5809bac848419ad09b6429b407fa.jpg',
          '2025/AUGUST/5/VAhWpKLC_4a3cccb408cf47f1b65ce9c02152a596.jpg',
          '2025/AUGUST/5/TRQiHokW_7e0ef08009c84c2e98c461bad3702a5e.jpg',
          '2025/AUGUST/5/H9KWv25u_3b8327ccb666444d8006c34811e56d69.jpg',
          '2025/AUGUST/5/H0iw2wRD_b88903be754d41c4a2f61a678124508a.jpg',
        ],
      },
      {
        id: 'my-27917610',
        label: 'Lavender Knee-Length Pencil Skirt',
        brand: 'DressBerry',
        kind: 'bottom',
        colour: 'pink',
        merchant: 'myntra',
        externalId: '27917610',
        url: 'https://www.myntra.com/mailers/skirts/dressberry/dressberry-lavender-knee-length-pencil-skirt/27917610/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(233),
        hotspot: { x: 0.45, y: 0.52 },
        images: [
          '2026/JULY/17/oC3rZVqA_90c2ff6ea8534ed59e994b47f3a5132c.jpg',
          '2026/JULY/17/2d6HYCVm_2a33bb4f8b9b43bfa63db592aa41a00f.jpg',
          '2026/JULY/17/iCsYh0HJ_85538ffb310544878a873ca458b256f5.jpg',
          '2026/JULY/17/SbddLFfH_fc17dc7ad1a74d3caad479e38f82fb3c.jpg',
          '2026/JULY/17/t3h6LIy1_42b8dc0244d7420696e16fb5ade374c8.jpg',
        ],
      },
      {
        id: 'my-22362692',
        label: 'Pointed-Toe Slip-On Pumps',
        brand: 'Bata',
        kind: 'shoes',
        colour: 'pink',
        merchant: 'myntra',
        externalId: '22362692',
        url: 'https://www.myntra.com/mailers/heels/bata/bata-women-pointed-toe-slip-on-pumps/22362692/buy',
        linkState: 'approved',
        match: 'similar',
        offer: seen(1619),
        hotspot: { x: 0.42, y: 0.9 },
        images: [
          '22362692/2023/3/17/0197c185-f96c-49cf-aec7-673856dc845e1679022609257BataWomenPurplePUSlip-OnSneakers1.jpg',
          '22362692/2023/3/17/49fcbf5d-62d1-472e-b73f-4b05e5c6ee271679022609205BataWomenPurplePUSlip-OnSneakers2.jpg',
          '22362692/2023/3/17/94ce3716-3993-4831-b495-bed13f6ed1931679022609242BataWomenPurplePUSlip-OnSneakers3.jpg',
          '22362692/2023/3/17/b2cad8d9-6dcd-423c-80e6-38cf444051281679022609272BataWomenPurplePUSlip-OnSneakers4.jpg',
          '22362692/2023/3/17/f095b7bd-72c5-48a0-835e-4e30a29b66701679022609287BataWomenPurplePUSlip-OnSneakers5.jpg',
        ],
      },
      {
        id: 'my-2278228',
        label: 'Mauve Analogue Watch',
        brand: 'DressBerry',
        kind: 'accessory',
        colour: 'pink',
        merchant: 'myntra',
        externalId: '2278228',
        url: 'https://www.myntra.com/mailers/watches/dressberry/dressberry-women-mauve-analogue-watch/2278228/buy',
        linkState: 'approved',
        match: 'exact',
        offer: seen(744),
        hotspot: { x: 0.355, y: 0.365 },
        images: [
          '2278228/2022/4/19/2451411c-8346-4b8e-b228-e60351d536161650342959173-DressBerry-Women-Mauve-Analogue-Watch-1341650342959089-7.jpg',
          '2278228/2018/4/5/11522913267066-DressBerry-Women-Watches-7501522913266942-1.jpg',
          '2278228/2018/4/5/11522913267047-DressBerry-Women-Watches-7501522913266942-2.jpg',
          '2278228/2018/4/5/11522913267026-DressBerry-Women-Watches-7501522913266942-3.jpg',
          '2278228/2018/4/5/11522913267016-DressBerry-Women-Watches-7501522913266942-4.jpg',
        ],
      },
    ],
  },
];

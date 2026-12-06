/**
 * FIXTURE CATALOG — fictional products for local development and the public demo.
 * Product names, brands, IDs, prices and URLs are invented. URLs point at the
 * reserved `fixture.example` domain and are rejected by the live validator,
 * so this data cannot produce working links in production.
 *
 * Photos are real, used under the Unsplash License (see docs/media-rights.md).
 * They are demo placeholders: the linked products are NOT the items in the photos,
 * and must be replaced with original, rights-cleared photography before launch.
 */
import type { MerchantSlug } from '@/lib/affiliate/validate-url';
import type { Offer } from '@/lib/money';

export type GarmentKind = 'outer' | 'top' | 'bottom' | 'dress' | 'shoes' | 'bag' | 'accessory';
export type MatchKind = 'exact' | 'similar' | 'unverified';
export type Colour = 'black' | 'white' | 'grey' | 'blue' | 'green' | 'pink' | 'brown' | 'silver' | 'neutral' | 'multi';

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
  /** Normalized position on the 4:5 cropped photo. */
  hotspot: { x: number; y: number };
}

export interface FixturePhoto {
  /** Unsplash image path, e.g. `photo-1584273143981-41c073dfe8f8`. */
  path: string;
  photographer: string;
  profile: string; // Unsplash username
  sourceId: string; // Unsplash photo ID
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
};

export const COLLECTIONS: FixtureCollection[] = [
  { slug: 'workwear', title: 'Workwear', description: 'Tailoring that means business, Monday to Friday.' },
  {
    slug: 'petite-style',
    title: 'Petite',
    description: 'Proportion-friendly styling ideas. Fit varies by brand, so check the size guide on the retailer.',
  },
  { slug: 'occasion', title: 'Occasion', description: 'Dinners, sangeets and everything with a dress code.' },
  { slug: 'weekend', title: 'Weekend', description: 'Off-duty layers for brunch, errands and long walks.' },
  { slug: 'ethnic', title: 'Ethnic', description: 'Kurtas, co-ords and prints made for the everyday.' },
  { slug: 'beachwear', title: 'Beach', description: 'Sun, salt and breezy linens.' },
];

const fx = (merchant: MerchantSlug, id: string) => `https://fixture.example/${merchant}/product/${id}?ref=fixture-only`;

const FRESH = { observedAt: '2026-12-01T00:00:00Z', expiresAt: '2099-01-01T00:00:00Z' };
const EXPIRED = { observedAt: '2026-11-01T00:00:00Z', expiresAt: '2026-11-02T00:00:00Z' };

export const LOOKS: FixtureLook[] = [
  {
    code: 'OOTD-0001',
    slug: 'the-power-suit-001',
    title: 'The Power Suit',
    dek: 'Head-to-toe black tailoring, worn sharp.',
    description: 'A nipped-waist double-breasted blazer and razor-straight trousers. One colour, zero effort, maximum authority.',
    collections: ['workwear', 'occasion'],
    aiGenerated: false,
    publishedAt: '2026-12-07T03:30:00Z',
    state: 'published',
    photo: {
      path: 'photo-1584273143981-41c073dfe8f8',
      photographer: 'Nassim Boughazi',
      profile: 'nassim_boughazi',
      sourceId: 'dodzmVtjoKs',
    },
    items: [
      {
        id: 'fx-0001-1',
        label: 'Double-breasted black blazer',
        brand: 'Demo Label',
        kind: 'outer',
        colour: 'black',
        merchant: 'myntra',
        externalId: 'FX-MY-1001',
        url: fx('myntra', 'FX-MY-1001'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 249900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.47, y: 0.32 },
      },
      {
        id: 'fx-0001-2',
        label: 'Straight-leg suit trousers',
        brand: 'Demo Label',
        kind: 'bottom',
        colour: 'black',
        merchant: 'myntra',
        externalId: 'FX-MY-1002',
        url: fx('myntra', 'FX-MY-1002'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 189900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.37, y: 0.66 },
      },
      {
        id: 'fx-0001-3',
        label: 'Dove-grey top-handle bag',
        brand: 'Placeholder Bags',
        kind: 'bag',
        colour: 'grey',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00001',
        url: fx('amazon-in', 'FXAMZ00001'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 149900, displayAllowed: true, ...EXPIRED },
        hotspot: { x: 0.29, y: 0.74 },
      },
    ],
  },
  {
    code: 'OOTD-0002',
    slug: 'soft-tailoring-002',
    title: 'Soft Tailoring',
    dek: 'Ivory, denim and a cinched waist.',
    description: 'A boxy ivory jacket belted over wide-leg denim. Polished enough for the office, easy enough for the weekend.',
    collections: ['workwear', 'weekend'],
    aiGenerated: false,
    publishedAt: '2026-12-06T04:00:00Z',
    state: 'published',
    photo: { path: 'photo-1760551600982-d8ecd70b709f', photographer: 'amin naderloei', profile: 'aminnaderloei', sourceId: 'zjVZxNW9CbE' },
    items: [
      {
        id: 'fx-0002-1',
        label: 'Ivory boxy jacket',
        brand: 'Sample & Co',
        kind: 'outer',
        colour: 'white',
        merchant: 'myntra',
        externalId: 'FX-MY-2001',
        url: fx('myntra', 'FX-MY-2001'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 279900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.42, y: 0.44 },
      },
      {
        id: 'fx-0002-2',
        label: 'Brown leather waist belt',
        brand: 'Placeholder Bags',
        kind: 'accessory',
        colour: 'brown',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00002',
        url: fx('amazon-in', 'FXAMZ00002'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 59900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.5, y: 0.505 },
      },
      {
        id: 'fx-0002-3',
        label: 'Light-wash wide-leg jeans',
        brand: 'Demo Denim',
        kind: 'bottom',
        colour: 'blue',
        merchant: 'myntra',
        externalId: 'FX-MY-2002',
        url: fx('myntra', 'FX-MY-2002'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 179900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.52, y: 0.78 },
      },
      {
        id: 'fx-0002-4',
        label: 'Tinted round sunglasses',
        brand: 'Sample Optics',
        kind: 'accessory',
        colour: 'brown',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00003',
        url: fx('amazon-in', 'FXAMZ00003'),
        linkState: 'pending',
        match: 'unverified',
        hotspot: { x: 0.47, y: 0.26 },
      },
    ],
  },
  {
    code: 'OOTD-0003',
    slug: 'navy-off-duty-003',
    title: 'Navy, Off Duty',
    dek: 'An oversized blazer over a slip mini.',
    description: 'Borrowed-from-the-boys navy tailoring thrown over a black slip dress. Add tinted shades and walk like you mean it.',
    collections: ['weekend', 'petite-style'],
    aiGenerated: false,
    publishedAt: '2026-12-05T05:00:00Z',
    state: 'published',
    photo: {
      path: 'photo-1762343285592-b298b78b3574',
      photographer: 'Zulfugar Karimov',
      profile: 'zulfugarkarimov',
      sourceId: '2hG5wMQTpvU',
    },
    items: [
      {
        id: 'fx-0003-1',
        label: 'Oversized navy blazer',
        brand: 'Demo Label',
        kind: 'outer',
        colour: 'blue',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00004',
        url: fx('amazon-in', 'FXAMZ00004'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 219900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.47, y: 0.6 },
      },
      {
        id: 'fx-0003-2',
        label: 'Black satin slip mini dress',
        brand: 'Sample & Co',
        kind: 'dress',
        colour: 'black',
        merchant: 'myntra',
        externalId: 'FX-MY-3001',
        url: fx('myntra', 'FX-MY-3001'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 149900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.6, y: 0.86 },
      },
      {
        id: 'fx-0003-3',
        label: 'Rose-tint cat-eye sunglasses',
        brand: 'Sample Optics',
        kind: 'accessory',
        colour: 'pink',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00005',
        url: fx('amazon-in', 'FXAMZ00005'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 79900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.6, y: 0.21 },
      },
    ],
  },
  {
    code: 'OOTD-0004',
    slug: 'ikat-coord-004',
    title: 'The Ikat Co-ord',
    dek: 'One print, top to toe.',
    description: 'A relaxed printed shirt and matching wide trousers. The easiest way to look put-together before your first chai.',
    collections: ['ethnic', 'weekend'],
    aiGenerated: false,
    publishedAt: '2026-12-04T05:30:00Z',
    state: 'published',
    photo: { path: 'photo-1769063382610-6be8acb7552f', photographer: 'IMANA', profile: 'imanaindia', sourceId: 'rb88kBS82TU' },
    items: [
      {
        id: 'fx-0004-1',
        label: 'Ikat-print relaxed shirt',
        brand: 'Demo Ethnic',
        kind: 'top',
        colour: 'multi',
        merchant: 'myntra',
        externalId: 'FX-MY-4001',
        url: fx('myntra', 'FX-MY-4001'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 129900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.5, y: 0.42 },
      },
      {
        id: 'fx-0004-2',
        label: 'Matching wide-leg trousers',
        brand: 'Demo Ethnic',
        kind: 'bottom',
        colour: 'multi',
        merchant: 'myntra',
        externalId: 'FX-MY-4002',
        url: fx('myntra', 'FX-MY-4002'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 119900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.45, y: 0.8 },
      },
    ],
  },
  {
    code: 'OOTD-0005',
    slug: 'mulmul-morning-005',
    title: 'Mulmul Morning',
    dek: 'Soft cotton, hand-block florals.',
    description: 'A flowing A-line kurta in ivory mulmul with slim pants and stacked silver bangles. Festive without trying.',
    collections: ['ethnic', 'occasion'],
    aiGenerated: false,
    publishedAt: '2026-12-03T06:00:00Z',
    state: 'published',
    photo: { path: 'photo-1752653425039-cf1ff22d61bc', photographer: 'Shahenaz India', profile: 'shahenazindia', sourceId: 'BnYctNPLV20' },
    items: [
      {
        id: 'fx-0005-1',
        label: 'Ivory floral A-line kurta',
        brand: 'Demo Ethnic',
        kind: 'top',
        colour: 'white',
        merchant: 'myntra',
        externalId: 'FX-MY-5001',
        url: fx('myntra', 'FX-MY-5001'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 159900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.56, y: 0.6 },
      },
      {
        id: 'fx-0005-2',
        label: 'Slim cotton pants',
        brand: 'Demo Ethnic',
        kind: 'bottom',
        colour: 'white',
        merchant: 'myntra',
        externalId: 'FX-MY-5002',
        url: fx('myntra', 'FX-MY-5002'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 69900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.47, y: 0.93 },
      },
      {
        id: 'fx-0005-3',
        label: 'Stacked silver bangles',
        brand: 'Sample Jewels',
        kind: 'accessory',
        colour: 'silver',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00006',
        url: fx('amazon-in', 'FXAMZ00006'),
        linkState: 'disabled',
        match: 'unverified',
        hotspot: { x: 0.5, y: 0.42 },
      },
    ],
  },
  {
    code: 'OOTD-0006',
    slug: 'harbour-stripe-006',
    title: 'Harbour Stripe',
    dek: 'A belted shirt dress and a sea breeze.',
    description: 'Candy-stripe green cotton, a tan bucket bag and clean white sneakers. Made for long walks by the water.',
    collections: ['weekend', 'beachwear'],
    aiGenerated: false,
    publishedAt: '2026-12-02T04:30:00Z',
    state: 'published',
    photo: { path: 'photo-1784385425150-3129369243ca', photographer: 'Laura Chouette', profile: 'laurachouette', sourceId: '9AQuah3YvbA' },
    items: [
      {
        id: 'fx-0006-1',
        label: 'Green stripe belted shirt dress',
        brand: 'Sample & Co',
        kind: 'dress',
        colour: 'green',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00007',
        url: fx('amazon-in', 'FXAMZ00007'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 199900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.55, y: 0.45 },
      },
      {
        id: 'fx-0006-2',
        label: 'Black cat-eye sunglasses',
        brand: 'Sample Optics',
        kind: 'accessory',
        colour: 'black',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00008',
        url: fx('amazon-in', 'FXAMZ00008'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 69900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.46, y: 0.16 },
      },
      {
        id: 'fx-0006-3',
        label: 'Tan leather bucket bag',
        brand: 'Placeholder Bags',
        kind: 'bag',
        colour: 'brown',
        merchant: 'myntra',
        externalId: 'FX-MY-6001',
        url: fx('myntra', 'FX-MY-6001'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 239900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.86, y: 0.84 },
      },
      {
        id: 'fx-0006-4',
        label: 'White leather sneakers',
        brand: 'Demo Kicks',
        kind: 'shoes',
        colour: 'white',
        merchant: 'myntra',
        externalId: 'FX-MY-6002',
        url: fx('myntra', 'FX-MY-6002'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 299900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.72, y: 0.94 },
      },
    ],
  },
  {
    code: 'OOTD-0007',
    slug: 'after-dark-007',
    title: 'After Dark',
    dek: 'Black satin, thigh-high slit.',
    description: 'A liquid satin slip gown with a daring slit and barely-there heels. Nothing else required.',
    collections: ['occasion'],
    aiGenerated: false,
    publishedAt: '2026-12-01T13:00:00Z',
    state: 'published',
    photo: { path: 'photo-1623580674393-edf6eb7090f8', photographer: 'Knight Duong', profile: 'knightduong', sourceId: '77iyep3uIjg' },
    items: [
      {
        id: 'fx-0007-1',
        label: 'Black satin slip gown',
        brand: 'Demo Label',
        kind: 'dress',
        colour: 'black',
        merchant: 'myntra',
        externalId: 'FX-MY-7001',
        url: fx('myntra', 'FX-MY-7001'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 349900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.52, y: 0.35 },
      },
      {
        id: 'fx-0007-2',
        label: 'Barely-there strappy heels',
        brand: 'Demo Kicks',
        kind: 'shoes',
        colour: 'neutral',
        merchant: 'myntra',
        externalId: 'FX-MY-7002',
        url: fx('myntra', 'FX-MY-7002'),
        linkState: 'pending',
        match: 'unverified',
        hotspot: { x: 0.47, y: 0.94 },
      },
    ],
  },
  {
    code: 'OOTD-0008',
    slug: 'shoreline-linen-008',
    title: 'Shoreline Linen',
    dek: 'White maxi, earthy layers.',
    description: 'A billowing white maxi under a longline striped gilet, grounded with leather sandals. Pack it for Goa.',
    collections: ['beachwear'],
    aiGenerated: false,
    publishedAt: '2026-11-30T04:00:00Z',
    state: 'published',
    photo: { path: 'photo-1683362977975-74547590b3a9', photographer: 'amir maleky', profile: 'amirmaleky', sourceId: 's8hBnMCyogs' },
    items: [
      {
        id: 'fx-0008-1',
        label: 'White cotton maxi dress',
        brand: 'Sample & Co',
        kind: 'dress',
        colour: 'white',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00009',
        url: fx('amazon-in', 'FXAMZ00009'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 169900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.58, y: 0.6 },
      },
      {
        id: 'fx-0008-2',
        label: 'Striped longline gilet',
        brand: 'Demo Label',
        kind: 'outer',
        colour: 'brown',
        merchant: 'myntra',
        externalId: 'FX-MY-8001',
        url: fx('myntra', 'FX-MY-8001'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 189900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.4, y: 0.62 },
      },
      {
        id: 'fx-0008-3',
        label: 'Leather strap sandals',
        brand: 'Demo Kicks',
        kind: 'shoes',
        colour: 'brown',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00010',
        url: fx('amazon-in', 'FXAMZ00010'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 99900, displayAllowed: true, ...FRESH },
        hotspot: { x: 0.36, y: 0.94 },
      },
    ],
  },
  {
    code: 'OOTD-0009',
    slug: 'draft-not-public-009',
    title: 'Unpublished Draft',
    dek: 'Must never appear.',
    description: 'This draft must never appear on public pages.',
    collections: ['workwear'],
    aiGenerated: false,
    publishedAt: '2026-12-07T05:00:00Z',
    state: 'draft',
    photo: { path: 'photo-1584273143981-41c073dfe8f8', photographer: 'n/a', profile: 'n/a', sourceId: 'n/a' },
    items: [],
  },
];

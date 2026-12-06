/**
 * FIXTURE CATALOG — fictional looks and products for local development.
 * Every brand, product ID, URL and price here is invented. URLs point at the
 * reserved `fixture.example` domain and are rejected by the live validator,
 * so this data cannot produce working links in production.
 */
import type { MerchantSlug } from '@/lib/affiliate/validate-url';
import type { Offer } from '@/lib/money';

export type GarmentKind = 'outer' | 'top' | 'bottom' | 'dress' | 'shoes' | 'bag' | 'accessory';
export type MatchKind = 'exact' | 'similar' | 'unverified';

export interface FixtureItem {
  id: string;
  label: string;
  brand: string;
  kind: GarmentKind;
  color: string; // hex, used by fixture art
  merchant: MerchantSlug;
  externalId: string;
  url: string;
  linkState: 'approved' | 'pending' | 'disabled';
  match: MatchKind;
  offer?: Offer;
  /** Override the default anchor for this garment kind. */
  hotspot?: { x: number; y: number };
}

export interface FixtureLook {
  code: string;
  slug: string;
  title: string;
  description: string;
  collections: string[];
  aiGenerated: boolean;
  publishedAt: string; // ISO UTC
  state: 'published' | 'draft' | 'archived';
  palette: [string, string]; // background gradient for fixture art
  skin: string;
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
  { slug: 'workwear', title: 'Workwear', description: 'Sharp, easy pieces for the office week.' },
  {
    slug: 'petite-style',
    title: 'Petite style',
    description: 'Proportion-friendly styling ideas. Fit varies by brand, so check the size guide on the retailer.',
  },
  { slug: 'occasion', title: 'Occasion', description: 'Dinners, sangeets and everything with a dress code.' },
  { slug: 'weekend', title: 'Weekend', description: 'Off-duty layers for brunch and errands.' },
  { slug: 'ethnic', title: 'Ethnic', description: 'Kurtas, co-ords and festive edits.' },
  { slug: 'beachwear', title: 'Beachwear', description: 'Sun, sand and breezy linens.' },
];

const fx = (merchant: MerchantSlug, id: string) => `https://fixture.example/${merchant}/product/${id}?ref=fixture-only`;

const LONG_AGO = '2026-11-01T00:00:00Z';

export const LOOKS: FixtureLook[] = [
  {
    code: 'OOTD-0001',
    slug: 'office-edit-001',
    title: 'The Office Edit',
    description: 'A camel blazer over a crisp ivory shirt, with wide-leg trousers that work from desk to dinner.',
    collections: ['workwear', 'petite-style'],
    aiGenerated: true,
    publishedAt: '2026-12-05T04:30:00Z',
    state: 'published',
    palette: ['#EFE6DA', '#D8BE9B'],
    skin: '#C58C6B',
    items: [
      {
        id: 'fx-0001-1',
        label: 'Camel single-breasted blazer',
        brand: 'Demo Label',
        kind: 'outer',
        color: '#B08457',
        merchant: 'myntra',
        externalId: 'FX-MY-1001',
        url: fx('myntra', 'FX-MY-1001'),
        linkState: 'approved',
        match: 'exact',
      },
      {
        id: 'fx-0001-2',
        label: 'Ivory poplin shirt',
        brand: 'Sample & Co',
        kind: 'top',
        color: '#F7F2EA',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00001',
        url: fx('amazon-in', 'FXAMZ00001'),
        linkState: 'approved',
        match: 'similar',
      },
      {
        id: 'fx-0001-3',
        label: 'Charcoal wide-leg trousers',
        brand: 'Demo Label',
        kind: 'bottom',
        color: '#3D3A3A',
        merchant: 'myntra',
        externalId: 'FX-MY-1002',
        url: fx('myntra', 'FX-MY-1002'),
        linkState: 'approved',
        match: 'exact',
        offer: { pricePaise: 189900, displayAllowed: true, observedAt: '2026-12-01T00:00:00Z', expiresAt: '2099-01-01T00:00:00Z' },
      },
      {
        id: 'fx-0001-4',
        label: 'Tan structured tote',
        brand: 'Placeholder Bags',
        kind: 'bag',
        color: '#8A5A3C',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00002',
        url: fx('amazon-in', 'FXAMZ00002'),
        linkState: 'approved',
        match: 'similar',
        offer: { pricePaise: 149900, displayAllowed: true, observedAt: LONG_AGO, expiresAt: '2026-11-02T00:00:00Z' },
      },
    ],
  },
  {
    code: 'OOTD-0002',
    slug: 'sunday-brunch-002',
    title: 'Sunday Brunch',
    description: 'A rose midi dress, white sneakers and a woven crossbody for slow weekend plans.',
    collections: ['weekend', 'petite-style'],
    aiGenerated: true,
    publishedAt: '2026-12-04T05:00:00Z',
    state: 'published',
    palette: ['#F6E9E6', '#C99194'],
    skin: '#A86F55',
    items: [
      {
        id: 'fx-0002-1',
        label: 'Rose tiered midi dress',
        brand: 'Sample & Co',
        kind: 'dress',
        color: '#C97B82',
        merchant: 'myntra',
        externalId: 'FX-MY-2001',
        url: fx('myntra', 'FX-MY-2001'),
        linkState: 'approved',
        match: 'exact',
      },
      {
        id: 'fx-0002-2',
        label: 'White court sneakers',
        brand: 'Demo Kicks',
        kind: 'shoes',
        color: '#FFFFFF',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00003',
        url: fx('amazon-in', 'FXAMZ00003'),
        linkState: 'approved',
        match: 'similar',
      },
      {
        id: 'fx-0002-3',
        label: 'Woven straw crossbody',
        brand: 'Placeholder Bags',
        kind: 'bag',
        color: '#D2B48C',
        merchant: 'myntra',
        externalId: 'FX-MY-2002',
        url: fx('myntra', 'FX-MY-2002'),
        linkState: 'approved',
        match: 'similar',
      },
    ],
  },
  {
    code: 'OOTD-0003',
    slug: 'festive-kurta-003',
    title: 'Festive Kurta Set',
    description: 'An emerald straight kurta with gold-trim palazzos and statement jhumkas.',
    collections: ['ethnic', 'occasion'],
    aiGenerated: true,
    publishedAt: '2026-12-03T06:00:00Z',
    state: 'published',
    palette: ['#EAF0EA', '#9DB8A6'],
    skin: '#8D5A40',
    items: [
      {
        id: 'fx-0003-1',
        label: 'Emerald straight kurta',
        brand: 'Demo Ethnic',
        kind: 'top',
        color: '#1F6F54',
        merchant: 'myntra',
        externalId: 'FX-MY-3001',
        url: fx('myntra', 'FX-MY-3001'),
        linkState: 'approved',
        match: 'exact',
      },
      {
        id: 'fx-0003-2',
        label: 'Ivory palazzos with gold trim',
        brand: 'Demo Ethnic',
        kind: 'bottom',
        color: '#F3EBDD',
        merchant: 'myntra',
        externalId: 'FX-MY-3002',
        url: fx('myntra', 'FX-MY-3002'),
        linkState: 'approved',
        match: 'exact',
      },
      {
        id: 'fx-0003-3',
        label: 'Gold-tone jhumka earrings',
        brand: 'Sample Jewels',
        kind: 'accessory',
        color: '#C9A227',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00004',
        url: fx('amazon-in', 'FXAMZ00004'),
        linkState: 'approved',
        match: 'similar',
      },
      {
        id: 'fx-0003-4',
        label: 'Embellished juttis',
        brand: 'Demo Kicks',
        kind: 'shoes',
        color: '#B8860B',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00005',
        url: fx('amazon-in', 'FXAMZ00005'),
        linkState: 'disabled',
        match: 'unverified',
      },
    ],
  },
  {
    code: 'OOTD-0004',
    slug: 'linen-getaway-004',
    title: 'Linen Getaway',
    description: 'Sand linen shirt, white shorts-length skirt and a wide-brim hat for beach days.',
    collections: ['beachwear', 'weekend'],
    aiGenerated: true,
    publishedAt: '2026-12-02T03:30:00Z',
    state: 'published',
    palette: ['#EEF3F5', '#A9C6CF'],
    skin: '#B07A5A',
    items: [
      {
        id: 'fx-0004-1',
        label: 'Sand relaxed linen shirt',
        brand: 'Sample & Co',
        kind: 'top',
        color: '#D9C7A7',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00006',
        url: fx('amazon-in', 'FXAMZ00006'),
        linkState: 'approved',
        match: 'exact',
      },
      {
        id: 'fx-0004-2',
        label: 'White mini skirt',
        brand: 'Demo Label',
        kind: 'bottom',
        color: '#FBFBF8',
        merchant: 'myntra',
        externalId: 'FX-MY-4001',
        url: fx('myntra', 'FX-MY-4001'),
        linkState: 'approved',
        match: 'similar',
      },
      {
        id: 'fx-0004-3',
        label: 'Wide-brim straw hat',
        brand: 'Placeholder Bags',
        kind: 'accessory',
        hotspot: { x: 0.5, y: 0.1 },
        color: '#C8A96E',
        merchant: 'myntra',
        externalId: 'FX-MY-4002',
        url: fx('myntra', 'FX-MY-4002'),
        linkState: 'approved',
        match: 'similar',
      },
      {
        id: 'fx-0004-4',
        label: 'Tan flat sandals',
        brand: 'Demo Kicks',
        kind: 'shoes',
        color: '#9C6B43',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00007',
        url: fx('amazon-in', 'FXAMZ00007'),
        linkState: 'approved',
        match: 'exact',
      },
    ],
  },
  {
    code: 'OOTD-0005',
    slug: 'cocktail-hour-005',
    title: 'Cocktail Hour',
    description: 'A black slip dress, metallic clutch and strappy heels. Simple and polished.',
    collections: ['occasion'],
    aiGenerated: true,
    publishedAt: '2026-12-01T13:00:00Z',
    state: 'published',
    palette: ['#EDE7EF', '#49352F'],
    skin: '#C08A68',
    items: [
      {
        id: 'fx-0005-1',
        label: 'Black satin slip dress',
        brand: 'Demo Label',
        kind: 'dress',
        color: '#1E1B1B',
        merchant: 'myntra',
        externalId: 'FX-MY-5001',
        url: fx('myntra', 'FX-MY-5001'),
        linkState: 'approved',
        match: 'exact',
      },
      {
        id: 'fx-0005-2',
        label: 'Silver box clutch',
        brand: 'Placeholder Bags',
        kind: 'bag',
        color: '#C0C0C8',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00008',
        url: fx('amazon-in', 'FXAMZ00008'),
        linkState: 'approved',
        match: 'similar',
      },
      {
        id: 'fx-0005-3',
        label: 'Strappy block heels',
        brand: 'Demo Kicks',
        kind: 'shoes',
        color: '#2B2B2B',
        merchant: 'myntra',
        externalId: 'FX-MY-5002',
        url: fx('myntra', 'FX-MY-5002'),
        linkState: 'pending',
        match: 'unverified',
      },
    ],
  },
  {
    code: 'OOTD-0006',
    slug: 'monday-knit-006',
    title: 'Monday Knit',
    description: 'A soft oatmeal knit tucked into a pleated skirt, finished with loafers.',
    collections: ['workwear'],
    aiGenerated: true,
    publishedAt: '2026-11-30T04:00:00Z',
    state: 'published',
    palette: ['#F4EFE8', '#C9B79C'],
    skin: '#9E6A4E',
    items: [
      {
        id: 'fx-0006-1',
        label: 'Oatmeal fine-knit sweater',
        brand: 'Sample & Co',
        kind: 'top',
        color: '#D8C8AE',
        merchant: 'amazon-in',
        externalId: 'FXAMZ00009',
        url: fx('amazon-in', 'FXAMZ00009'),
        linkState: 'approved',
        match: 'exact',
      },
      {
        id: 'fx-0006-2',
        label: 'Brown pleated midi skirt',
        brand: 'Demo Label',
        kind: 'bottom',
        color: '#6B4A35',
        merchant: 'myntra',
        externalId: 'FX-MY-6001',
        url: fx('myntra', 'FX-MY-6001'),
        linkState: 'approved',
        match: 'similar',
      },
      {
        id: 'fx-0006-3',
        label: 'Black penny loafers',
        brand: 'Demo Kicks',
        kind: 'shoes',
        color: '#1F1A17',
        merchant: 'myntra',
        externalId: 'FX-MY-6002',
        url: fx('myntra', 'FX-MY-6002'),
        linkState: 'approved',
        match: 'exact',
      },
    ],
  },
  {
    code: 'OOTD-0007',
    slug: 'draft-not-public-007',
    title: 'Unpublished Draft',
    description: 'This draft must never appear on public pages.',
    collections: ['workwear'],
    aiGenerated: false,
    publishedAt: '2026-12-06T00:00:00Z',
    state: 'draft',
    palette: ['#FFFFFF', '#000000'],
    skin: '#C58C6B',
    items: [],
  },
];

/** Normalized hotspot anchor per garment kind, matching the fixture art layout. */
export const KIND_ANCHOR: Record<GarmentKind, { x: number; y: number }> = {
  outer: { x: 0.36, y: 0.38 },
  top: { x: 0.5, y: 0.34 },
  bottom: { x: 0.5, y: 0.66 },
  dress: { x: 0.5, y: 0.5 },
  shoes: { x: 0.45, y: 0.867 },
  bag: { x: 0.74, y: 0.6 },
  accessory: { x: 0.555, y: 0.17 },
};

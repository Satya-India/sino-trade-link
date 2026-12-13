import { WHOLESALE_MARKETS, NICHE_MARKETS } from './markets';

export interface DistrictHub {
  slug: string;
  districtId: string;
  name: string;
  chineseName: string;
  locationNote: string;
  boothScale: string;
  headline: string;
  description: string;
  primarySectors: string[];
  floors: { level: string; categories: string[] }[];
  buyerGuidance: string[];
  accentColor: string;
}

const byMarketId = (id: string) => WHOLESALE_MARKETS.find((m) => m.id === id);
const prodNiche = NICHE_MARKETS.find((m) => m.id === 'production-materials');

export const DISTRICT_HUBS: DistrictHub[] = [
  {
    slug: 'futian-district-1',
    districtId: '1',
    name: 'Yiwu Futian District 1',
    chineseName: byMarketId('district-1')?.chineseName || '国际商贸城一区',
    locationNote: 'Yiwu International Trade City, District 1 (Floors 1F–4F)',
    boothScale: byMarketId('district-1')?.boothCount || '9,000+ Booths',
    headline: 'Yiwu Futian District 1 Suppliers — Toys, Plush, Artificial Flowers & Jewelry',
    description:
      byMarketId('district-1')?.description ||
      'Primary sourcing hub for plush toys, plastic/RC toys, artificial flowers, fashion jewelry, hair ornaments, and seasonal festival crafts.',
    primarySectors: ['Plush Toys', 'RC & Educational Toys', 'Artificial Flowers', 'Fashion Jewelry', 'Hair Ornaments', 'Festival Crafts'],
    floors: (byMarketId('district-1')?.floors || []).map((f) => ({ level: `Floor ${f.floor}`, categories: f.categories })),
    buyerGuidance: [
      'Confirm EN71, ASTM F963, and CPSIA testing documentation directly with suppliers when importing children’s toys.',
      'Consolidate small-carton samples across multiple District 1 booths before booking sea LCL or air freight.',
      'Request written EXW Yiwu or FOB Ningbo terms, inner-box counts, and master carton CBM dimensions before deposit payment.',
    ],
    accentColor: 'from-blue-600 to-indigo-700',
  },
  {
    slug: 'futian-district-2',
    districtId: '2',
    name: 'Yiwu Futian District 2',
    chineseName: byMarketId('district-2')?.chineseName || '国际商贸城二区',
    locationNote: 'Yiwu International Trade City, District 2 (Floors 1F–5F)',
    boothScale: byMarketId('district-2')?.boothCount || '10,000+ Booths',
    headline: 'Yiwu Futian District 2 Suppliers — Hardware Tools, Locks, Bags, Kitchen & Appliances',
    description:
      byMarketId('district-2')?.description ||
      'Core wholesale complex for suitcases and bags, hardware tools, locks, electrical supplies, watches/clocks, kitchenware, and small home appliances.',
    primarySectors: ['Hardware Tools & Locks', 'Kitchenware & Cookware', 'Luggage & Backpacks', 'Small Home Appliances', 'Watches & Clocks', 'Electrical Supplies'],
    floors: (byMarketId('district-2')?.floors || []).map((f) => ({ level: `Floor ${f.floor}`, categories: f.categories })),
    buyerGuidance: [
      'Specify destination voltage/plug requirements (CE, UL/ETL, SASO/SABER) on all small appliances and electrical items.',
      'Request steel-grade and coating thickness specifications for hand tools, locks, and stainless cookware.',
      'Use HS-code and DG checks early for lithium-battery electronics or pressurized items before arranging export booking.',
    ],
    accentColor: 'from-amber-600 to-orange-700',
  },
  {
    slug: 'futian-district-3',
    districtId: '3',
    name: 'Yiwu Futian District 3',
    chineseName: byMarketId('district-3')?.chineseName || '国际商贸城三区',
    locationNote: 'Yiwu International Trade City, District 3 (Floors 1F–5F)',
    boothScale: byMarketId('district-3')?.boothCount || '7,000+ Booths',
    headline: 'Yiwu Futian District 3 Suppliers — Stationery, Office, Sports Goods, Eyewear & Beauty',
    description:
      byMarketId('district-3')?.description ||
      'High-density sourcing center for pens, school stationery, office supplies, sporting goods, eyewear frames, and cosmetic/nail tools.',
    primarySectors: ['Stationery & Office', 'Sports & Outdoor Gear', 'Cosmetics & Beauty Tools', 'Eyewear & Sunglasses', 'Gift & Paper Packaging'],
    floors: (byMarketId('district-3')?.floors || []).map((f) => ({ level: `Floor ${f.floor}`, categories: f.categories })),
    buyerGuidance: [
      'Request MSDS documentation and destination cosmetic/optical compliance certificates where applicable.',
      'Confirm logo imprinting MOQs, Pantone color tolerances, and blister/retail box options for stationery and sports SKUs.',
      'Arrange third-party pre-shipment inspection prior to balance payment for bulk custom-printed runs.',
    ],
    accentColor: 'from-emerald-600 to-teal-700',
  },
  {
    slug: 'futian-district-4',
    districtId: '4',
    name: 'Yiwu Futian District 4',
    chineseName: byMarketId('district-4')?.chineseName || '国际商贸城四区',
    locationNote: 'Yiwu International Trade City, District 4 (Floors 1F–5F)',
    boothScale: byMarketId('district-4')?.boothCount || '16,000+ Booths',
    headline: 'Yiwu Futian District 4 Suppliers — Socks, Footwear, Daily Necessities, Scarves & Hats',
    description:
      byMarketId('district-4')?.description ||
      'Largest single building in Futian Trade City covering socks and hosiery, household daily necessities, footwear, gloves, hats, underwear, and belts.',
    primarySectors: ['Socks & Hosiery', 'Footwear & Slippers', 'Daily Household Goods', 'Hats & Scarves', 'Belts & Accessories'],
    floors: (byMarketId('district-4')?.floors || []).map((f) => ({ level: `Floor ${f.floor}`, categories: f.categories })),
    buyerGuidance: [
      'Verify yarn composition, needle count, and size grading before confirming ready-stock or OEM hosiery/apparel orders.',
      'Check outsole bonding and EU/US size conversion charts across multi-size footwear cartons.',
      'Balance volumetric daily household goods with heavier hardware or footwear items when loading mixed LCL/FCL containers.',
    ],
    accentColor: 'from-rose-600 to-pink-700',
  },
  {
    slug: 'futian-district-5',
    districtId: '5',
    name: 'Yiwu Futian District 5',
    chineseName: byMarketId('district-5')?.chineseName || '国际商贸城五区',
    locationNote: 'Yiwu International Trade City, District 5 (Floors 1F–5F)',
    boothScale: byMarketId('district-5')?.boothCount || '7,000+ Booths',
    headline: 'Yiwu Futian District 5 Suppliers — Home Textiles, Bedding, Curtains, Auto & Pet Supplies',
    description:
      byMarketId('district-5')?.description ||
      'Specialized wholesale complex for bedding sets, blankets, curtain fabrics, hotel linens, auto accessories, pet supplies, and imported commodities.',
    primarySectors: ['Bedding & Blankets', 'Curtains & Fabrics', 'Home Living & Furniture', 'Auto Accessories', 'Pet Supplies'],
    floors: (byMarketId('district-5')?.floors || []).map((f) => ({ level: `Floor ${f.floor}`, categories: f.categories })),
    buyerGuidance: [
      'Verify exact fabric GSM weight, thread count, and regional bedding dimensions (Twin/Queen/King vs EU sizes).',
      'Ask suppliers about vacuum-compressed bale packing on pillows, blankets, and plush pet beds to save container CBM.',
      'Confirm OEM vehicle/part fitment tolerances on automotive accessories prior to bulk production.',
    ],
    accentColor: 'from-purple-600 to-violet-700',
  },
  {
    slug: 'huangyuan-clothing-market',
    districtId: '6',
    name: 'Yiwu Huangyuan Garment Market',
    chineseName: byMarketId('huangyuan')?.chineseName || '篁园服装市场',
    locationNote: 'No. 180 Jiangbin Middle Rd, Yiwu (Floors 1F–5F Apparel Zones)',
    boothScale: byMarketId('huangyuan')?.boothCount || '5,000+ Booths',
    headline: 'Yiwu Huangyuan Garment Market Suppliers — Denim Jeans, Menswear, Dresses & Kids Apparel',
    description:
      byMarketId('huangyuan')?.description ||
      'Dedicated multi-story apparel hub covering wholesale denim jeans, men’s jackets and shirts, women’s dresses, sleepwear, sportswear, and children’s clothing.',
    primarySectors: ['Denim & Jeans', "Men's & Women's Apparel", 'Sportswear & Pajamas', 'Kids Clothing'],
    floors: (byMarketId('huangyuan')?.floors || []).map((f) => ({ level: `Floor ${f.floor}`, categories: f.categories })),
    buyerGuidance: [
      'Always request garment spec sheets in centimeters (chest, waist, shoulder, length) rather than relying solely on S/M/L labels.',
      'Verify wash colorfastness, shrinkage rate, and fabric GSM before finalizing bulk fabric cutting.',
      'Confirm woven neck labels, care-content tags, and destination fiber-labeling compliance.',
    ],
    accentColor: 'from-cyan-600 to-blue-700',
  },
  {
    slug: 'production-materials-market',
    districtId: '7',
    name: 'Yiwu International Production Materials Market',
    chineseName: prodNiche?.chineseName || '国际生产资料市场',
    locationNote: prodNiche?.address || 'No. 1566 Xuefeng West Rd, Yiwu',
    boothScale: prodNiche?.scale || '520,000 m² Industrial Hub',
    headline: 'Yiwu Production Materials Market Suppliers — Packaging Machinery, Printing, Lighting & Leather',
    description:
      prodNiche?.focus ||
      'Industrial wholesale complex supplying packaging and printing machinery, commercial LED lighting, leather/textile raw materials, and workshop motors.',
    primarySectors: ['Printing & Packaging Machinery', 'Commercial LED Lighting', 'Raw Leather & Fabrics', 'Motors & Industrial Parts'],
    floors: (prodNiche?.floors || []).map((f) => ({ level: f.level, categories: f.items.split(', ') })),
    buyerGuidance: [
      'Confirm machine power specifications (single-phase vs 3-phase voltage/Hz), spare parts kit, and English operation manuals.',
      'Obtain CE/machinery safety documentation and export crating details (ISPM-15 treated wooden cases) before sea shipment.',
      'Arrange pre-shipment operational test videos and independent factory/machinery inspection before final settlement.',
    ],
    accentColor: 'from-slate-700 to-slate-900',
  },
];

export function getDistrictBySlug(slug: string): DistrictHub | undefined {
  return DISTRICT_HUBS.find((d) => d.slug === slug);
}

export function getDistrictById(districtId: string): DistrictHub | undefined {
  return DISTRICT_HUBS.find((d) => d.districtId === String(districtId));
}

export function getDistrictUrlById(districtId?: string | number | null): string {
  const match = getDistrictById(String(districtId || ''));
  return match ? `/district/${match.slug}` : '/directory';
}

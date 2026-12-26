import { ALGERIA_WILAYAS } from './wilayas';
import { Order, Product, Section, StoreSettings } from '../types';

export const DEFAULT_WILAYA_RATES: Record<string, { home: number; desk: number }> = Object.fromEntries(
  ALGERIA_WILAYAS.map((w) => [w.code, { home: w.defaultHome, desk: w.defaultDesk }])
);

export const INITIAL_SECTIONS: Section[] = [
  {
    id: 'sec-abayas',
    slug: 'abayas',
    name: {
      fr: 'Abayas Trench',
      ar: 'عبايات ترانش',
      en: 'Trench Abayas',
    },
    order: 1,
  },
  {
    id: 'sec-nouveautes',
    slug: 'nouveautes',
    name: {
      fr: 'Nouveautés',
      ar: 'وصل حديثاً',
      en: 'New Arrivals',
    },
    order: 2,
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-abaya-trench-signature',
    sectionId: 'sec-abayas',
    title: {
      fr: 'Abaya Trench Signature',
      ar: 'عباية ترانش سينيياتور',
      en: 'Signature Trench Abaya',
    },
    description: {
      fr: 'Abaya trench structurée coupe droite élégante, col tailleur contrasté, 3 boutons ton sur ton et poignets revers raffinés. Tissu fluide haute tenue, idéale pour un style chic et pudique au quotidien.',
      ar: 'عباية ترانش بتصميم أنيق وقصة مستقيمة، ياقة متباينة، 3 أزرار متناسقة وأكمام مطوية فاخرة. قماش انسيابي عالي الجودة لإطلالة محتشمة وراقية.',
      en: 'Tailored trench-cut abaya with crisp contrast notched lapels, three tonal front buttons, piped pockets, and wide turn-back cuffs. Structured drape crafted for effortless everyday elegance.',
    },
    priceDzd: 6800,
    oldPriceDzd: 7500,
    images: [
      '/images/abaya-marron.jpg',
      '/images/abaya-noir.jpg',
      '/images/abaya-model-noir.jpg',
      '/images/abaya-rack.jpg',
    ],
    colors: [
      { name: 'Marron Chocolat', hex: '#4A2E20', imageIndex: 0 },
      { name: 'Noir Classique', hex: '#1A1714', imageIndex: 1 },
    ],
    sizes: ['38', '40', '42', '44', '46'],
    inStock: true,
    featured: true,
    createdAt: Date.now(),
  },
];

export const INITIAL_SETTINGS: StoreSettings = {
  brandName: 'OZEN',
  tagline: 'CONFIDENCE. STYLE. QUALITY',
  whatsappPhone: '0795588216',
  instagramHandle: '@ozen.store.dz',
  instagramUrl: 'https://www.instagram.com/ozen.store.dz/',
  announcement: {
    fr: 'Livraison disponible 69 wilayas 🇩🇿 · Paiement à la livraison',
    ar: 'التوصيل متوفر لـ 69 ولاية 🇩🇿 · الدفع عند الاستلام',
    en: 'Delivery across 69 wilayas 🇩🇿 · Cash on Delivery',
  },
  heroEyebrow: {
    fr: 'COLLECTION SIGNATURE · ALGÉRIE',
    ar: 'تشكيلة التوقيع · الجزائر',
    en: 'SIGNATURE COLLECTION · ALGERIA',
  },
  heroTitle: {
    fr: "L'élégance, autrement.",
    ar: 'الأناقة المحتشمة، بأسلوب راقٍ.',
    en: 'Elegance, redefined.',
  },
  heroCta: {
    fr: 'Découvrir la collection',
    ar: 'اكتشفي المجموعة',
    en: 'Explore Collection',
  },
  heroImage: '/images/hero-banner.jpg',
  manifestoTitle: {
    fr: 'CONFIDENCE · STYLE · QUALITY',
    ar: 'ثقة · أناقة · جودة',
    en: 'CONFIDENCE · STYLE · QUALITY',
  },
  manifestoBody: {
    fr: 'Chaque pièce OZEN est pensée pour allier coupe moderne, pudeur et finitions soignées — livrée chez vous partout en Algérie.',
    ar: 'كل قطعة من OZEN مصممة لتجمع بين القصة العصرية، الاحتشام وجودة الخياطة — مع توصيل سريع إلى باب منزلك في جميع ولايات الجزائر.',
    en: 'Every OZEN piece blends structured tailoring, modesty, and refined finishing — delivered straight to your door across all 69 Algerian wilayas.',
  },
  wilayaRates: DEFAULT_WILAYA_RATES,
};

export const INITIAL_ORDERS: Order[] = [];

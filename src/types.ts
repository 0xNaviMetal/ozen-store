export type Language = 'fr' | 'ar' | 'en';

export interface LocalizedText {
  fr: string;
  ar: string;
  en: string;
}

export interface Section {
  id: string;
  slug: string;
  name: LocalizedText;
  order: number;
}

export interface ProductColor {
  name: string;
  hex: string;
  imageIndex?: number;
}

export interface Product {
  id: string;
  sectionId: string;
  title: LocalizedText;
  description: LocalizedText;
  priceDzd: number;
  oldPriceDzd?: number;
  images: string[];
  colors: ProductColor[];
  sizes: string[];
  inStock: boolean;
  featured?: boolean;
  createdAt: number;
}

export type DeliveryType = 'home' | 'desk';
export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  title: string;
  color: string;
  size: string;
  quantity: number;
  unitPriceDzd: number;
  image?: string;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  wilayaCode: string;
  wilayaName: string;
  commune: string;
  address?: string;
  deliveryType: DeliveryType;
  items: OrderItem[];
  subtotalDzd: number;
  deliveryFeeDzd: number;
  totalDzd: number;
  status: OrderStatus;
  notes?: string;
  createdAt: number;
}

export interface WilayaRate {
  code: string;
  nameFr: string;
  nameAr: string;
  homePriceDzd: number;
  deskPriceDzd: number;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  whatsappPhone: string;
  instagramHandle: string;
  instagramUrl: string;
  announcement: LocalizedText;
  heroEyebrow: LocalizedText;
  heroTitle: LocalizedText;
  heroCta: LocalizedText;
  heroImage: string;
  manifestoTitle: LocalizedText;
  manifestoBody: LocalizedText;
  wilayaRates: Record<string, { home: number; desk: number }>;
}

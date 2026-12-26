import {
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SECTIONS,
  INITIAL_SETTINGS,
} from '../data/initialStore';
import { Order, OrderStatus, Product, Section, StoreSettings } from '../types';

export const isCloudinaryConfigured = Boolean(
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME && import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
);

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export function sanitizeSafeUrl(raw: string, fallback = ''): string {
  const val = (raw || '').trim();
  if (!val) return fallback;
  if (val.startsWith('/')) return val;
  if (/^data:image\/(webp|png|jpeg|jpg|gif|avif);base64,[a-zA-Z0-9+/=]+$/.test(val)) {
    return val;
  }
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

const LS_FALLBACK = {
  sections: 'ozen_sections_v1',
  products: 'ozen_products_v1',
  orders: 'ozen_orders_v1',
  settings: 'ozen_settings_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore
  }
  return structuredClone(fallback);
}

function writeLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  const contentType = res.headers.get('Content-Type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('NO_CLOUD_API');
  }
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    const err = new Error(data.error || `HTTP_${res.status}`) as Error & { status?: number; body?: T };
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}

export async function fetchStoreData(): Promise<{
  sections: Section[];
  products: Product[];
  settings: StoreSettings;
  orders: Order[];
  cloudConnected: boolean;
}> {
  try {
    const store = await apiJson<{
      sections: Section[];
      products: Product[];
      settings: StoreSettings;
    }>('/api/store');
    let orders: Order[] = [];
    try {
      const ordRes = await apiJson<{ orders: Order[] }>('/api/admin/orders');
      orders = ordRes.orders;
    } catch {
      // Not logged in as admin — orders stay private on server
    }
    return {
      sections: store.sections,
      products: store.products,
      settings: { ...INITIAL_SETTINGS, ...store.settings },
      orders,
      cloudConnected: true,
    };
  } catch {
    return {
      sections: readLocal(LS_FALLBACK.sections, INITIAL_SECTIONS),
      products: readLocal(LS_FALLBACK.products, INITIAL_PRODUCTS),
      settings: readLocal(LS_FALLBACK.settings, INITIAL_SETTINGS),
      orders: readLocal(LS_FALLBACK.orders, INITIAL_ORDERS),
      cloudConnected: false,
    };
  }
}

export async function fetchAdminOrders(): Promise<Order[]> {
  try {
    const res = await apiJson<{ orders: Order[] }>('/api/admin/orders');
    return res.orders;
  } catch {
    return readLocal(LS_FALLBACK.orders, INITIAL_ORDERS);
  }
}

export async function checkAdminSession(): Promise<{ authenticated: boolean; email?: string }> {
  try {
    return await apiJson<{ authenticated: boolean; email?: string }>('/api/admin/session');
  } catch {
    return { authenticated: false };
  }
}

export async function adminSignIn(
  email: string,
  password: string
): Promise<{ status: 'ok' | 'invalid' | 'locked'; email?: string }> {
  try {
    const res = await apiJson<{ status: 'ok' | 'invalid' | 'locked'; email?: string }>(
      '/api/admin/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
    return res;
  } catch (err) {
    const typed = err as { body?: { status?: 'invalid' | 'locked' }; status?: number };
    if (typed.status === 429 || typed.body?.status === 'locked') return { status: 'locked' };
    return { status: 'invalid' };
  }
}

export async function adminResetPassword(params: {
  email: string;
  recoveryKey: string;
  newPassword: string;
}): Promise<'local_updated' | 'invalid_recovery' | 'locked'> {
  try {
    const res = await apiJson<{ status: 'local_updated' | 'invalid_recovery' | 'locked' }>(
      '/api/admin/reset-password',
      {
        method: 'POST',
        body: JSON.stringify(params),
      }
    );
    return res.status;
  } catch (err) {
    const typed = err as { body?: { status?: 'invalid_recovery' | 'locked' }; status?: number };
    if (typed.status === 429 || typed.body?.status === 'locked') return 'locked';
    return 'invalid_recovery';
  }
}

export async function adminSignOut(): Promise<void> {
  await apiJson('/api/admin/logout', { method: 'POST' }).catch(() => undefined);
}

export async function createOrder(order: Order): Promise<Order> {
  try {
    const res = await apiJson<{ ok: boolean; order: Order }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
    return res.order;
  } catch (err) {
    if (err instanceof Error && err.message === 'NO_CLOUD_API') {
      const list = readLocal<Order[]>(LS_FALLBACK.orders, INITIAL_ORDERS);
      list.unshift(order);
      writeLocal(LS_FALLBACK.orders, list);
      return order;
    }
    throw err;
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  try {
    await apiJson(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'NO_CLOUD_API') {
      const list = readLocal<Order[]>(LS_FALLBACK.orders, INITIAL_ORDERS).map((o) =>
        o.id === orderId ? { ...o, status } : o
      );
      writeLocal(LS_FALLBACK.orders, list);
      return;
    }
    throw err;
  }
}

export async function removeOrder(orderId: string): Promise<void> {
  try {
    await apiJson(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'NO_CLOUD_API') {
      const list = readLocal<Order[]>(LS_FALLBACK.orders, INITIAL_ORDERS).filter(
        (o) => o.id !== orderId
      );
      writeLocal(LS_FALLBACK.orders, list);
      return;
    }
    throw err;
  }
}

export async function saveProduct(product: Product): Promise<Product> {
  const safeProduct: Product = {
    ...product,
    images: product.images.map((u) => sanitizeSafeUrl(u, '/images/abaya-marron.jpg')),
  };
  try {
    const res = await apiJson<{ ok: boolean; product: Product }>(
      `/api/admin/products/${encodeURIComponent(safeProduct.id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(safeProduct),
      }
    );
    return res.product;
  } catch (err) {
    if (err instanceof Error && err.message === 'NO_CLOUD_API') {
      const list = readLocal<Product[]>(LS_FALLBACK.products, INITIAL_PRODUCTS);
      const idx = list.findIndex((p) => p.id === safeProduct.id);
      if (idx >= 0) list[idx] = safeProduct;
      else list.unshift(safeProduct);
      writeLocal(LS_FALLBACK.products, list);
      return safeProduct;
    }
    throw err;
  }
}

export async function removeProduct(productId: string): Promise<void> {
  try {
    await apiJson(`/api/admin/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'NO_CLOUD_API') {
      const list = readLocal<Product[]>(LS_FALLBACK.products, INITIAL_PRODUCTS).filter(
        (p) => p.id !== productId
      );
      writeLocal(LS_FALLBACK.products, list);
      return;
    }
    throw err;
  }
}

export async function saveSection(section: Section): Promise<void> {
  try {
    await apiJson(`/api/admin/sections/${encodeURIComponent(section.id)}`, {
      method: 'PUT',
      body: JSON.stringify(section),
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'NO_CLOUD_API') {
      const list = readLocal<Section[]>(LS_FALLBACK.sections, INITIAL_SECTIONS);
      const idx = list.findIndex((s) => s.id === section.id);
      if (idx >= 0) list[idx] = section;
      else list.push(section);
      writeLocal(LS_FALLBACK.sections, list);
      return;
    }
    throw err;
  }
}

export async function removeSection(sectionId: string): Promise<void> {
  try {
    await apiJson(`/api/admin/sections/${encodeURIComponent(sectionId)}`, {
      method: 'DELETE',
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'NO_CLOUD_API') {
      const list = readLocal<Section[]>(LS_FALLBACK.sections, INITIAL_SECTIONS).filter(
        (s) => s.id !== sectionId
      );
      writeLocal(LS_FALLBACK.sections, list);
      return;
    }
    throw err;
  }
}

export async function saveSettingsAndAccount(
  settings: StoreSettings,
  account?: { email?: string; newPassword?: string; newRecoveryKey?: string }
): Promise<{ email?: string }> {
  const safeSettings: StoreSettings = {
    ...settings,
    instagramUrl: sanitizeSafeUrl(
      settings.instagramUrl,
      'https://www.instagram.com/ozen.store.dz/'
    ),
    heroImage: sanitizeSafeUrl(settings.heroImage, '/images/hero-banner.jpg'),
  };

  try {
    return await apiJson<{ ok: boolean; email?: string }>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ settings: safeSettings, account }),
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'NO_CLOUD_API') {
      writeLocal(LS_FALLBACK.settings, safeSettings);
      return { email: account?.email };
    }
    throw err;
  }
}

async function compressImageToWebPBase64(file: File): Promise<{ mimeType: string; base64: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const dataUrl = String(reader.result);
          resolve({ mimeType: file.type, base64: dataUrl.split(',')[1] || '' });
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const webpDataUrl = canvas.toDataURL('image/webp', 0.8);
        resolve({ mimeType: 'image/webp', base64: webpDataUrl.split(',')[1] || '' });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Validates and compresses image to WebP, then uploads to Cloudflare D1 (/api/admin/media)
 * so uploaded photos sync immediately across all devices.
 */
export async function uploadProductImage(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    throw new Error('Unsupported image format (JPEG, PNG, WebP, GIF, AVIF only)');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image exceeds 10 MB limit');
  }

  if (isCloudinaryConfigured) {
    const form = new FormData();
    form.append('file', file);
    form.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: form,
    });
    if (!res.ok) throw new Error('Cloudinary upload failed');
    const data = (await res.json()) as { secure_url: string };
    return sanitizeSafeUrl(data.secure_url);
  }

  const { mimeType, base64 } = await compressImageToWebPBase64(file);
  try {
    const uploaded = await apiJson<{ url: string }>('/api/admin/media', {
      method: 'POST',
      body: JSON.stringify({ mimeType, base64 }),
    });
    return uploaded.url;
  } catch {
    return `data:${mimeType};base64,${base64}`;
  }
}

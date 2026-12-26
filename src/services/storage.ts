import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import {
  getAuth,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SECTIONS,
  INITIAL_SETTINGS,
} from '../data/initialStore';
import { Order, OrderStatus, Product, Section, StoreSettings } from '../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

export const isCloudinaryConfigured = Boolean(
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME && import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
);

const app = isFirebaseConfigured
  ? getApps().length
    ? getApps()[0]
    : initializeApp(firebaseConfig)
  : null;

const db = app ? getFirestore(app) : null;
const auth = app ? getAuth(app) : null;

const LS_KEYS = {
  sections: 'ozen_sections_v1',
  products: 'ozen_products_v1',
  orders: 'ozen_orders_v1',
  settings: 'ozen_settings_v1',
  adminSession: 'ozen_admin_session_v2',
  adminCreds: 'ozen_admin_creds_v3',
  adminLockout: 'ozen_admin_lockout_v1',
};

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000; // 60 seconds
const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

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

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore parse errors and return fresh fallback clone
  }
  return structuredClone(fallback);
}

function writeLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function fetchStoreData(): Promise<{
  sections: Section[];
  products: Product[];
  settings: StoreSettings;
  orders: Order[];
}> {
  if (!db) {
    return {
      sections: readLocal(LS_KEYS.sections, INITIAL_SECTIONS),
      products: readLocal(LS_KEYS.products, INITIAL_PRODUCTS),
      settings: readLocal(LS_KEYS.settings, INITIAL_SETTINGS),
      orders: readLocal(LS_KEYS.orders, INITIAL_ORDERS),
    };
  }

  const [secSnap, prodSnap, settingsSnap, orderSnap] = await Promise.all([
    getDocs(query(collection(db, 'sections'), orderBy('order', 'asc'))),
    getDocs(query(collection(db, 'products'), orderBy('createdAt', 'desc'))),
    getDocs(collection(db, 'settings')),
    getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'))).catch(() => null),
  ]);

  const sections = secSnap.empty
    ? INITIAL_SECTIONS
    : (secSnap.docs.map((d) => d.data()) as Section[]);
  const products = prodSnap.empty
    ? INITIAL_PRODUCTS
    : (prodSnap.docs.map((d) => d.data()) as Product[]);
  const settings = settingsSnap.empty
    ? INITIAL_SETTINGS
    : ({ ...INITIAL_SETTINGS, ...settingsSnap.docs[0].data() } as StoreSettings);
  const orders = orderSnap ? (orderSnap.docs.map((d) => d.data()) as Order[]) : [];

  return { sections, products, settings, orders };
}

export async function saveProduct(product: Product): Promise<void> {
  const safeProduct: Product = {
    ...product,
    images: product.images.map((u) => sanitizeSafeUrl(u, '/images/abaya-marron.jpg')),
  };
  if (!db) {
    const list = readLocal<Product[]>(LS_KEYS.products, INITIAL_PRODUCTS);
    const idx = list.findIndex((p) => p.id === safeProduct.id);
    if (idx >= 0) list[idx] = safeProduct;
    else list.unshift(safeProduct);
    writeLocal(LS_KEYS.products, list);
    return;
  }
  await setDoc(doc(db, 'products', safeProduct.id), safeProduct);
}

export async function removeProduct(productId: string): Promise<void> {
  if (!db) {
    const list = readLocal<Product[]>(LS_KEYS.products, INITIAL_PRODUCTS).filter(
      (p) => p.id !== productId
    );
    writeLocal(LS_KEYS.products, list);
    return;
  }
  await deleteDoc(doc(db, 'products', productId));
}

export async function saveSection(section: Section): Promise<void> {
  if (!db) {
    const list = readLocal<Section[]>(LS_KEYS.sections, INITIAL_SECTIONS);
    const idx = list.findIndex((s) => s.id === section.id);
    if (idx >= 0) list[idx] = section;
    else list.push(section);
    writeLocal(LS_KEYS.sections, list);
    return;
  }
  await setDoc(doc(db, 'sections', section.id), section);
}

export async function removeSection(sectionId: string): Promise<void> {
  if (!db) {
    const list = readLocal<Section[]>(LS_KEYS.sections, INITIAL_SECTIONS).filter(
      (s) => s.id !== sectionId
    );
    writeLocal(LS_KEYS.sections, list);
    return;
  }
  await deleteDoc(doc(db, 'sections', sectionId));
}

export async function createOrder(order: Order): Promise<void> {
  if (!db) {
    const list = readLocal<Order[]>(LS_KEYS.orders, INITIAL_ORDERS);
    list.unshift(order);
    writeLocal(LS_KEYS.orders, list);
    return;
  }
  await setDoc(doc(db, 'orders', order.id), order);
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  if (!db) {
    const list = readLocal<Order[]>(LS_KEYS.orders, INITIAL_ORDERS).map((o) =>
      o.id === orderId ? { ...o, status } : o
    );
    writeLocal(LS_KEYS.orders, list);
    return;
  }
  await setDoc(doc(db, 'orders', orderId), { status }, { merge: true });
}

export async function removeOrder(orderId: string): Promise<void> {
  if (!db) {
    const list = readLocal<Order[]>(LS_KEYS.orders, INITIAL_ORDERS).filter(
      (o) => o.id !== orderId
    );
    writeLocal(LS_KEYS.orders, list);
    return;
  }
  await deleteDoc(doc(db, 'orders', orderId));
}

export async function saveSettings(settings: StoreSettings): Promise<void> {
  const safeSettings: StoreSettings = {
    ...settings,
    instagramUrl: sanitizeSafeUrl(
      settings.instagramUrl,
      'https://www.instagram.com/ozen.store.dz/'
    ),
    heroImage: sanitizeSafeUrl(settings.heroImage, '/images/hero-banner.jpg'),
  };
  if (!db) {
    writeLocal(LS_KEYS.settings, safeSettings);
    return;
  }
  await setDoc(doc(db, 'settings', 'store'), safeSettings);
}

interface LocalCreds {
  email: string;
  passwordHash: string;
  recoveryHash: string;
}

const DEFAULT_LOCAL_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@ozen.dz';
const DEFAULT_LOCAL_PASS = import.meta.env.VITE_ADMIN_LOCAL_PASSWORD || 'ozen2026';
const DEFAULT_RECOVERY_KEY = import.meta.env.VITE_ADMIN_RECOVERY_KEY || 'OZEN-REC-8472';

async function getStoredCreds(): Promise<LocalCreds> {
  const stored = readLocal<Partial<LocalCreds> | null>(LS_KEYS.adminCreds, null);
  return {
    email: (stored?.email || DEFAULT_LOCAL_EMAIL).toLowerCase(),
    passwordHash: stored?.passwordHash || (await sha256Hex(DEFAULT_LOCAL_PASS)),
    recoveryHash: stored?.recoveryHash || (await sha256Hex(DEFAULT_RECOVERY_KEY)),
  };
}

export function getLocalAdminEmail(): string {
  const stored = readLocal<{ email?: string } | null>(LS_KEYS.adminCreds, null);
  return stored?.email || DEFAULT_LOCAL_EMAIL;
}

export async function updateLocalAdminCredentials(
  email: string,
  newPassword?: string,
  newRecoveryKey?: string
): Promise<void> {
  const current = await getStoredCreds();
  writeLocal(LS_KEYS.adminCreds, {
    email: email.trim().toLowerCase() || current.email,
    passwordHash: newPassword?.trim() ? await sha256Hex(newPassword.trim()) : current.passwordHash,
    recoveryHash: newRecoveryKey?.trim()
      ? await sha256Hex(newRecoveryKey.trim())
      : current.recoveryHash,
  });
}

export function getLoginLockoutRemainingSeconds(): number {
  const state = readLocal<{ count: number; until: number }>(LS_KEYS.adminLockout, {
    count: 0,
    until: 0,
  });
  const rem = Math.ceil((state.until - Date.now()) / 1000);
  return rem > 0 ? rem : 0;
}

function recordFailedAttempt(): void {
  const state = readLocal<{ count: number; until: number }>(LS_KEYS.adminLockout, {
    count: 0,
    until: 0,
  });
  const nextCount = state.count + 1;
  writeLocal(LS_KEYS.adminLockout, {
    count: nextCount >= MAX_LOGIN_ATTEMPTS ? 0 : nextCount,
    until: nextCount >= MAX_LOGIN_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : 0,
  });
}

function clearFailedAttempts(): void {
  localStorage.removeItem(LS_KEYS.adminLockout);
}

export async function adminSignIn(
  email: string,
  password: string
): Promise<'ok' | 'invalid' | 'locked'> {
  if (getLoginLockoutRemainingSeconds() > 0) return 'locked';

  if (!auth) {
    const creds = await getStoredCreds();
    const inputHash = await sha256Hex(password);

    if (email.trim().toLowerCase() === creds.email && inputHash === creds.passwordHash) {
      clearFailedAttempts();
      writeLocal(LS_KEYS.adminSession, { expiresAt: Date.now() + SESSION_TTL_MS });
      return 'ok';
    }
    recordFailedAttempt();
    return 'invalid';
  }

  try {
    await signInWithEmailAndPassword(auth, email.trim(), password);
    clearFailedAttempts();
    return 'ok';
  } catch {
    recordFailedAttempt();
    return 'invalid';
  }
}

export async function adminResetPassword(params: {
  email: string;
  recoveryKey?: string;
  newPassword?: string;
}): Promise<'firebase_sent' | 'local_updated' | 'invalid_recovery' | 'locked'> {
  if (getLoginLockoutRemainingSeconds() > 0) return 'locked';

  if (auth) {
    await sendPasswordResetEmail(auth, params.email.trim());
    return 'firebase_sent';
  }
  const creds = await getStoredCreds();
  const cleanKey = (params.recoveryKey || '').trim();
  const keyHash = cleanKey ? await sha256Hex(cleanKey) : '';
  if (
    params.email.trim().toLowerCase() !== creds.email ||
    !cleanKey ||
    keyHash !== creds.recoveryHash ||
    !params.newPassword?.trim() ||
    params.newPassword.trim().length < 6
  ) {
    recordFailedAttempt();
    return 'invalid_recovery';
  }
  clearFailedAttempts();
  await updateLocalAdminCredentials(creds.email, params.newPassword);
  return 'local_updated';
}

export async function adminSignOut(): Promise<void> {
  if (!auth) {
    localStorage.removeItem(LS_KEYS.adminSession);
    return;
  }
  await signOut(auth);
}

export function hasLocalAdminSession(): boolean {
  if (auth) return Boolean(auth.currentUser);
  const sess = readLocal<{ expiresAt: number } | null>(LS_KEYS.adminSession, null);
  if (!sess || sess.expiresAt < Date.now()) {
    localStorage.removeItem(LS_KEYS.adminSession);
    return false;
  }
  return true;
}

/**
 * Validates file type/size and compresses image in-browser to WebP for fast 4G loading.
 * If Cloudinary env vars are set, uploads to Cloudinary and returns the HTTPS CDN URL.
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
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

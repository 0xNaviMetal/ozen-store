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
  adminPass: 'ozen_admin_session_v1',
  adminCreds: 'ozen_admin_creds_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore parse errors and use a fresh clone of fallback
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
  if (!db) {
    const list = readLocal<Product[]>(LS_KEYS.products, INITIAL_PRODUCTS);
    const idx = list.findIndex((p) => p.id === product.id);
    if (idx >= 0) list[idx] = product;
    else list.unshift(product);
    writeLocal(LS_KEYS.products, list);
    return;
  }
  await setDoc(doc(db, 'products', product.id), product);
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
  if (!db) {
    writeLocal(LS_KEYS.settings, settings);
    return;
  }
  await setDoc(doc(db, 'settings', 'store'), settings);
}

export function getLocalAdminCredentials(): { email: string; password: string } {
  const defaultEmail = import.meta.env.VITE_ADMIN_EMAIL || 'admin@ozen.dz';
  const defaultPassword = import.meta.env.VITE_ADMIN_LOCAL_PASSWORD || 'ozen2026';
  return readLocal(LS_KEYS.adminCreds, { email: defaultEmail, password: defaultPassword });
}

export function updateLocalAdminCredentials(email: string, password: string): void {
  writeLocal(LS_KEYS.adminCreds, {
    email: email.trim().toLowerCase(),
    password,
  });
}

export async function adminSignIn(email: string, password: string): Promise<boolean> {
  if (!auth) {
    const creds = getLocalAdminCredentials();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === creds.email.toLowerCase() && password === creds.password) {
      localStorage.setItem(LS_KEYS.adminPass, 'true');
      return true;
    }
    return false;
  }
  await signInWithEmailAndPassword(auth, email.trim(), password);
  return true;
}

export async function adminResetPassword(params: {
  email: string;
  recoveryPhone?: string;
  newPassword?: string;
  expectedStorePhone: string;
}): Promise<'firebase_sent' | 'local_updated' | 'invalid_recovery'> {
  if (auth) {
    await sendPasswordResetEmail(auth, params.email.trim());
    return 'firebase_sent';
  }
  const cleanInputPhone = (params.recoveryPhone || '').replace(/\D/g, '');
  const cleanStorePhone = params.expectedStorePhone.replace(/\D/g, '');
  if (!cleanInputPhone || cleanInputPhone !== cleanStorePhone || !params.newPassword?.trim()) {
    return 'invalid_recovery';
  }
  const current = getLocalAdminCredentials();
  updateLocalAdminCredentials(params.email.trim() || current.email, params.newPassword.trim());
  return 'local_updated';
}

export async function adminSignOut(): Promise<void> {
  if (!auth) {
    localStorage.removeItem(LS_KEYS.adminPass);
    return;
  }
  await signOut(auth);
}

export function hasLocalAdminSession(): boolean {
  if (auth) return Boolean(auth.currentUser);
  return localStorage.getItem(LS_KEYS.adminPass) === 'true';
}

/**
 * Compresses an image in-browser to WebP for fast 4G loading.
 * If Cloudinary env vars are set, uploads to Cloudinary and returns the CDN URL.
 */
export async function uploadProductImage(file: File): Promise<string> {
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
    return data.secure_url;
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

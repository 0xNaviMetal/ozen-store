import { INITIAL_PRODUCTS, INITIAL_SECTIONS, INITIAL_SETTINGS } from '../../src/data/initialStore';

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB: D1Database;
  ADMIN_SECRET?: string;
}

interface EventContext {
  request: Request;
  env: Env;
  params: { path?: string[] };
}

const COOKIE_NAME = 'ozen_admin_token';
const SESSION_TTL_SEC = 60 * 60 * 12; // 12 hours
const MAX_FAILED = 5;
const LOCKOUT_MS = 60 * 1000;
const DEFAULT_ADMIN_EMAIL = 'admin@ozen.dz';
const DEFAULT_ADMIN_PASS = 'ozen2026';
const DEFAULT_RECOVERY_KEY = 'OZEN-REC-8472';

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function getSecret(env: Env): string {
  return env.ADMIN_SECRET || 'fallback-dev-secret-change-in-cloudflare';
}

function toHex(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hashPasswordPBKDF2(password: string, existingSalt?: string): Promise<string> {
  const saltBytes = existingSalt
    ? fromHex(existingSalt)
    : crypto.getRandomValues(new Uint8Array(16));
  const saltHex = toHex(saltBytes);
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
    key,
    256
  );
  return `${saltHex}:${toHex(derived)}`;
}

async function verifyPasswordPBKDF2(password: string, stored: string): Promise<boolean> {
  const [saltHex, hashHex] = stored.split(':');
  if (!saltHex || !hashHex) return false;
  const computed = await hashPasswordPBKDF2(password, saltHex);
  const [, computedHash] = computed.split(':');
  return timingSafeEqual(computedHash, hashHex);
}

async function signSessionToken(email: string, secret: string): Promise<string> {
  const payload = btoa(
    JSON.stringify({ email, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC })
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${payload}.${sigB64}`;
}

async function verifySessionToken(
  request: Request,
  secret: string
): Promise<{ email: string } | null> {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
  const token = match ? decodeURIComponent(match[1]) : '';
  if (!token || !token.includes('.')) return null;
  const [payload, sigB64] = token.split('.');
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const expectedSig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const expectedB64 = btoa(String.fromCharCode(...new Uint8Array(expectedSig)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  if (!timingSafeEqual(sigB64, expectedB64)) return null;
  try {
    const padded = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(padded)) as { email: string; exp: number };
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return { email: decoded.email };
  } catch {
    return null;
  }
}

function buildAuthCookie(token: string, maxAgeSec: number, requestUrl: string): string {
  const isHttps = requestUrl.startsWith('https://');
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax${
    isHttps ? '; Secure' : ''
  }`;
}

function sanitizeUrl(raw: string, fallback = ''): string {
  const val = (raw || '').trim();
  if (!val) return fallback;
  if (val.startsWith('/')) return val;
  if (/^data:image\/(webp|png|jpeg|jpg|gif|avif);base64,[a-zA-Z0-9+/=]+$/.test(val)) {
    return val;
  }
  try {
    const u = new URL(val);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return fallback;
  }
  return fallback;
}

async function ensureSeeded(db: D1Database): Promise<void> {
  const authRow = await db.prepare('SELECT id FROM admin_auth WHERE id = ?').bind('admin').first();
  if (!authRow) {
    const passHash = await hashPasswordPBKDF2(DEFAULT_ADMIN_PASS);
    const recHash = await hashPasswordPBKDF2(DEFAULT_RECOVERY_KEY);
    await db
      .prepare(
        'INSERT OR IGNORE INTO admin_auth (id, email, password_hash, recovery_hash, failed_attempts, locked_until) VALUES (?, ?, ?, ?, 0, 0)'
      )
      .bind('admin', DEFAULT_ADMIN_EMAIL, passHash, recHash)
      .run();
  }

  const settingsRow = await db
    .prepare('SELECT id FROM store_settings WHERE id = ?')
    .bind('store')
    .first();
  if (!settingsRow) {
    await db
      .prepare('INSERT OR IGNORE INTO store_settings (id, data_json, updated_at) VALUES (?, ?, ?)')
      .bind('store', JSON.stringify(INITIAL_SETTINGS), Date.now())
      .run();
  }

  const secCount = await db.prepare('SELECT COUNT(*) as c FROM sections').first<{ c: number }>();
  if (!secCount || secCount.c === 0) {
    for (const s of INITIAL_SECTIONS) {
      await db
        .prepare('INSERT OR IGNORE INTO sections (id, slug, name_json, sort_order) VALUES (?, ?, ?, ?)')
        .bind(s.id, s.slug, JSON.stringify(s.name), s.order)
        .run();
    }
  }

  const prodCount = await db.prepare('SELECT COUNT(*) as c FROM products').first<{ c: number }>();
  if (!prodCount || prodCount.c === 0) {
    for (const p of INITIAL_PRODUCTS) {
      await db
        .prepare('INSERT OR IGNORE INTO products (id, section_id, data_json, created_at) VALUES (?, ?, ?, ?)')
        .bind(p.id, p.sectionId, JSON.stringify(p), p.createdAt)
        .run();
    }
  }
}

export async function onRequest(context: EventContext): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const subPath = '/' + (context.params.path || []).join('/');
  const method = request.method.toUpperCase();

  if (!env.DB) {
    return json({ error: 'Database binding missing' }, 500);
  }

  try {
    // Public media serving (no need to run full seed check on static media reads)
    if (method === 'GET' && subPath.startsWith('/media/')) {
      const id = subPath.slice('/media/'.length);
      const row = await env.DB.prepare('SELECT mime_type, data_base64 FROM media WHERE id = ?')
        .bind(id)
        .first<{ mime_type: string; data_base64: string }>();
      if (!row) return new Response('Not found', { status: 404 });
      const binStr = atob(row.data_base64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      return new Response(bytes, {
        headers: {
          'Content-Type': row.mime_type,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    await ensureSeeded(env.DB);

    // Public Storefront Read (sections + products + settings ONLY — never orders/auth)
    if (method === 'GET' && subPath === '/store') {
      const [secRows, prodRows, setRow] = await Promise.all([
        env.DB.prepare('SELECT id, slug, name_json, sort_order FROM sections ORDER BY sort_order ASC').all<{
          id: string;
          slug: string;
          name_json: string;
          sort_order: number;
        }>(),
        env.DB.prepare('SELECT data_json FROM products ORDER BY created_at DESC').all<{
          data_json: string;
        }>(),
        env.DB.prepare('SELECT data_json FROM store_settings WHERE id = ?')
          .bind('store')
          .first<{ data_json: string }>(),
      ]);

      const sections = secRows.results.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: JSON.parse(r.name_json),
        order: r.sort_order,
      }));
      const products = prodRows.results.map((r) => JSON.parse(r.data_json));
      const settings = setRow ? JSON.parse(setRow.data_json) : INITIAL_SETTINGS;

      return json({ sections, products, settings });
    }

    // Public COD Order Creation
    if (method === 'POST' && subPath === '/orders') {
      const body = (await request.json()) as Record<string, unknown>;
      const customerName = String(body.customerName || '').trim();
      const phone = String(body.phone || '').replace(/\D/g, '');
      const wilayaCode = String(body.wilayaCode || '').trim();
      const wilayaName = String(body.wilayaName || '').trim();
      const commune = String(body.commune || '').trim();
      const deliveryType = body.deliveryType === 'desk' ? 'desk' : 'home';
      const items = Array.isArray(body.items) ? body.items : [];
      const subtotalDzd = Number(body.subtotalDzd) || 0;
      const deliveryFeeDzd = Number(body.deliveryFeeDzd) || 0;
      const totalDzd = Number(body.totalDzd) || 0;
      const notes = body.notes ? String(body.notes).trim().slice(0, 200) : undefined;

      if (
        customerName.length < 2 ||
        customerName.length > 80 ||
        !/^0[567]\d{8}$/.test(phone) ||
        !wilayaCode ||
        commune.length < 2 ||
        commune.length > 100 ||
        items.length < 1 ||
        items.length > 20 ||
        totalDzd <= 0
      ) {
        return json({ error: 'Invalid order payload' }, 400);
      }

      const id = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const createdAt = Date.now();
      const order = {
        id,
        customerName,
        phone,
        wilayaCode,
        wilayaName,
        commune,
        deliveryType,
        items,
        subtotalDzd,
        deliveryFeeDzd,
        totalDzd,
        status: 'new',
        notes,
        createdAt,
      };

      await env.DB.prepare(
        'INSERT INTO orders (id, status, data_json, created_at) VALUES (?, ?, ?, ?)'
      )
        .bind(id, 'new', JSON.stringify(order), createdAt)
        .run();

      return json({ ok: true, order }, 201);
    }

    // Admin Session Check
    if (method === 'GET' && subPath === '/admin/session') {
      const session = await verifySessionToken(request, getSecret(env));
      if (!session) return json({ authenticated: false });
      const authRow = await env.DB.prepare('SELECT email FROM admin_auth WHERE id = ?')
        .bind('admin')
        .first<{ email: string }>();
      return json({ authenticated: true, email: authRow?.email || session.email });
    }

    // Admin Login (Server-Side Rate Limit + PBKDF2 + HttpOnly HMAC Cookie)
    if (method === 'POST' && subPath === '/admin/login') {
      const { email, password } = (await request.json()) as { email?: string; password?: string };
      const authRow = await env.DB.prepare(
        'SELECT email, password_hash, failed_attempts, locked_until FROM admin_auth WHERE id = ?'
      )
        .bind('admin')
        .first<{
          email: string;
          password_hash: string;
          failed_attempts: number;
          locked_until: number;
        }>();

      if (!authRow) return json({ status: 'invalid' }, 401);
      if (authRow.locked_until > Date.now()) {
        return json({ status: 'locked' }, 429);
      }

      const emailMatch = (email || '').trim().toLowerCase() === authRow.email.toLowerCase();
      const passMatch = password ? await verifyPasswordPBKDF2(password, authRow.password_hash) : false;

      if (!emailMatch || !passMatch) {
        const nextFail = authRow.failed_attempts + 1;
        const lockUntil = nextFail >= MAX_FAILED ? Date.now() + LOCKOUT_MS : 0;
        await env.DB.prepare('UPDATE admin_auth SET failed_attempts = ?, locked_until = ? WHERE id = ?')
          .bind(nextFail >= MAX_FAILED ? 0 : nextFail, lockUntil, 'admin')
          .run();
        return json({ status: lockUntil > 0 ? 'locked' : 'invalid' }, 401);
      }

      await env.DB.prepare('UPDATE admin_auth SET failed_attempts = 0, locked_until = 0 WHERE id = ?')
        .bind('admin')
        .run();

      const token = await signSessionToken(authRow.email, getSecret(env));
      return json(
        { status: 'ok', email: authRow.email },
        200,
        { 'Set-Cookie': buildAuthCookie(token, SESSION_TTL_SEC, url.toString()) }
      );
    }

    // Admin Logout
    if (method === 'POST' && subPath === '/admin/logout') {
      return json(
        { ok: true },
        200,
        { 'Set-Cookie': buildAuthCookie('', 0, url.toString()) }
      );
    }

    // Admin Password Reset via Private Recovery Key
    if (method === 'POST' && subPath === '/admin/reset-password') {
      const { email, recoveryKey, newPassword } = (await request.json()) as {
        email?: string;
        recoveryKey?: string;
        newPassword?: string;
      };
      const authRow = await env.DB.prepare(
        'SELECT email, recovery_hash, failed_attempts, locked_until FROM admin_auth WHERE id = ?'
      )
        .bind('admin')
        .first<{
          email: string;
          recovery_hash: string;
          failed_attempts: number;
          locked_until: number;
        }>();

      if (!authRow) return json({ status: 'invalid_recovery' }, 400);
      if (authRow.locked_until > Date.now()) {
        return json({ status: 'locked' }, 429);
      }

      const emailMatch = (email || '').trim().toLowerCase() === authRow.email.toLowerCase();
      const keyMatch = recoveryKey
        ? await verifyPasswordPBKDF2(recoveryKey.trim(), authRow.recovery_hash)
        : false;
      const cleanNewPass = (newPassword || '').trim();

      if (!emailMatch || !keyMatch || cleanNewPass.length < 6) {
        const nextFail = authRow.failed_attempts + 1;
        const lockUntil = nextFail >= MAX_FAILED ? Date.now() + LOCKOUT_MS : 0;
        await env.DB.prepare('UPDATE admin_auth SET failed_attempts = ?, locked_until = ? WHERE id = ?')
          .bind(nextFail >= MAX_FAILED ? 0 : nextFail, lockUntil, 'admin')
          .run();
        return json({ status: lockUntil > 0 ? 'locked' : 'invalid_recovery' }, 400);
      }

      const newPassHash = await hashPasswordPBKDF2(cleanNewPass);
      await env.DB.prepare(
        'UPDATE admin_auth SET password_hash = ?, failed_attempts = 0, locked_until = 0 WHERE id = ?'
      )
        .bind(newPassHash, 'admin')
        .run();

      return json({ status: 'local_updated' });
    }

    // ---- PROTECTED ADMIN ROUTES BELOW ----
    if (subPath.startsWith('/admin/')) {
      const session = await verifySessionToken(request, getSecret(env));
      if (!session) {
        return json({ error: 'Unauthorized' }, 401);
      }

      // Orders CRUD
      if (method === 'GET' && subPath === '/admin/orders') {
        const rows = await env.DB.prepare('SELECT data_json FROM orders ORDER BY created_at DESC').all<{
          data_json: string;
        }>();
        return json({ orders: rows.results.map((r) => JSON.parse(r.data_json)) });
      }

      if (method === 'PATCH' && subPath.startsWith('/admin/orders/')) {
        const id = subPath.slice('/admin/orders/'.length);
        const { status } = (await request.json()) as { status?: string };
        const allowed = new Set(['new', 'confirmed', 'shipped', 'delivered', 'cancelled']);
        if (!status || !allowed.has(status)) return json({ error: 'Invalid status' }, 400);

        const existing = await env.DB.prepare('SELECT data_json FROM orders WHERE id = ?')
          .bind(id)
          .first<{ data_json: string }>();
        if (!existing) return json({ error: 'Not found' }, 404);

        const order = { ...JSON.parse(existing.data_json), status };
        await env.DB.prepare('UPDATE orders SET status = ?, data_json = ? WHERE id = ?')
          .bind(status, JSON.stringify(order), id)
          .run();
        return json({ ok: true });
      }

      if (method === 'DELETE' && subPath.startsWith('/admin/orders/')) {
        const id = subPath.slice('/admin/orders/'.length);
        await env.DB.prepare('DELETE FROM orders WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }

      // Products CRUD
      if (method === 'PUT' && subPath.startsWith('/admin/products/')) {
        const id = subPath.slice('/admin/products/'.length);
        const product = (await request.json()) as Record<string, unknown>;
        const rawImages = Array.isArray(product.images) ? product.images : [];
        const safeProduct = {
          ...product,
          id,
          images: rawImages.map((u) => sanitizeUrl(String(u), '/images/abaya-marron.jpg')),
        };
        await env.DB.prepare(
          'INSERT INTO products (id, section_id, data_json, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET section_id = excluded.section_id, data_json = excluded.data_json'
        )
          .bind(
            id,
            String(safeProduct.sectionId || 'sec-abayas'),
            JSON.stringify(safeProduct),
            Number(safeProduct.createdAt) || Date.now()
          )
          .run();
        return json({ ok: true, product: safeProduct });
      }

      if (method === 'DELETE' && subPath.startsWith('/admin/products/')) {
        const id = subPath.slice('/admin/products/'.length);
        await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }

      // Sections CRUD
      if (method === 'PUT' && subPath.startsWith('/admin/sections/')) {
        const id = subPath.slice('/admin/sections/'.length);
        const sec = (await request.json()) as {
          slug: string;
          name: Record<string, string>;
          order?: number;
        };
        await env.DB.prepare(
          'INSERT INTO sections (id, slug, name_json, sort_order) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET slug = excluded.slug, name_json = excluded.name_json, sort_order = excluded.sort_order'
        )
          .bind(id, sec.slug || id, JSON.stringify(sec.name), Number(sec.order) || 1)
          .run();
        return json({ ok: true });
      }

      if (method === 'DELETE' && subPath.startsWith('/admin/sections/')) {
        const id = subPath.slice('/admin/sections/'.length);
        await env.DB.prepare('DELETE FROM sections WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }

      // Store Settings + Admin Account Credentials Update
      if (method === 'PUT' && subPath === '/admin/settings') {
        const body = (await request.json()) as {
          settings?: Record<string, unknown>;
          account?: { email?: string; newPassword?: string; newRecoveryKey?: string };
        };

        if (body.settings) {
          const s = body.settings;
          const safeSettings = {
            ...s,
            instagramUrl: sanitizeUrl(
              String(s.instagramUrl || ''),
              'https://www.instagram.com/ozen.store.dz/'
            ),
            heroImage: sanitizeUrl(String(s.heroImage || ''), '/images/hero-banner.jpg'),
          };
          await env.DB.prepare(
            'INSERT INTO store_settings (id, data_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at'
          )
            .bind('store', JSON.stringify(safeSettings), Date.now())
            .run();
        }

        if (body.account) {
          const authRow = await env.DB.prepare(
            'SELECT email, password_hash, recovery_hash FROM admin_auth WHERE id = ?'
          )
            .bind('admin')
            .first<{ email: string; password_hash: string; recovery_hash: string }>();

          if (authRow) {
            const nextEmail = body.account.email?.trim().toLowerCase() || authRow.email;
            const nextPassHash =
              body.account.newPassword && body.account.newPassword.trim().length >= 6
                ? await hashPasswordPBKDF2(body.account.newPassword.trim())
                : authRow.password_hash;
            const nextRecHash =
              body.account.newRecoveryKey && body.account.newRecoveryKey.trim().length >= 6
                ? await hashPasswordPBKDF2(body.account.newRecoveryKey.trim())
                : authRow.recovery_hash;

            await env.DB.prepare(
              'UPDATE admin_auth SET email = ?, password_hash = ?, recovery_hash = ? WHERE id = ?'
            )
              .bind(nextEmail, nextPassHash, nextRecHash, 'admin')
              .run();

            const newToken = await signSessionToken(nextEmail, getSecret(env));
            return json(
              { ok: true, email: nextEmail },
              200,
              { 'Set-Cookie': buildAuthCookie(newToken, SESSION_TTL_SEC, url.toString()) }
            );
          }
        }

        return json({ ok: true });
      }

      // Cross-device Image Upload stored directly in D1 media table
      if (method === 'POST' && subPath === '/admin/media') {
        const { mimeType, base64 } = (await request.json()) as {
          mimeType?: string;
          base64?: string;
        };
        const allowedMime = new Set([
          'image/webp',
          'image/jpeg',
          'image/png',
          'image/gif',
          'image/avif',
        ]);
        if (!mimeType || !allowedMime.has(mimeType) || !base64 || base64.length > 2_800_000) {
          return json({ error: 'Invalid or too large image' }, 400);
        }
        const id = `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        await env.DB.prepare(
          'INSERT INTO media (id, mime_type, data_base64, created_at) VALUES (?, ?, ?, ?)'
        )
          .bind(id, mimeType, base64, Date.now())
          .run();
        return json({ url: `/api/media/${id}` }, 201);
      }
    }

    return json({ error: 'Not found' }, 404);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
}

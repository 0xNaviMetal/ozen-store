import { FormEvent, InputHTMLAttributes, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
  ImagePlus,
  LogOut,
  MessageCircle,
  Package,
  Phone,
  Plus,
  Settings as SettingsIcon,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { ALGERIA_WILAYAS } from '../data/wilayas';
import { Translations } from '../data/i18n';
import {
  adminResetPassword,
  adminSignIn,
  adminSignOut,
  getLocalAdminEmail,
  hasLocalAdminSession,
  isCloudinaryConfigured,
  isFirebaseConfigured,
  updateLocalAdminCredentials,
  uploadProductImage,
} from '../services/storage';
import {
  Language,
  Order,
  OrderStatus,
  Product,
  ProductColor,
  Section,
  StoreSettings,
} from '../types';
import { OzenLogo } from './OzenLogo';
import { buildWhatsappLink } from './CodCheckoutForm';

interface AdminDashboardProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  t: Translations;
  sections: Section[];
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
  onBackToStore: () => void;
  onSaveProduct: (product: Product) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onSaveSection: (section: Section) => Promise<void>;
  onDeleteSection: (id: string) => Promise<void>;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  onDeleteOrder: (id: string) => Promise<void>;
  onSaveSettings: (settings: StoreSettings) => Promise<void>;
  onAuthChange?: (authenticated: boolean) => void;
}

type AdminTab = 'orders' | 'products' | 'sections' | 'settings';

function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const [visible, setVisible] = useState(false);
  const isForcedLtr = props.dir === 'ltr';
  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={`${props.className || ''} ${isForcedLtr ? 'pr-10' : 'pe-10'}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide' : 'Show'}
        className={`absolute top-1/2 -translate-y-1/2 p-1 text-[#676869] hover:text-[#1A1714] cursor-pointer ${
          isForcedLtr ? 'right-2.5' : 'end-2.5'
        }`}
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

export function AdminDashboard({
  lang,
  onChangeLang,
  t,
  sections,
  products,
  orders,
  settings,
  onBackToStore,
  onSaveProduct,
  onDeleteProduct,
  onSaveSection,
  onDeleteSection,
  onUpdateOrderStatus,
  onDeleteOrder,
  onSaveSettings,
  onAuthChange,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(hasLocalAdminSession);
  const [email, setEmail] = useState(() => (isFirebaseConfigured ? '' : getLocalAdminEmail()));
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  // Admin account editor (local mode — never prefill existing password or recovery key)
  const [accountEmail, setAccountEmail] = useState(() => getLocalAdminEmail());
  const [accountPassword, setAccountPassword] = useState('');
  const [accountRecoveryKey, setAccountRecoveryKey] = useState('');

  const [tab, setTab] = useState<AdminTab>('orders');
  const [orderFilter, setOrderFilter] = useState<OrderStatus | 'all'>('all');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [pTitleFr, setPTitleFr] = useState('');
  const [pTitleAr, setPTitleAr] = useState('');
  const [pTitleEn, setPTitleEn] = useState('');
  const [pDescFr, setPDescFr] = useState('');
  const [pDescAr, setPDescAr] = useState('');
  const [pDescEn, setPDescEn] = useState('');
  const [pSectionId, setPSectionId] = useState(sections[0]?.id || '');
  const [pPrice, setPPrice] = useState('');
  const [pOldPrice, setPOldPrice] = useState('');
  const [pSizes, setPSizes] = useState('38, 40, 42, 44, 46');
  const [pColors, setPColors] = useState<ProductColor[]>([
    { name: 'Noir', hex: '#1A1714' },
  ]);
  const [pImages, setPImages] = useState<string[]>([]);
  const [pInStock, setPInStock] = useState(true);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Section creator state
  const [sNameFr, setSNameFr] = useState('');
  const [sNameAr, setSNameAr] = useState('');
  const [sNameEn, setSNameEn] = useState('');

  // Settings editor state
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);
  const [bulkHome, setBulkHome] = useState('600');
  const [bulkDesk, setBulkDesk] = useState('400');
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!pSectionId && sections.length > 0) {
      setPSectionId(sections[0].id);
    }
  }, [sections, pSectionId]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setResetMessage('');
    try {
      const status = await adminSignIn(email, password);
      if (status === 'ok') {
        setAuthenticated(true);
        onAuthChange?.(true);
      } else if (status === 'locked') {
        setLoginError(t.admin.tooManyAttempts);
      } else {
        setLoginError(t.admin.wrongPassword);
      }
    } catch {
      setLoginError(t.admin.wrongPassword);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setResetMessage('');
    try {
      const result = await adminResetPassword({
        email,
        recoveryKey,
        newPassword,
      });
      if (result === 'firebase_sent') {
        setResetMessage(t.admin.resetSentFirebase);
      } else if (result === 'local_updated') {
        setResetMessage(t.admin.resetSuccessLocal);
        setPassword('');
        setNewPassword('');
        setRecoveryKey('');
        setResetMode(false);
      } else if (result === 'locked') {
        setLoginError(t.admin.tooManyAttempts);
      } else {
        setLoginError(t.admin.invalidRecovery);
      }
    } catch {
      setLoginError(t.admin.invalidRecovery);
    }
  };

  const handleLogout = async () => {
    await adminSignOut();
    setAuthenticated(false);
    onAuthChange?.(false);
  };

  const openNewProductForm = () => {
    setEditingProduct(null);
    setPTitleFr('');
    setPTitleAr('');
    setPTitleEn('');
    setPDescFr('');
    setPDescAr('');
    setPDescEn('');
    setPSectionId(sections[0]?.id || '');
    setPPrice('');
    setPOldPrice('');
    setPSizes('38, 40, 42, 44, 46');
    setPColors([{ name: 'Noir', hex: '#1A1714' }]);
    setPImages([]);
    setPInStock(true);
    setShowProductForm(true);
  };

  const openEditProductForm = (p: Product) => {
    setEditingProduct(p);
    setPTitleFr(p.title.fr);
    setPTitleAr(p.title.ar);
    setPTitleEn(p.title.en);
    setPDescFr(p.description.fr);
    setPDescAr(p.description.ar);
    setPDescEn(p.description.en);
    setPSectionId(p.sectionId);
    setPPrice(String(p.priceDzd));
    setPOldPrice(p.oldPriceDzd ? String(p.oldPriceDzd) : '');
    setPSizes(p.sizes.join(', '));
    setPColors(p.colors.length ? p.colors : [{ name: 'Noir', hex: '#1A1714' }]);
    setPImages(p.images);
    setPInStock(p.inStock);
    setShowProductForm(true);
  };

  const handleImageFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingImg(true);
    try {
      const uploaded = await Promise.all(Array.from(files).map((f) => uploadProductImage(f)));
      setPImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Invalid image file');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProductSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const fallbackTitle = pTitleFr || pTitleAr || pTitleEn || 'Nouveau produit';
    const parsedPrice = Number(pPrice) || 0;
    const parsedOldPrice = Number(pOldPrice) || undefined;

    const product: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      sectionId: pSectionId || sections[0]?.id || 'sec-abayas',
      title: {
        fr: pTitleFr || fallbackTitle,
        ar: pTitleAr || fallbackTitle,
        en: pTitleEn || fallbackTitle,
      },
      description: {
        fr: pDescFr || pDescAr || pDescEn || '',
        ar: pDescAr || pDescFr || pDescEn || '',
        en: pDescEn || pDescFr || pDescAr || '',
      },
      priceDzd: parsedPrice,
      oldPriceDzd: parsedOldPrice,
      images: pImages.length > 0 ? pImages : ['/images/abaya-marron.jpg'],
      colors: pColors.filter((c) => c.name.trim()),
      sizes: pSizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      inStock: pInStock,
      createdAt: editingProduct ? editingProduct.createdAt : Date.now(),
    };

    await onSaveProduct(product);
    setShowProductForm(false);
  };

  const handleAddSection = async (e: FormEvent) => {
    e.preventDefault();
    const base = sNameFr.trim() || sNameAr.trim() || sNameEn.trim();
    if (!base) return;

    const sec: Section = {
      id: `sec-${Date.now()}`,
      slug: base.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: {
        fr: sNameFr.trim() || base,
        ar: sNameAr.trim() || base,
        en: sNameEn.trim() || base,
      },
      order: sections.length + 1,
    };
    await onSaveSection(sec);
    setSNameFr('');
    setSNameAr('');
    setSNameEn('');
  };

  const handleApplyBulkRates = () => {
    const homeVal = Number(bulkHome) || 600;
    const deskVal = Number(bulkDesk) || 400;
    const nextRates: Record<string, { home: number; desk: number }> = {};
    ALGERIA_WILAYAS.forEach((w) => {
      nextRates[w.code] = { home: homeVal, desk: deskVal };
    });
    setDraftSettings((prev) => ({ ...prev, wilayaRates: nextRates }));
  };

  const handleSaveAllSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!isFirebaseConfigured && accountEmail.trim()) {
      await updateLocalAdminCredentials(
        accountEmail,
        accountPassword || undefined,
        accountRecoveryKey || undefined
      );
      setAccountPassword('');
      setAccountRecoveryKey('');
    }
    await onSaveSettings(draftSettings);
    setSettingsSavedMsg(true);
    setTimeout(() => setSettingsSavedMsg(false), 2500);
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white/85 border border-[#DCD6CC] p-7 sm:p-9 space-y-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <OzenLogo size="sm" />
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 border border-[#DCD6CC] bg-[#F7F4EE] px-1.5 py-1 text-[10px]">
                {(['fr', 'ar', 'en'] as Language[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    className={`px-1.5 py-0.5 uppercase cursor-pointer transition-colors ${
                      lang === code
                        ? 'bg-[#1A1714] text-white font-semibold'
                        : 'text-[#676869] hover:text-[#1A1714]'
                    }`}
                  >
                    {code === 'ar' ? 'عربي' : code}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onBackToStore}
                className="inline-flex items-center gap-1.5 text-xs text-[#676869] hover:text-[#1A1714] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.admin.viewStore}</span>
              </button>
            </div>
          </div>

          <div>
            <h1 className="font-serif-editorial text-3xl text-[#1A1714]">
              {resetMode ? t.admin.resetTitle : t.admin.loginTitle}
            </h1>
            <p className="text-xs text-[#676869] mt-1">
              {resetMode ? t.admin.resetSubtitle : t.admin.loginSubtitle}
            </p>
          </div>

          {loginError && (
            <div className="p-2.5 text-xs bg-red-50 border border-red-200 text-red-700">
              {loginError}
            </div>
          )}

          {resetMessage && (
            <div className="p-2.5 text-xs bg-emerald-50 border border-emerald-200 text-emerald-800">
              {resetMessage}
            </div>
          )}

          {resetMode ? (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
                  {t.admin.email}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#C0BDB8] text-sm outline-none focus:border-[#1A1714]"
                />
              </div>

              {!isFirebaseConfigured && (
                <>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
                      {t.admin.recoveryKey}
                    </label>
                    <PasswordInput
                      required
                      dir="ltr"
                      value={recoveryKey}
                      onChange={(e) => setRecoveryKey(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#C0BDB8] text-sm outline-none focus:border-[#1A1714]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
                      {t.admin.newPassword}
                    </label>
                    <PasswordInput
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#C0BDB8] text-sm outline-none focus:border-[#1A1714]"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-[#1A1714] text-white text-xs tracking-[0.2em] uppercase hover:bg-[#4A2E20] transition-colors cursor-pointer"
              >
                {t.admin.sendReset}
              </button>

              <button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setLoginError('');
                }}
                className="w-full text-center text-xs text-[#676869] hover:text-[#1A1714] underline underline-offset-4 cursor-pointer"
              >
                {t.admin.backToLogin}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
                  {t.admin.email}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#C0BDB8] text-sm outline-none focus:border-[#1A1714]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
                  {t.admin.password}
                </label>
                <PasswordInput
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#C0BDB8] text-sm outline-none focus:border-[#1A1714]"
                />
              </div>

              {!isFirebaseConfigured && (
                <p className="text-[11px] text-[#4A2E20] bg-[#EFE9DF] px-3 py-2">
                  {t.admin.demoHint}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-[#1A1714] text-white text-xs tracking-[0.2em] uppercase hover:bg-[#4A2E20] transition-colors cursor-pointer"
              >
                {t.admin.signIn}
              </button>

              <button
                type="button"
                onClick={() => {
                  setResetMode(true);
                  setLoginError('');
                  setResetMessage('');
                }}
                className="w-full text-center text-xs text-[#676869] hover:text-[#1A1714] underline underline-offset-4 cursor-pointer"
              >
                {t.admin.forgotPassword}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const visibleOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter);

  const newOrdersCount = orders.filter((o) => o.status === 'new').length;

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1A1714]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[#1A1714] text-white">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <OzenLogo inverted size="sm" />
            <span className="hidden sm:inline text-[11px] uppercase tracking-widest text-[#C6A355] border-s border-white/20 ps-3">
              Admin · {isFirebaseConfigured ? 'Firebase' : 'Local Mode'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-[10px]">
              {(['fr', 'ar', 'en'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-1.5 py-0.5 uppercase cursor-pointer ${
                    lang === code ? 'text-[#C6A355] font-semibold' : 'text-white/70'
                  }`}
                >
                  {code === 'ar' ? 'عربي' : code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 text-xs hover:bg-white/10 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.admin.viewStore}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-xs text-white/80 hover:text-white cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Mobile-Friendly Navigation Tabs */}
        <div className="bg-[#EFE9DF] text-[#1A1714] border-b border-[#DCD6CC]">
          <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto gap-1 sm:gap-4">
            {(
              [
                { id: 'orders', label: t.admin.tabs.orders, icon: ShoppingBag, badge: newOrdersCount },
                { id: 'products', label: t.admin.tabs.products, icon: Package, badge: products.length },
                { id: 'sections', label: t.admin.tabs.sections, icon: FolderPlus, badge: sections.length },
                { id: 'settings', label: t.admin.tabs.settings, icon: SettingsIcon },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2 px-4 py-3 text-xs uppercase tracking-wider whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    tab === item.id
                      ? 'border-[#1A1714] text-[#1A1714] font-semibold'
                      : 'border-transparent text-[#676869] hover:text-[#1A1714]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {'badge' in item && typeof item.badge === 'number' && (
                    <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#1A1714] text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        {/* TAB 1: ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {(['all', 'new', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`px-3 py-1.5 text-xs uppercase tracking-wider cursor-pointer ${
                      orderFilter === st
                        ? 'bg-[#1A1714] text-white'
                        : 'bg-[#EFE9DF] text-[#1A1714]'
                    }`}
                  >
                    {st === 'all' ? t.admin.orders.allStatuses : t.admin.orders.statuses[st]}
                  </button>
                )
              )}
            </div>

            {visibleOrders.length === 0 ? (
              <div className="p-12 text-center bg-white/60 border border-[#DCD6CC] text-sm text-[#676869]">
                {t.admin.orders.noOrders}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white/85 border border-[#DCD6CC] p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-medium text-base">{order.customerName}</h3>
                        <p className="text-xs text-[#676869]" dir="ltr">
                          {order.phone} · {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <select
                        value={order.status}
                        onChange={(e) =>
                          onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                        }
                        className="px-2.5 py-1 text-xs border border-[#C0BDB8] bg-[#F7F4EE]"
                      >
                        {(
                          ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]
                        ).map((st) => (
                          <option key={st} value={st}>
                            {t.admin.orders.statuses[st]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="text-xs bg-[#EFE9DF]/70 p-3 space-y-1">
                      <p>
                        <strong>{order.wilayaName}</strong> — {order.commune} (
                        {order.deliveryType === 'home'
                          ? t.checkout.homeDelivery
                          : t.checkout.deskDelivery}
                        )
                      </p>
                      {order.items.map((item, i) => (
                        <p key={i}>
                          • {item.title} ({item.color} / {item.size}) × {item.quantity}
                        </p>
                      ))}
                      {order.notes && <p className="italic text-[#676869]">"{order.notes}"</p>}
                      <p className="pt-1 font-semibold text-sm">
                        {t.checkout.total}: {order.totalDzd.toLocaleString()} {t.catalog.currency}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <a
                        href={`tel:${order.phone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1714] text-white text-xs"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {t.admin.orders.call}
                      </a>
                      <a
                        href={buildWhatsappLink(
                          order.phone,
                          `Salam ${order.customerName}, nous confirmons votre commande OZEN Store (${order.totalDzd} DZD).`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#1A1714] text-xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {t.admin.orders.whatsapp}
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(t.admin.orders.deleteConfirm)) {
                            onDeleteOrder(order.id);
                          }
                        }}
                        className="ms-auto p-1.5 text-[#676869] hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <p className="text-xs text-[#676869]">
                {isCloudinaryConfigured
                  ? 'Cloudinary CDN active'
                  : 'Local WebP image compression active (works offline & free)'}
              </p>
              <button
                type="button"
                onClick={openNewProductForm}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1A1714] text-white text-xs uppercase tracking-wider hover:bg-[#4A2E20] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {t.admin.products.addProduct}
              </button>
            </div>

            {showProductForm && (
              <form
                onSubmit={handleSaveProductSubmit}
                className="bg-white/90 border border-[#DCD6CC] p-5 sm:p-6 space-y-4"
              >
                <h3 className="font-serif-editorial text-2xl">
                  {editingProduct ? t.admin.products.editProduct : t.admin.products.addProduct}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.products.titleFr} *
                    </label>
                    <input
                      required
                      value={pTitleFr}
                      onChange={(e) => setPTitleFr(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.products.titleAr}
                    </label>
                    <input
                      dir="rtl"
                      value={pTitleAr}
                      onChange={(e) => setPTitleAr(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.products.titleEn}
                    </label>
                    <input
                      value={pTitleEn}
                      onChange={(e) => setPTitleEn(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.products.section}
                    </label>
                    <select
                      value={pSectionId}
                      onChange={(e) => setPSectionId(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    >
                      {sections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name[lang] || s.name.fr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.products.price} *
                    </label>
                    <input
                      type="number"
                      required
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.products.oldPrice}
                    </label>
                    <input
                      type="number"
                      value={pOldPrice}
                      onChange={(e) => setPOldPrice(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.products.descFr}
                    </label>
                    <textarea
                      rows={2}
                      value={pDescFr}
                      onChange={(e) => setPDescFr(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.products.descAr}
                    </label>
                    <textarea
                      rows={2}
                      dir="rtl"
                      value={pDescAr}
                      onChange={(e) => setPDescAr(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.products.descEn}
                    </label>
                    <textarea
                      rows={2}
                      value={pDescEn}
                      onChange={(e) => setPDescEn(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.products.sizes}
                    </label>
                    <input
                      value={pSizes}
                      onChange={(e) => setPSizes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] uppercase text-[#676869]">
                        {t.admin.products.colors}
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setPColors((prev) => [...prev, { name: '', hex: '#4A2E20' }])
                        }
                        className="text-xs underline cursor-pointer"
                      >
                        {t.admin.products.addColor}
                      </button>
                    </div>
                    <div className="space-y-2">
                      {pColors.map((col, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="color"
                            value={col.hex}
                            onChange={(e) => {
                              const next = [...pColors];
                              next[idx] = { ...col, hex: e.target.value };
                              setPColors(next);
                            }}
                            className="w-9 h-9 p-0.5 bg-white border border-[#C0BDB8]"
                          />
                          <input
                            placeholder="Ex: Marron"
                            value={col.name}
                            onChange={(e) => {
                              const next = [...pColors];
                              next[idx] = { ...col, name: e.target.value };
                              setPColors(next);
                            }}
                            className="flex-1 px-3 py-1.5 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPColors((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="p-1.5 text-[#676869] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-[11px] uppercase text-[#676869] mb-2">
                    {t.admin.products.photos}
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 border border-dashed border-[#1A1714] bg-[#EFE9DF]/60 text-xs cursor-pointer hover:bg-[#EFE9DF]">
                      <ImagePlus className="w-4 h-4" />
                      {uploadingImg ? '...' : t.admin.products.uploadPhotos}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleImageFiles(e.target.files)}
                        className="hidden"
                      />
                    </label>

                    <div className="flex gap-2 overflow-x-auto py-1 flex-1">
                      {pImages.map((img, i) => (
                        <div key={i} className="relative shrink-0 w-16 h-24 bg-[#F2F2F4]">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setPImages((prev) => prev.filter((_, idx) => idx !== i))
                            }
                            className="absolute -top-1.5 -end-1.5 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pInStock}
                    onChange={(e) => setPInStock(e.target.checked)}
                  />
                  {t.admin.products.inStockLabel}
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#1A1714] text-white text-xs uppercase tracking-wider cursor-pointer"
                  >
                    {t.admin.products.save}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="px-6 py-2.5 border border-[#C0BDB8] text-xs uppercase tracking-wider cursor-pointer"
                  >
                    {t.admin.products.cancel}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="bg-white/85 border border-[#DCD6CC] p-4 flex gap-4 items-center"
                >
                  <img
                    src={p.images[0] || '/images/abaya-marron.jpg'}
                    alt={p.title[lang] || p.title.fr}
                    className="w-16 h-24 object-cover bg-[#F2F2F4] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">
                      {p.title[lang] || p.title.fr}
                    </h4>
                    <p className="text-xs text-[#676869] mt-0.5">
                      {p.priceDzd.toLocaleString()} {t.catalog.currency} ·{' '}
                      {p.inStock ? t.catalog.inStock : t.catalog.soldOut}
                    </p>
                    <div className="flex gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => openEditProductForm(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#C0BDB8] text-xs hover:bg-[#EFE9DF] cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(t.admin.products.deleteConfirm)) {
                            onDeleteProduct(p.id);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#C0BDB8] text-xs text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SECTIONS */}
        {tab === 'sections' && (
          <div className="max-w-3xl space-y-6">
            <form
              onSubmit={handleAddSection}
              className="bg-white/85 border border-[#DCD6CC] p-5 space-y-4"
            >
              <h3 className="font-serif-editorial text-2xl">{t.admin.sections.addSection}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder={t.admin.sections.nameFr}
                  value={sNameFr}
                  onChange={(e) => setSNameFr(e.target.value)}
                  className="px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                />
                <input
                  dir="rtl"
                  placeholder={t.admin.sections.nameAr}
                  value={sNameAr}
                  onChange={(e) => setSNameAr(e.target.value)}
                  className="px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                />
                <input
                  placeholder={t.admin.sections.nameEn}
                  value={sNameEn}
                  onChange={(e) => setSNameEn(e.target.value)}
                  className="px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#1A1714] text-white text-xs uppercase tracking-wider cursor-pointer"
              >
                {t.admin.sections.save}
              </button>
            </form>

            <div className="space-y-2">
              {sections.map((sec) => (
                <div
                  key={sec.id}
                  className="bg-white/85 border border-[#DCD6CC] px-4 py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium">{sec.name.fr}</p>
                    <p className="text-xs text-[#676869]">
                      AR: {sec.name.ar} · EN: {sec.name.en}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.admin.sections.deleteConfirm)) {
                        onDeleteSection(sec.id);
                      }
                    }}
                    className="p-1.5 text-[#676869] hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SETTINGS & 69 WILAYAS RATES */}
        {tab === 'settings' && (
          <form onSubmit={handleSaveAllSettings} className="space-y-6 max-w-4xl">
            <div className="bg-white/85 border border-[#DCD6CC] p-5 space-y-4">
              <h3 className="font-serif-editorial text-2xl">{t.admin.settings.brandInfo}</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase text-[#676869] mb-1">
                    {t.admin.settings.whatsappLabel}
                  </label>
                  <input
                    dir="ltr"
                    value={draftSettings.whatsappPhone}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, whatsappPhone: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-[#676869] mb-1">
                    {t.admin.settings.instagramLabel}
                  </label>
                  <input
                    dir="ltr"
                    value={draftSettings.instagramUrl}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, instagramUrl: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase text-[#676869] mb-1">
                  {t.admin.settings.announcementLabel}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    value={draftSettings.announcement.fr}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        announcement: { ...draftSettings.announcement, fr: e.target.value },
                      })
                    }
                    placeholder="FR"
                    className="px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-xs"
                  />
                  <input
                    dir="rtl"
                    value={draftSettings.announcement.ar}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        announcement: { ...draftSettings.announcement, ar: e.target.value },
                      })
                    }
                    placeholder="AR"
                    className="px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-xs"
                  />
                  <input
                    value={draftSettings.announcement.en}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        announcement: { ...draftSettings.announcement, en: e.target.value },
                      })
                    }
                    placeholder="EN"
                    className="px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase text-[#676869] mb-1">
                  {t.admin.settings.heroTitleLabel}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    value={draftSettings.heroTitle.fr}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        heroTitle: { ...draftSettings.heroTitle, fr: e.target.value },
                      })
                    }
                    className="px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-xs"
                  />
                  <input
                    dir="rtl"
                    value={draftSettings.heroTitle.ar}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        heroTitle: { ...draftSettings.heroTitle, ar: e.target.value },
                      })
                    }
                    className="px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-xs"
                  />
                  <input
                    value={draftSettings.heroTitle.en}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        heroTitle: { ...draftSettings.heroTitle, en: e.target.value },
                      })
                    }
                    className="px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-xs"
                  />
                </div>
              </div>
            </div>

            {/* 69 Wilayas Delivery Rate Editor */}
            <div className="bg-white/85 border border-[#DCD6CC] p-5 space-y-4">
              <h3 className="font-serif-editorial text-2xl">
                {t.admin.settings.wilayaRatesTitle}
              </h3>

              <div className="flex flex-wrap items-end gap-3 bg-[#EFE9DF] p-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#676869]">
                    {t.admin.settings.bulkHomeLabel}
                  </label>
                  <input
                    type="number"
                    value={bulkHome}
                    onChange={(e) => setBulkHome(e.target.value)}
                    className="w-28 px-2.5 py-1.5 bg-white border border-[#C0BDB8] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-[#676869]">
                    {t.admin.settings.bulkDeskLabel}
                  </label>
                  <input
                    type="number"
                    value={bulkDesk}
                    onChange={(e) => setBulkDesk(e.target.value)}
                    className="w-28 px-2.5 py-1.5 bg-white border border-[#C0BDB8] text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyBulkRates}
                  className="px-4 py-1.5 bg-[#1A1714] text-white text-xs cursor-pointer"
                >
                  {t.admin.settings.applyAll}
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto border border-[#DCD6CC] divide-y divide-[#EFE9DF]">
                {ALGERIA_WILAYAS.map((w) => {
                  const current = draftSettings.wilayaRates[w.code] || {
                    home: w.defaultHome,
                    desk: w.defaultDesk,
                  };
                  return (
                    <div
                      key={w.code}
                      className="px-3 py-2 flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="font-medium">
                        {w.code} - {lang === 'ar' ? w.nameAr : w.nameFr}
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          aria-label="Home"
                          value={current.home}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({
                              ...prev,
                              wilayaRates: {
                                ...prev.wilayaRates,
                                [w.code]: { ...current, home: Number(e.target.value) || 0 },
                              },
                            }))
                          }
                          className="w-20 px-2 py-1 bg-[#F7F4EE] border border-[#C0BDB8]"
                        />
                        <input
                          type="number"
                          aria-label="Stop-Desk"
                          value={current.desk}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({
                              ...prev,
                              wilayaRates: {
                                ...prev.wilayaRates,
                                [w.code]: { ...current, desk: Number(e.target.value) || 0 },
                              },
                            }))
                          }
                          className="w-20 px-2 py-1 bg-[#F7F4EE] border border-[#C0BDB8]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {!isFirebaseConfigured && (
              <div className="bg-white/85 border border-[#DCD6CC] p-5 space-y-4">
                <h3 className="font-serif-editorial text-2xl">{t.admin.loginTitle}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.email}
                    </label>
                    <input
                      type="email"
                      value={accountEmail}
                      onChange={(e) => setAccountEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.newPassword}
                    </label>
                    <PasswordInput
                      minLength={6}
                      placeholder="••••••"
                      value={accountPassword}
                      onChange={(e) => setAccountPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-[#676869] mb-1">
                      {t.admin.newRecoveryKey}
                    </label>
                    <PasswordInput
                      minLength={6}
                      placeholder="••••••"
                      value={accountRecoveryKey}
                      onChange={(e) => setAccountRecoveryKey(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-4">
              <button
                type="submit"
                className="px-7 py-3 bg-[#1A1714] text-white text-xs tracking-[0.2em] uppercase hover:bg-[#4A2E20] cursor-pointer"
              >
                {t.admin.settings.saveSettings}
              </button>
              {settingsSavedMsg && (
                <span className="text-xs text-[#4A2E20] font-medium">
                  {t.admin.settings.savedToast}
                </span>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

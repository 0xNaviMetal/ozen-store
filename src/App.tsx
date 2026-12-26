import { useEffect, useState } from 'react';
import { TRANSLATIONS } from './data/i18n';
import {
  INITIAL_PRODUCTS,
  INITIAL_SECTIONS,
  INITIAL_SETTINGS,
} from './data/initialStore';
import {
  checkAdminSession,
  createOrder,
  fetchAdminOrders,
  fetchStoreData,
  removeOrder,
  removeProduct,
  removeSection,
  saveProduct,
  saveSection,
  saveSettingsAndAccount,
  updateOrderStatus,
} from './services/storage';
import {
  Language,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  Section,
  StoreSettings,
} from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';

export function App() {
  const [lang, setLang] = useState<Language>('fr');
  const [isAdminRoute, setIsAdminRoute] = useState(() =>
    window.location.pathname.startsWith('/admin') || window.location.hash === '#/admin'
  );

  const [sections, setSections] = useState<Section[]>(INITIAL_SECTIONS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [cloudConnected, setCloudConnected] = useState(false);

  const [activeSectionId, setActiveSectionId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [isAdminSession, setIsAdminSession] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const reloadStore = async () => {
    const data = await fetchStoreData();
    setSections(data.sections);
    setProducts(data.products);
    setSettings(data.settings);
    setOrders(data.orders);
    setCloudConnected(data.cloudConnected);
  };

  useEffect(() => {
    reloadStore();
    checkAdminSession().then((sess) => {
      setIsAdminSession(sess.authenticated);
      if (sess.email) setAdminEmail(sess.email);
    });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setIsAdminRoute(
        window.location.pathname.startsWith('/admin') || window.location.hash === '#/admin'
      );
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  const navigateAdmin = (open: boolean) => {
    setIsAdminRoute(open);
    window.history.pushState({}, '', open ? '/admin' : '/');
    reloadStore();
  };

  const handleAddToCart = (item: OrderItem) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === item.productId &&
          i.color === item.color &&
          i.size === item.size
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
        return next;
      }
      return [...prev, item];
    });
  };

  const handleSubmitOrder = async (order: Order) => {
    const saved = await createOrder(order);
    setOrders((prev) => (prev.some((o) => o.id === saved.id) ? prev : [saved, ...prev]));
  };

  const handleSaveProduct = async (product: Product) => {
    const saved = await saveProduct(product);
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  const handleDeleteProduct = async (id: string) => {
    await removeProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaveSection = async (section: Section) => {
    await saveSection(section);
    setSections((prev) => {
      const idx = prev.findIndex((s) => s.id === section.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = section;
        return next;
      }
      return [...prev, section];
    });
  };

  const handleDeleteSection = async (id: string) => {
    await removeSection(id);
    setSections((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateOrderStatus = async (id: string, status: OrderStatus) => {
    await updateOrderStatus(id, status);
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const handleDeleteOrder = async (id: string) => {
    await removeOrder(id);
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const handleSaveSettings = async (
    next: StoreSettings,
    account?: { email?: string; newPassword?: string; newRecoveryKey?: string }
  ) => {
    const res = await saveSettingsAndAccount(next, account);
    setSettings(next);
    if (res.email) setAdminEmail(res.email);
  };

  const handleAuthChange = async (authenticated: boolean, email?: string) => {
    setIsAdminSession(authenticated);
    if (email) setAdminEmail(email);
    if (authenticated) {
      const freshOrders = await fetchAdminOrders();
      setOrders(freshOrders);
    } else {
      setOrders([]);
    }
  };

  if (isAdminRoute) {
    return (
      <AdminDashboard
        lang={lang}
        onChangeLang={setLang}
        t={t}
        sections={sections}
        products={products}
        orders={orders}
        settings={settings}
        cloudConnected={cloudConnected}
        initialAuthenticated={isAdminSession}
        initialAdminEmail={adminEmail}
        onBackToStore={() => navigateAdmin(false)}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onSaveSection={handleSaveSection}
        onDeleteSection={handleDeleteSection}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onDeleteOrder={handleDeleteOrder}
        onSaveSettings={handleSaveSettings}
        onAuthChange={handleAuthChange}
      />
    );
  }

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#1A1714]">
      <Header
        settings={settings}
        sections={sections}
        activeSectionId={activeSectionId}
        onSelectSection={setActiveSectionId}
        lang={lang}
        onChangeLang={setLang}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        showAdminShortcut={isAdminSession}
        onOpenAdmin={() => navigateAdmin(true)}
        t={t}
      />

      <main className="flex-1">
        <Hero settings={settings} lang={lang} t={t} />

        <ProductGrid
          products={products}
          sections={sections}
          activeSectionId={activeSectionId}
          onSelectSection={setActiveSectionId}
          searchQuery={searchQuery}
          onOpenProduct={setSelectedProduct}
          lang={lang}
          t={t}
        />
      </main>

      <Footer
        settings={settings}
        sections={sections}
        lang={lang}
        onChangeLang={setLang}
        t={t}
        onSelectSection={setActiveSectionId}
        showAdminShortcut={isAdminSession}
        onOpenAdmin={() => navigateAdmin(true)}
      />

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          settings={settings}
          lang={lang}
          t={t}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onSubmitOrder={handleSubmitOrder}
        />
      )}

      <CartDrawer
        open={cartOpen}
        items={cart}
        settings={settings}
        lang={lang}
        t={t}
        onClose={() => setCartOpen(false)}
        onRemoveItem={(idx) => setCart((prev) => prev.filter((_, i) => i !== idx))}
        onClearCart={() => setCart([])}
        onSubmitOrder={handleSubmitOrder}
      />
    </div>
  );
}

export default App;

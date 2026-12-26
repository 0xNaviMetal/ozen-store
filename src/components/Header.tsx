import { useEffect, useState } from 'react';
import { Globe, Instagram, Menu, Search, ShoppingBag, ShieldCheck, X } from 'lucide-react';
import { Language, Section, StoreSettings } from '../types';
import { Translations } from '../data/i18n';
import { OzenLogo } from './OzenLogo';

interface HeaderProps {
  settings: StoreSettings;
  sections: Section[];
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  cartCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  showAdminShortcut: boolean;
  onOpenAdmin: () => void;
  t: Translations;
}

export function Header({
  settings,
  sections,
  activeSectionId,
  onSelectSection,
  lang,
  onChangeLang,
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchChange,
  showAdminShortcut,
  onOpenAdmin,
  t,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id: string) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
    const el = document.getElementById('collection');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 transition-colors duration-300">
      {/* Top Announcement Bar (Chic & Modesty style) */}
      <div className="bg-[#1A1714] text-white text-[11px] sm:text-xs">
        <div className="max-w-7xl mx-auto px-4 h-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="inline-flex items-center gap-1.5 text-white/85 hover:text-[#C6A355] transition-colors"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span dir="ltr" className="hidden sm:inline">{settings.instagramHandle}</span>
            </a>
          </div>

          <p className="truncate text-center font-light tracking-wide text-white/95">
            {settings.announcement[lang]}
          </p>

          <div className="flex items-center gap-1 shrink-0">
            <Globe className="w-3 h-3 text-[#C6A355] hidden sm:inline" />
            {(['fr', 'ar', 'en'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`px-1.5 py-0.5 uppercase text-[10px] tracking-wider transition-colors cursor-pointer ${
                  lang === code
                    ? 'text-[#C6A355] font-semibold underline underline-offset-4'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {code === 'ar' ? 'عربي' : code}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Editorial Navbar */}
      <div
        className={`transition-colors duration-150 ${
          scrolled || searchOpen || mobileMenuOpen
            ? 'bg-[#F7F4EE]/95 backdrop-blur-md border-b border-[#DCD6CC] text-[#1A1714]'
            : 'bg-gradient-to-b from-black/45 to-transparent text-white'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Mobile menu toggle + Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu"
              className="md:hidden p-1.5 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="shrink-0"
            >
              <OzenLogo inverted={!scrolled && !searchOpen && !mobileMenuOpen} size="sm" />
            </a>
          </div>

          {/* Center Dynamic Sections Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-[13px] tracking-wide">
            <button
              type="button"
              onClick={() => handleNavClick('all')}
              className={`cursor-pointer transition-opacity hover:opacity-70 ${
                activeSectionId === 'all' ? 'underline underline-offset-8' : ''
              }`}
            >
              {t.nav.all}
            </button>
            {sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleNavClick(sec.id)}
                className={`cursor-pointer transition-opacity hover:opacity-70 ${
                  activeSectionId === sec.id ? 'underline underline-offset-8' : ''
                }`}
              >
                {sec.name[lang] || sec.name.fr}
              </button>
            ))}
          </nav>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={t.nav.search}
              className="p-1.5 hover:opacity-70 transition-opacity cursor-pointer"
            >
              <Search className="w-5 h-5 stroke-[1.5]" />
            </button>

            {showAdminShortcut && (
              <button
                type="button"
                onClick={onOpenAdmin}
                aria-label={t.nav.admin}
                title={t.nav.admin}
                className="p-1.5 hover:opacity-70 transition-opacity cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5 stroke-[1.5]" />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={t.nav.cart}
              className="relative p-1.5 hover:opacity-70 transition-opacity cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#4A2E20] text-white text-[10px] font-medium flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#DCD6CC] bg-[#F7F4EE] text-[#1A1714]">
            <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
              <Search className="w-4 h-4 text-[#676869]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  const el = document.getElementById('collection');
                  if (el && e.target.value.length === 1) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                placeholder={t.nav.searchPlaceholder}
                autoFocus
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#676869]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="text-xs text-[#676869] hover:text-[#1A1714] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#DCD6CC] bg-[#F7F4EE] text-[#1A1714] px-4 py-4 space-y-2">
            <button
              type="button"
              onClick={() => handleNavClick('all')}
              className="block w-full text-start py-2 text-sm border-b border-[#EFE9DF]"
            >
              {t.nav.all}
            </button>
            {sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleNavClick(sec.id)}
                className="block w-full text-start py-2 text-sm border-b border-[#EFE9DF]"
              >
                {sec.name[lang] || sec.name.fr}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}

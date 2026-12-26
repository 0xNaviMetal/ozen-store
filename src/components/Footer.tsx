import {
  Banknote,
  Clock,
  Headphones,
  Lock,
  MapPin,
  Phone,
  RefreshCw,
  Truck,
} from 'lucide-react';
import { Translations } from '../data/i18n';
import { Language, Section, StoreSettings } from '../types';
import { OzenLogo } from './OzenLogo';
import { buildWhatsappLink } from './CodCheckoutForm';

interface FooterProps {
  settings: StoreSettings;
  sections: Section[];
  lang: Language;
  onChangeLang: (lang: Language) => void;
  t: Translations;
  onSelectSection: (id: string) => void;
  showAdminShortcut: boolean;
  onOpenAdmin: () => void;
}

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.33 4.96L2 22l5.26-1.38a9.86 9.86 0 0 0 4.78 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2Zm5.76 14.08c-.24.68-1.42 1.3-1.97 1.38-.5.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.3-5.07-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.31.4-.45.54-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.65-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.96.3.15.5.22.57.34.08.13.08.73-.16 1.41Z" />
    </svg>
  );
}

export function Footer({
  settings,
  sections,
  lang,
  onChangeLang,
  t,
  onSelectSection,
  showAdminShortcut,
  onOpenAdmin,
}: FooterProps) {
  const scrollToCollection = (sectionId: string) => {
    onSelectSection(sectionId);
    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
  };

  const regionLabel =
    lang === 'ar'
      ? '69 ولاية · الجزائر'
      : lang === 'en'
      ? '69 Wilayas · Algeria'
      : '69 Wilayas · Algérie';

  const contactTitle =
    lang === 'ar' ? 'تواصل معنا' : lang === 'en' ? 'Contact Us' : 'Nous contacter';

  return (
    <footer>
      {/* Brand Manifesto Band on Ivory (#F7F4EE) so it cleanly separates from Sand Trust Bar */}
      <section className="bg-[#F7F4EE] py-12 sm:py-14 px-4 text-center border-t border-[#DCD6CC]/70">
        <div className="max-w-2xl mx-auto space-y-2.5">
          <h2 className="font-serif-editorial text-2xl sm:text-3xl tracking-[0.14em] uppercase text-[#1A1714]">
            {settings.manifestoTitle[lang]}
          </h2>
          <p className="text-xs sm:text-sm text-[#676869] leading-relaxed">
            {settings.manifestoBody[lang]}
          </p>
        </div>
      </section>

      {/* 3-Column Trust Bar (#EFE9DF) */}
      <section className="bg-[#EFE9DF] border-y border-[#DCD6CC] py-10 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="space-y-2">
            <Truck className="w-6 h-6 mx-auto text-[#1A1714] stroke-[1.3]" />
            <h3 className="font-serif-editorial text-lg text-[#1A1714]">
              {t.trust.deliveryTitle}
            </h3>
            <p className="text-xs text-[#676869] max-w-xs mx-auto">{t.trust.deliveryDesc}</p>
          </div>

          <div className="space-y-2 md:border-x md:border-[#DCD6CC]/80 md:px-6">
            <Banknote className="w-6 h-6 mx-auto text-[#1A1714] stroke-[1.3]" />
            <h3 className="font-serif-editorial text-lg text-[#1A1714]">
              {t.trust.codTitle}
            </h3>
            <p className="text-xs text-[#676869] max-w-xs mx-auto">{t.trust.codDesc}</p>
          </div>

          <div className="space-y-2">
            <Headphones className="w-6 h-6 mx-auto text-[#1A1714] stroke-[1.3]" />
            <h3 className="font-serif-editorial text-lg text-[#1A1714]">
              {t.trust.supportTitle}
            </h3>
            <p className="text-xs text-[#676869] max-w-xs mx-auto">{t.trust.supportDesc}</p>
          </div>
        </div>
      </section>

      {/* Organized Contact & Store Footer (#F7F4EE) */}
      <div className="bg-[#F7F4EE] py-12 sm:py-14 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Column 1: Brand + Organized Contact Channels with Dedicated Icons */}
          <div className="lg:col-span-5 space-y-5">
            <OzenLogo showTagline />

            <div className="space-y-2.5 pt-1">
              <h4 className="text-[11px] uppercase tracking-[0.2em] text-[#1A1714] font-semibold">
                {contactTitle}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md">
                {/* Phone Contact */}
                <a
                  href={`tel:${settings.whatsappPhone}`}
                  className="flex items-center gap-3 p-2.5 bg-white/75 border border-[#DCD6CC] hover:border-[#1A1714] transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#EFE9DF] text-[#1A1714] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 stroke-[1.6]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#676869]">
                      {lang === 'ar' ? 'الهاتف' : lang === 'en' ? 'Phone' : 'Téléphone'}
                    </p>
                    <p dir="ltr" className="text-xs font-medium text-[#1A1714] truncate">
                      {settings.whatsappPhone}
                    </p>
                  </div>
                </a>

                {/* WhatsApp Contact */}
                <a
                  href={buildWhatsappLink(
                    settings.whatsappPhone,
                    'Bonjour OZEN Store, je souhaite des informations.'
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 p-2.5 bg-white/75 border border-[#DCD6CC] hover:border-[#1A1714] transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#1A1714] text-[#C6A355] flex items-center justify-center shrink-0">
                    <WhatsAppIcon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#676869]">
                      WhatsApp
                    </p>
                    <p dir="ltr" className="text-xs font-medium text-[#1A1714] truncate">
                      {settings.whatsappPhone}
                    </p>
                  </div>
                </a>

                {/* Instagram Contact */}
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 p-2.5 bg-white/75 border border-[#DCD6CC] hover:border-[#1A1714] transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#EFE9DF] text-[#4A2E20] flex items-center justify-center shrink-0">
                    <InstagramIcon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#676869]">
                      Instagram
                    </p>
                    <p dir="ltr" className="text-xs font-medium text-[#1A1714] truncate">
                      {settings.instagramHandle}
                    </p>
                  </div>
                </a>

                {/* Availability / Coverage */}
                <div className="flex items-center gap-3 p-2.5 bg-white/50 border border-[#DCD6CC]/80">
                  <span className="w-8 h-8 rounded-full bg-[#EFE9DF] text-[#1A1714] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 stroke-[1.6]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#676869]">
                      {lang === 'ar' ? 'التوصيل' : lang === 'en' ? 'Delivery' : 'Livraison'}
                    </p>
                    <p className="text-xs font-medium text-[#1A1714] truncate">
                      {regionLabel}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Dynamic Store Sections */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-[#1A1714] font-semibold">
              {t.footer.navigationTitle}
            </h4>
            <ul className="space-y-2.5 text-xs text-[#676869]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToCollection('all')}
                  className="hover:text-[#1A1714] transition-colors cursor-pointer"
                >
                  {t.nav.all}
                </button>
              </li>
              {sections.map((sec) => (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => scrollToCollection(sec.id)}
                    className="hover:text-[#1A1714] transition-colors cursor-pointer"
                  >
                    {sec.name[lang] || sec.name.fr}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Policies & Guarantees with Icons */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-[#1A1714] font-semibold">
              {t.footer.infoTitle}
            </h4>
            <ul className="space-y-2.5 text-xs text-[#676869]">
              <li className="flex items-center gap-2">
                <Banknote className="w-3.5 h-3.5 text-[#4A2E20] shrink-0" />
                <span>{t.footer.codPolicy}</span>
              </li>
              <li className="flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 text-[#4A2E20] shrink-0" />
                <span>{t.footer.exchangePolicy}</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#4A2E20] shrink-0" />
                <span>{regionLabel}</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Language Switcher & Team Portal */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-[#1A1714] font-semibold">
              {lang === 'ar' ? 'اللغة' : lang === 'en' ? 'Language' : 'Langue'}
            </h4>
            <div className="flex items-center gap-1.5">
              {(['fr', 'ar', 'en'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-2.5 py-1 text-[11px] uppercase border transition-colors cursor-pointer ${
                    lang === code
                      ? 'bg-[#1A1714] text-white border-[#1A1714]'
                      : 'bg-white/60 text-[#676869] border-[#DCD6CC] hover:border-[#1A1714]'
                  }`}
                >
                  {code === 'ar' ? 'عربي' : code}
                </button>
              ))}
            </div>
            {showAdminShortcut && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 text-[11px] text-[#676869] hover:text-[#1A1714] transition-colors cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  <span>{t.footer.adminAccess}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-10 pt-6 pb-8 sm:pb-2 pe-12 sm:pe-14 border-t border-[#DCD6CC] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#676869]">
          <p dir="ltr">© {new Date().getFullYear()} OZEN Store DZ</p>
          <p>{t.footer.rights}</p>
          <p>{regionLabel}</p>
        </div>
      </div>

      {/* Floating WhatsApp Quick Button */}
      <a
        href={buildWhatsappLink(
          settings.whatsappPhone,
          'Bonjour OZEN Store, je souhaite commander.'
        )}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        title="WhatsApp"
        className="fixed bottom-4 end-4 z-30 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#1A1714] text-[#C6A355] shadow-lg border border-[#C6A355]/50 hover:bg-[#4A2E20] transition-colors"
      >
        <WhatsAppIcon className="w-5 h-5" />
      </a>
    </footer>
  );
}

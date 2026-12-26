import { Language, StoreSettings } from '../types';
import { Translations } from '../data/i18n';

interface HeroProps {
  settings: StoreSettings;
  lang: Language;
  t: Translations;
}

export function Hero({ settings, lang, t }: HeroProps) {
  const scrollToCollection = () => {
    const el = document.getElementById('collection');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="top" className="relative w-full h-[62dvh] min-h-[420px] sm:h-[70vh] max-h-[760px] overflow-hidden bg-[#2C1E16]">
      <img
        src={settings.heroImage}
        alt="OZEN Collection"
        className="w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/30" />

      <div className="absolute inset-0 max-w-7xl mx-auto px-6 sm:px-10 flex flex-col justify-end pb-14 sm:pb-20">
        <div className="max-w-xl text-white">
          <p className="text-[11px] sm:text-xs tracking-[0.26em] uppercase text-white/90 mb-3">
            {settings.heroEyebrow[lang]}
          </p>
          <h1 className="font-serif-editorial text-4xl sm:text-6xl font-normal leading-[1.08] mb-6">
            {settings.heroTitle[lang]}
          </h1>
          <button
            type="button"
            onClick={scrollToCollection}
            className="text-xs sm:text-[13px] tracking-[0.2em] uppercase border-b border-white/80 pb-1.5 hover:border-[#C6A355] hover:text-[#C6A355] transition-colors cursor-pointer"
          >
            {settings.heroCta[lang] || t.hero.shopNow}
          </button>
        </div>
      </div>
    </section>
  );
}

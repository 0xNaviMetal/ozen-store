import { useState } from 'react';
import { Language, Product, Section } from '../types';
import { Translations } from '../data/i18n';

interface ProductGridProps {
  products: Product[];
  sections: Section[];
  activeSectionId: string;
  onSelectSection: (id: string) => void;
  searchQuery: string;
  onOpenProduct: (product: Product) => void;
  lang: Language;
  t: Translations;
}

export function ProductGrid({
  products,
  sections,
  activeSectionId,
  onSelectSection,
  searchQuery,
  onOpenProduct,
  lang,
  t,
}: ProductGridProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filtered = products.filter((p) => {
    const matchSection = activeSectionId === 'all' || p.sectionId === activeSectionId;
    if (!matchSection) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title.fr.toLowerCase().includes(q) ||
      p.title.ar.toLowerCase().includes(q) ||
      p.title.en.toLowerCase().includes(q) ||
      p.colors.some((c) => c.name.toLowerCase().includes(q))
    );
  });

  const isSingleShowcase = filtered.length === 1 && !searchQuery.trim();

  return (
    <section id="collection" className="max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-20">
      {/* Header + Dynamic Section Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCD6CC] pb-5 mb-10">
        <div>
          <p className="text-[11px] tracking-[0.24em] uppercase text-[#676869] mb-1">
            OZEN STORE
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-normal text-[#1A1714]">
            {t.catalog.collectionTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onSelectSection('all')}
            className={`px-3.5 py-1.5 text-xs tracking-wider uppercase transition-colors cursor-pointer ${
              activeSectionId === 'all'
                ? 'bg-[#1A1714] text-white'
                : 'bg-[#EFE9DF] text-[#1A1714] hover:bg-[#e5dccd]'
            }`}
          >
            {t.nav.all}
          </button>
          {sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSection(sec.id)}
              className={`px-3.5 py-1.5 text-xs tracking-wider uppercase transition-colors cursor-pointer ${
                activeSectionId === sec.id
                  ? 'bg-[#1A1714] text-white'
                  : 'bg-[#EFE9DF] text-[#1A1714] hover:bg-[#e5dccd]'
              }`}
            >
              {sec.name[lang] || sec.name.fr}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-sm text-[#676869] bg-[#EFE9DF]/50">
          {t.catalog.emptySection}
        </div>
      ) : isSingleShowcase ? (
        /* Signature Split Showcase — compact on mobile so the whole card fits cleanly */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center bg-[#EFE9DF]/55 p-4 sm:p-8 border border-[#DCD6CC]/70">
          <div className="lg:col-span-6 grid grid-cols-2 gap-2.5 sm:gap-4">
            {filtered[0].images.slice(0, 2).map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onOpenProduct(filtered[0])}
                className="group relative aspect-[3/4] sm:aspect-[2/3] overflow-hidden bg-[#F2F2F4] cursor-pointer"
              >
                <img
                  src={img}
                  alt={filtered[0].title[lang] || filtered[0].title.fr}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
            ))}
          </div>

          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <span className="inline-block text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#4A2E20] border-b border-[#C6A355] pb-0.5">
              {t.catalog.featuredBadge}
            </span>

            <h3 className="font-serif-editorial text-2xl sm:text-4xl text-[#1A1714]">
              {filtered[0].title[lang] || filtered[0].title.fr}
            </h3>

            <div className="flex items-baseline gap-3">
              <span className="text-lg sm:text-xl font-semibold text-[#1A1714]">
                {filtered[0].priceDzd.toLocaleString()} {t.catalog.currency}
              </span>
              {filtered[0].oldPriceDzd && filtered[0].oldPriceDzd > filtered[0].priceDzd && (
                <span className="text-xs sm:text-sm text-[#676869] line-through">
                  {filtered[0].oldPriceDzd.toLocaleString()} {t.catalog.currency}
                </span>
              )}
              {!filtered[0].inStock && (
                <span className="text-xs uppercase tracking-wider text-[#676869]">
                  · {t.catalog.soldOut}
                </span>
              )}
            </div>

            <p className="hidden sm:block text-sm leading-relaxed text-[#676869]">
              {filtered[0].description[lang] || filtered[0].description.fr}
            </p>

            {/* Color Swatches */}
            {filtered[0].colors.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#676869]">
                <span className="uppercase tracking-wider">{t.catalog.colors}:</span>
                <div className="flex flex-wrap items-center gap-2">
                  {filtered[0].colors.map((c) => (
                    <span key={c.name} className="inline-flex items-center gap-1.5 text-[#1A1714]">
                      <span
                        className="w-3 h-3 rounded-full border border-[#DCD6CC]"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes Preview */}
            {filtered[0].sizes.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="uppercase tracking-wider text-[#676869] me-1">
                  {t.catalog.sizes}:
                </span>
                {filtered[0].sizes.map((s) => (
                  <span
                    key={s}
                    className="px-2 py-0.5 border border-[#DCD6CC] bg-[#F7F4EE] text-[#1A1714]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                onClick={() => onOpenProduct(filtered[0])}
                className="w-full sm:w-auto px-7 py-3 bg-[#1A1714] text-white text-xs tracking-[0.2em] uppercase hover:bg-[#4A2E20] transition-colors cursor-pointer"
              >
                {t.catalog.orderNow}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Chic & Modesty 2:3 Portrait Card Grid (Scales cleanly to 2, 3, 4, 20+ products) */
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-12">
          {filtered.map((product) => {
            const hasSecondImg = product.images.length > 1;
            const imgSrc =
              hoveredId === product.id && hasSecondImg
                ? product.images[1]
                : product.images[0] || '/images/abaya-marron.jpg';

            return (
              <article
                key={product.id}
                onMouseEnter={() => setHoveredId(product.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onOpenProduct(product)}
                className="group cursor-pointer"
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#F2F2F4]">
                  <img
                    src={imgSrc}
                    alt={product.title[lang] || product.title.fr}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                </div>

                {/* Minimal 2-line metadata below photo (Chic & Modesty pattern) */}
                <div className="mt-3 space-y-1">
                  <h3 className="text-[13px] sm:text-sm text-[#1A1714] font-normal leading-snug group-hover:underline underline-offset-4">
                    {product.title[lang] || product.title.fr}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#1A1714]">
                    <span>
                      {product.priceDzd.toLocaleString()} {t.catalog.currency}
                    </span>
                    {product.oldPriceDzd && product.oldPriceDzd > product.priceDzd && (
                      <span className="text-xs text-[#676869] line-through">
                        {product.oldPriceDzd.toLocaleString()} {t.catalog.currency}
                      </span>
                    )}
                    {!product.inStock && (
                      <span className="text-xs text-[#676869]">· {t.catalog.soldOut}</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

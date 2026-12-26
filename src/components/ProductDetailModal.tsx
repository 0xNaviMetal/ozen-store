import { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { Translations } from '../data/i18n';
import { Language, Order, OrderItem, Product, StoreSettings } from '../types';
import { CodCheckoutForm } from './CodCheckoutForm';

interface ProductDetailModalProps {
  product: Product;
  settings: StoreSettings;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onAddToCart: (item: OrderItem) => void;
  onSubmitOrder: (order: Order) => Promise<void>;
}

export function ProductDetailModal({
  product,
  settings,
  lang,
  t,
  onClose,
  onAddToCart,
  onSubmitOrder,
}: ProductDetailModalProps) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || '');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || '');
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);

  const images = product.images.length > 0 ? product.images : ['/images/abaya-marron.jpg'];

  const handleSelectColor = (colorName: string, imageIndex?: number) => {
    setSelectedColor(colorName);
    if (typeof imageIndex === 'number' && images[imageIndex]) {
      setActiveImgIdx(imageIndex);
    }
  };

  const stepImage = (delta: number) => {
    setActiveImgIdx((prev) => (prev + delta + images.length) % images.length);
  };

  const scrollThumbs = (delta: number) => {
    thumbStripRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const currentItem: OrderItem = {
    productId: product.id,
    title: product.title[lang] || product.title.fr,
    color: selectedColor || '-',
    size: selectedSize || '-',
    quantity,
    unitPriceDzd: product.priceDzd,
    image: images[activeImgIdx] || images[0],
  };

  const handleAddCart = () => {
    onAddToCart(currentItem);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const descriptionText = product.description[lang] || product.description.fr;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl bg-[#F7F4EE] text-[#1A1714] h-[100dvh] sm:h-auto sm:max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Always-Visible Sticky Top Modal Bar (fixes mobile scroll & top clipping) */}
        <div className="shrink-0 px-4 sm:px-6 h-12 bg-[#F7F4EE] border-b border-[#DCD6CC] flex items-center justify-between gap-3">
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#4A2E20] font-medium truncate">
            {product.title[lang] || product.title.fr}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.nav.close}
            className="p-1.5 -me-1.5 text-[#1A1714] hover:bg-[#EFE9DF] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body starting cleanly at y=0 */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 p-4 sm:p-7">
            {/* Left Gallery with Arrow Carousel + Compact Horizontal Thumbnail Strip */}
            <div className="lg:col-span-5 space-y-2.5">
              <div className="relative w-full aspect-[3/4] sm:aspect-[2/3] max-h-[52dvh] sm:max-h-none mx-auto bg-[#EFE9DF]/50 overflow-hidden">
                <img
                  src={images[activeImgIdx] || images[0]}
                  alt={product.title[lang] || product.title.fr}
                  className="w-full h-full object-cover object-top"
                />

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => stepImage(-1)}
                      aria-label="Previous image"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#F7F4EE]/90 text-[#1A1714] border border-[#DCD6CC] flex items-center justify-center shadow-sm hover:bg-[#1A1714] hover:text-white transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepImage(1)}
                      aria-label="Next image"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#F7F4EE]/90 text-[#1A1714] border border-[#DCD6CC] flex items-center justify-center shadow-sm hover:bg-[#1A1714] hover:text-white transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <span
                      dir="ltr"
                      className="absolute bottom-2.5 end-2.5 px-2.5 py-0.5 text-[11px] bg-[#1A1714]/80 text-white tracking-wider"
                    >
                      {activeImgIdx + 1} / {images.length}
                    </span>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="relative flex items-center gap-1.5">
                  {images.length > 4 && (
                    <button
                      type="button"
                      onClick={() => scrollThumbs(-180)}
                      aria-label="Scroll thumbnails left"
                      className="shrink-0 w-7 h-14 border border-[#DCD6CC] bg-white/80 hover:bg-[#EFE9DF] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  )}

                  <div
                    ref={thumbStripRef}
                    className="flex gap-2 overflow-x-auto scroll-smooth flex-1 pb-0.5"
                  >
                    {images.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveImgIdx(i)}
                        className={`shrink-0 w-14 sm:w-16 aspect-[2/3] overflow-hidden border-2 cursor-pointer transition-opacity ${
                          activeImgIdx === i
                            ? 'border-[#1A1714] opacity-100'
                            : 'border-transparent opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover object-top" />
                      </button>
                    ))}
                  </div>

                  {images.length > 4 && (
                    <button
                      type="button"
                      onClick={() => scrollThumbs(180)}
                      aria-label="Scroll thumbnails right"
                      className="shrink-0 w-7 h-14 border border-[#DCD6CC] bg-white/80 hover:bg-[#EFE9DF] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Right Details + Focused Order Section */}
            <div className="lg:col-span-7 space-y-4">
              <div>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[#1A1714]">
                  {product.title[lang] || product.title.fr}
                </h2>
                <div className="flex flex-wrap items-baseline gap-3 mt-1.5">
                  <span className="text-xl font-semibold text-[#1A1714]">
                    {product.priceDzd.toLocaleString()} {t.catalog.currency}
                  </span>
                  {product.oldPriceDzd && product.oldPriceDzd > product.priceDzd && (
                    <span className="text-sm text-[#676869] line-through">
                      {product.oldPriceDzd.toLocaleString()} {t.catalog.currency}
                    </span>
                  )}
                  <span
                    className={`text-[11px] uppercase tracking-wider px-2.5 py-0.5 ${
                      product.inStock
                        ? 'bg-[#EFE9DF] text-[#4A2E20]'
                        : 'bg-neutral-200 text-neutral-600'
                    }`}
                  >
                    {product.inStock ? t.catalog.inStock : t.catalog.soldOut}
                  </span>
                </div>
              </div>

              {/* Color Selection */}
              {product.colors.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#676869] mb-2">
                    {t.catalog.colors}:{' '}
                    <span className="text-[#1A1714] font-medium">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => handleSelectColor(c.name, c.imageIndex)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs border transition-colors cursor-pointer ${
                          selectedColor === c.name
                            ? 'border-[#1A1714] bg-[#1A1714] text-white'
                            : 'border-[#C0BDB8] bg-white/75 text-[#1A1714] hover:border-[#1A1714]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/60"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selection */}
              {product.sizes.length > 0 && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <p className="text-[11px] uppercase tracking-wider text-[#676869]">
                      {t.catalog.sizes}:{' '}
                      <span className="text-[#1A1714] font-medium">{selectedSize}</span>
                    </p>
                    <span dir="ltr" className="text-[11px] text-[#676869]">
                      {t.catalog.sizeGuide}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[44px] px-3.5 py-2 text-xs border transition-colors cursor-pointer ${
                          selectedSize === size
                            ? 'border-[#1A1714] bg-[#1A1714] text-white'
                            : 'border-[#C0BDB8] bg-white/75 text-[#1A1714] hover:border-[#1A1714]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity + Add to Bag */}
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#C0BDB8] bg-white/75">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 hover:bg-[#EFE9DF] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-sm font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2.5 hover:bg-[#EFE9DF] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAddCart}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#1A1714] bg-white/70 text-xs tracking-[0.16em] uppercase hover:bg-[#1A1714] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      {t.catalog.addedToCart}
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      {t.catalog.addToCart}
                    </>
                  )}
                </button>
              </div>

              {/* Upgraded Professional 1-Step Algerian COD Order Section */}
              {product.inStock && (
                <CodCheckoutForm
                  items={[currentItem]}
                  settings={settings}
                  lang={lang}
                  t={t}
                  onSubmitOrder={onSubmitOrder}
                  onSuccessDone={onClose}
                />
              )}

              {/* Collapsible Product Details (hidden by default so it doesn't distract from ordering) */}
              {descriptionText && (
                <div className="border-t border-[#DCD6CC] pt-3">
                  <button
                    type="button"
                    onClick={() => setShowDetails((v) => !v)}
                    className="w-full flex items-center justify-between text-xs uppercase tracking-wider text-[#676869] hover:text-[#1A1714] py-1 cursor-pointer"
                  >
                    <span>{t.catalog.detailsToggle}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        showDetails ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {showDetails && (
                    <p className="mt-2 text-xs sm:text-sm text-[#676869] leading-relaxed">
                      {descriptionText}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

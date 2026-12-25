import { useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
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

  const handleSelectColor = (colorName: string, imageIndex?: number) => {
    setSelectedColor(colorName);
    if (typeof imageIndex === 'number' && product.images[imageIndex]) {
      setActiveImgIdx(imageIndex);
    }
  };

  const currentItem: OrderItem = {
    productId: product.id,
    title: product.title[lang] || product.title.fr,
    color: selectedColor || '-',
    size: selectedSize || '-',
    quantity,
    unitPriceDzd: product.priceDzd,
    image: product.images[activeImgIdx] || product.images[0],
  };

  const handleAddCart = () => {
    onAddToCart(currentItem);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-[#F7F4EE] text-[#1A1714] min-h-screen sm:min-h-0 sm:max-h-[92vh] overflow-y-auto shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.nav.close}
          className="sticky top-3 float-end m-3 z-10 p-2 bg-[#F7F4EE]/90 border border-[#DCD6CC] hover:bg-[#1A1714] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 p-4 sm:p-8 clear-both">
          {/* Left Gallery */}
          <div className="lg:col-span-5 space-y-3">
            <div className="aspect-[2/3] w-full bg-[#F2F2F4] overflow-hidden">
              <img
                src={product.images[activeImgIdx] || product.images[0] || '/images/abaya-marron.jpg'}
                alt={product.title[lang] || product.title.fr}
                className="w-full h-full object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    className={`aspect-[2/3] overflow-hidden border-2 cursor-pointer ${
                      activeImgIdx === i ? 'border-[#1A1714]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Details + Instant COD Order */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[#1A1714]">
                {product.title[lang] || product.title.fr}
              </h2>
              <div className="flex items-baseline gap-3 mt-2">
                <span className="text-xl font-medium">
                  {product.priceDzd.toLocaleString()} {t.catalog.currency}
                </span>
                {product.oldPriceDzd && product.oldPriceDzd > product.priceDzd && (
                  <span className="text-sm text-[#676869] line-through">
                    {product.oldPriceDzd.toLocaleString()} {t.catalog.currency}
                  </span>
                )}
                <span
                  className={`text-xs uppercase tracking-wider px-2 py-0.5 ${
                    product.inStock
                      ? 'bg-[#EFE9DF] text-[#4A2E20]'
                      : 'bg-neutral-200 text-neutral-600'
                  }`}
                >
                  {product.inStock ? t.catalog.inStock : t.catalog.soldOut}
                </span>
              </div>
            </div>

            <p className="text-sm text-[#676869] leading-relaxed">
              {product.description[lang] || product.description.fr}
            </p>

            {/* Color Selection */}
            {product.colors.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wider text-[#676869] mb-2">
                  {t.catalog.colors}: <span className="text-[#1A1714] font-medium">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => handleSelectColor(c.name, c.imageIndex)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                        selectedColor === c.name
                          ? 'border-[#1A1714] bg-[#1A1714] text-white'
                          : 'border-[#C0BDB8] bg-white/60 text-[#1A1714]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-white/50"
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
                  <p className="text-xs uppercase tracking-wider text-[#676869]">
                    {t.catalog.sizes}: <span className="text-[#1A1714] font-medium">{selectedSize}</span>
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
                      className={`min-w-[44px] px-3 py-2 text-xs border transition-colors cursor-pointer ${
                        selectedSize === size
                          ? 'border-[#1A1714] bg-[#1A1714] text-white'
                          : 'border-[#C0BDB8] bg-white/60 text-[#1A1714] hover:border-[#1A1714]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + Add to Bag */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center border border-[#C0BDB8] bg-white/60">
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
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 border border-[#1A1714] text-xs tracking-[0.18em] uppercase hover:bg-[#1A1714] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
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

            {/* Direct 1-Step Algerian COD Form */}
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
          </div>
        </div>
      </div>
    </div>
  );
}

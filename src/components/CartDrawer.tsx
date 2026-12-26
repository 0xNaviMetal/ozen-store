import { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { Translations } from '../data/i18n';
import { Language, Order, OrderItem, StoreSettings } from '../types';
import { CodCheckoutForm } from './CodCheckoutForm';

interface CartDrawerProps {
  open: boolean;
  items: OrderItem[];
  settings: StoreSettings;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onSubmitOrder: (order: Order) => Promise<void>;
}

export function CartDrawer({
  open,
  items,
  settings,
  lang,
  t,
  onClose,
  onRemoveItem,
  onClearCart,
  onSubmitOrder,
}: CartDrawerProps) {
  const [checkoutMode, setCheckoutMode] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, i) => sum + i.unitPriceDzd * i.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex justify-end">
      <div className="w-full max-w-md bg-[#F7F4EE] text-[#1A1714] h-[100dvh] flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-[#DCD6CC] flex items-center justify-between">
          <h3 className="font-serif-editorial text-2xl">{t.cart.title}</h3>
          <button
            type="button"
            onClick={() => {
              setCheckoutMode(false);
              onClose();
            }}
            className="p-1.5 hover:bg-[#EFE9DF] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <p className="text-sm text-[#676869] text-center py-14">{t.cart.empty}</p>
          ) : checkoutMode ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setCheckoutMode(false)}
                className="text-xs uppercase tracking-wider text-[#676869] underline underline-offset-4 cursor-pointer"
              >
                ← {t.cart.backToBag}
              </button>
              <CodCheckoutForm
                items={items}
                settings={settings}
                lang={lang}
                t={t}
                onSubmitOrder={async (order) => {
                  await onSubmitOrder(order);
                  onClearCart();
                }}
                onSuccessDone={() => {
                  setCheckoutMode(false);
                  onClose();
                }}
              />
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={`${item.productId}-${item.color}-${item.size}-${idx}`}
                className="flex gap-3.5 pb-4 border-b border-[#DCD6CC]"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-16 h-24 object-cover bg-[#F2F2F4] shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium truncate">{item.title}</h4>
                  <p className="text-xs text-[#676869] mt-0.5">
                    {item.color} · {item.size} · x{item.quantity}
                  </p>
                  <p className="text-sm mt-1.5">
                    {(item.unitPriceDzd * item.quantity).toLocaleString()} {t.catalog.currency}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveItem(idx)}
                  aria-label={t.cart.remove}
                  className="text-[#676869] hover:text-red-600 self-start p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && !checkoutMode && (
          <div className="p-5 border-t border-[#DCD6CC] bg-[#EFE9DF]/60 space-y-3">
            <div className="flex justify-between text-sm font-medium">
              <span>{t.checkout.subtotal}</span>
              <span>
                {subtotal.toLocaleString()} {t.catalog.currency}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutMode(true)}
              className="w-full py-3.5 bg-[#1A1714] text-white text-xs tracking-[0.2em] uppercase hover:bg-[#4A2E20] transition-colors cursor-pointer"
            >
              {t.cart.proceedCheckout}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

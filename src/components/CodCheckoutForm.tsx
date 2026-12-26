import { FormEvent, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
} from 'lucide-react';
import { ALGERIA_WILAYAS } from '../data/wilayas';
import { Translations } from '../data/i18n';
import { DeliveryType, Language, Order, OrderItem, StoreSettings } from '../types';

interface CodCheckoutFormProps {
  items: OrderItem[];
  settings: StoreSettings;
  lang: Language;
  t: Translations;
  onSubmitOrder: (order: Order) => Promise<void>;
  onSuccessDone?: () => void;
}

export function buildWhatsappLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const intl = digits.startsWith('0') ? `213${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

export function CodCheckoutForm({
  items,
  settings,
  lang,
  t,
  onSubmitOrder,
  onSuccessDone,
}: CodCheckoutFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilayaCode, setWilayaCode] = useState('');
  const [commune, setCommune] = useState('');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('home');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.unitPriceDzd * item.quantity, 0);
  const rate = wilayaCode ? settings.wilayaRates[wilayaCode] : undefined;
  const deliveryFee = rate ? (deliveryType === 'home' ? rate.home : rate.desk) : 0;
  const total = subtotal + deliveryFee;

  const selectedWilaya = ALGERIA_WILAYAS.find((w) => w.code === wilayaCode);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanPhone = phone.replace(/\D/g, '');
    if (!customerName.trim() || !cleanPhone || !wilayaCode || !commune.trim()) {
      setError(t.checkout.requiredError);
      return;
    }
    if (!/^0[567]\d{8}$/.test(cleanPhone)) {
      setError(t.checkout.invalidPhoneError);
      return;
    }
    if (subtotal <= 0 || items.length === 0) {
      setError(t.checkout.requiredError);
      return;
    }

    const lastOrderAt = Number(localStorage.getItem('ozen_last_order_ts') || '0');
    if (Date.now() - lastOrderAt < 15000) {
      setError(
        lang === 'ar'
          ? 'يرجى الانتظار قليلاً قبل إرسال طلب آخر.'
          : lang === 'en'
          ? 'Please wait a few seconds before placing another order.'
          : 'Veuillez patienter quelques secondes avant d’envoyer une autre commande.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const order: Order = {
        id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        customerName: customerName.trim(),
        phone: cleanPhone,
        wilayaCode,
        wilayaName: selectedWilaya
          ? `${selectedWilaya.code} - ${
              lang === 'ar' ? selectedWilaya.nameAr : selectedWilaya.nameFr
            }`
          : wilayaCode,
        commune: commune.trim(),
        deliveryType,
        items,
        subtotalDzd: subtotal,
        deliveryFeeDzd: deliveryFee,
        totalDzd: total,
        status: 'new',
        notes: notes.trim() || undefined,
        createdAt: Date.now(),
      };
      await onSubmitOrder(order);
      localStorage.setItem('ozen_last_order_ts', String(Date.now()));
      setCompletedOrder(order);
    } catch {
      setError('Error saving order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    const itemsSummary = completedOrder.items
      .map(
        (i) =>
          `• ${i.title} (${i.color} / ${i.size}) x${i.quantity} = ${(
            i.unitPriceDzd * i.quantity
          ).toLocaleString()} DZD`
      )
      .join('\n');
    const waText = `Bonjour OZEN Store,\nNouvelle commande:\n${itemsSummary}\n\nNom: ${completedOrder.customerName}\nTél: ${completedOrder.phone}\nWilaya: ${completedOrder.wilayaName}\nCommune: ${completedOrder.commune}\nLivraison: ${
      completedOrder.deliveryType === 'home' ? 'Domicile' : 'Stop-Desk'
    } (${completedOrder.deliveryFeeDzd} DZD)\nTotal: ${completedOrder.totalDzd.toLocaleString()} DZD`;

    return (
      <div className="bg-white border border-[#C6A355]/60 p-6 text-center space-y-4 shadow-sm">
        <CheckCircle2 className="w-10 h-10 text-[#4A2E20] mx-auto" />
        <h4 className="font-serif-editorial text-2xl text-[#1A1714]">
          {t.checkout.successTitle}
        </h4>
        <p className="text-xs sm:text-sm text-[#676869] leading-relaxed">
          {t.checkout.successDesc}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={buildWhatsappLink(settings.whatsappPhone, waText)}
            target="_blank"
            rel="noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#1A1714] text-white text-xs tracking-widest uppercase hover:bg-[#4A2E20] transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#C6A355]" />
            {t.checkout.confirmWhatsapp}
          </a>
          {onSuccessDone && (
            <button
              type="button"
              onClick={onSuccessDone}
              className="px-5 py-3.5 border border-[#1A1714] text-xs tracking-widest uppercase text-[#1A1714] hover:bg-[#EFE9DF] transition-colors cursor-pointer"
            >
              {t.checkout.continueShopping}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/95 border border-[#DCD6CC] shadow-sm overflow-hidden"
    >
      {/* Structured Order Header */}
      <div className="bg-[#1A1714] text-white px-4 sm:px-5 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ShoppingBag className="w-4 h-4 text-[#C6A355] shrink-0" />
          <h4 className="text-xs sm:text-sm uppercase tracking-[0.14em] font-medium truncate">
            {t.checkout.title}
          </h4>
        </div>
        <span className="shrink-0 text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#4A2E20] text-[#F7F4EE]">
          COD · 69 Wilayas
        </span>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {error && (
          <div className="p-2.5 text-xs bg-red-50 border border-red-200 text-red-700">
            {error}
          </div>
        )}

        {/* Customer Info Inputs with Clean Icons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
              {t.checkout.fullName} *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#676869] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                maxLength={80}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={t.checkout.fullNamePlaceholder}
                className="w-full ps-9 pe-3 py-2.5 bg-[#F7F4EE]/70 border border-[#DCD6CC] text-sm outline-none focus:bg-white focus:border-[#1A1714] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
              {t.checkout.phone} *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#676869] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                dir="ltr"
                maxLength={14}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.checkout.phonePlaceholder}
                className="w-full ps-9 pe-3 py-2.5 bg-[#F7F4EE]/70 border border-[#DCD6CC] text-sm outline-none focus:bg-white focus:border-[#1A1714] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Location Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
              {t.checkout.wilaya} *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#676869] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={wilayaCode}
                onChange={(e) => setWilayaCode(e.target.value)}
                className="w-full ps-9 pe-3 py-2.5 bg-[#F7F4EE]/70 border border-[#DCD6CC] text-sm outline-none focus:bg-white focus:border-[#1A1714] transition-colors"
              >
                <option value="">{t.checkout.selectWilaya}</option>
                {ALGERIA_WILAYAS.map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.code} - {lang === 'ar' ? w.nameAr : w.nameFr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
              {t.checkout.commune} *
            </label>
            <input
              type="text"
              maxLength={100}
              value={commune}
              onChange={(e) => setCommune(e.target.value)}
              placeholder={t.checkout.communePlaceholder}
              className="w-full px-3 py-2.5 bg-[#F7F4EE]/70 border border-[#DCD6CC] text-sm outline-none focus:bg-white focus:border-[#1A1714] transition-colors"
            />
          </div>
        </div>

        {/* Interactive Delivery Method Cards */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1.5">
            {t.checkout.deliveryType}
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setDeliveryType('home')}
              className={`p-3 border text-start transition-all cursor-pointer flex items-center gap-2.5 ${
                deliveryType === 'home'
                  ? 'bg-[#EFE9DF] border-[#1A1714] ring-1 ring-[#1A1714]'
                  : 'bg-[#F7F4EE]/60 border-[#DCD6CC] hover:border-[#1A1714]'
              }`}
            >
              <Truck className="w-4 h-4 text-[#4A2E20] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#1A1714] truncate">
                  {t.checkout.homeDelivery}
                </p>
                <p className="text-[11px] text-[#676869]">
                  {rate ? `${rate.home.toLocaleString()} ${t.catalog.currency}` : '—'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDeliveryType('desk')}
              className={`p-3 border text-start transition-all cursor-pointer flex items-center gap-2.5 ${
                deliveryType === 'desk'
                  ? 'bg-[#EFE9DF] border-[#1A1714] ring-1 ring-[#1A1714]'
                  : 'bg-[#F7F4EE]/60 border-[#DCD6CC] hover:border-[#1A1714]'
              }`}
            >
              <Building2 className="w-4 h-4 text-[#4A2E20] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#1A1714] truncate">
                  {t.checkout.deskDelivery}
                </p>
                <p className="text-[11px] text-[#676869]">
                  {rate ? `${rate.desk.toLocaleString()} ${t.catalog.currency}` : '—'}
                </p>
              </div>
            </button>
          </div>
        </div>

        <input
          type="text"
          maxLength={200}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t.checkout.notesPlaceholder}
          className="w-full px-3 py-2 bg-[#F7F4EE]/60 border border-[#DCD6CC] text-xs outline-none focus:bg-white focus:border-[#1A1714] transition-colors"
        />

        {/* Clean Receipt Summary */}
        <div className="bg-[#F7F4EE] border border-[#DCD6CC] p-3.5 space-y-1.5 text-xs sm:text-sm">
          <div className="flex justify-between text-[#676869]">
            <span>{t.checkout.subtotal}</span>
            <span>
              {subtotal.toLocaleString()} {t.catalog.currency}
            </span>
          </div>
          <div className="flex justify-between text-[#676869]">
            <span>{t.checkout.deliveryFee}</span>
            <span>
              {wilayaCode ? `${deliveryFee.toLocaleString()} ${t.catalog.currency}` : '—'}
            </span>
          </div>
          <div className="flex justify-between items-baseline font-semibold text-[#1A1714] text-base pt-2 border-t border-[#DCD6CC]">
            <span>{t.checkout.total}</span>
            <span className="text-lg text-[#4A2E20]">
              {total.toLocaleString()} {t.catalog.currency}
            </span>
          </div>
        </div>

        {/* High-Converting Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-4 bg-[#1A1714] text-white text-xs tracking-[0.2em] uppercase hover:bg-[#4A2E20] transition-colors disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
        >
          <span>{submitting ? t.checkout.submitting : t.checkout.submitOrder}</span>
          {!submitting && (
            <span className="text-[#C6A355]">
              · {total.toLocaleString()} {t.catalog.currency}
            </span>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#676869]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#4A2E20]" />
          <span>{t.trust.codTitle}</span>
        </p>
      </div>
    </form>
  );
}

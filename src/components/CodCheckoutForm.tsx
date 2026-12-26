import { FormEvent, useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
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
      <div className="bg-[#EFE9DF] border border-[#C6A355]/50 p-6 text-center space-y-4">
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
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1A1714] text-white text-xs tracking-widest uppercase hover:bg-[#4A2E20] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            {t.checkout.confirmWhatsapp}
          </a>
          {onSuccessDone && (
            <button
              type="button"
              onClick={onSuccessDone}
              className="px-5 py-3 border border-[#1A1714] text-xs tracking-widest uppercase text-[#1A1714] hover:bg-white/60 transition-colors cursor-pointer"
            >
              {t.checkout.continueShopping}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-[#EFE9DF]/70 border border-[#DCD6CC] p-4 sm:p-5 space-y-3.5">
      <div>
        <h4 className="font-serif-editorial text-xl text-[#1A1714]">{t.checkout.title}</h4>
        <p className="text-xs text-[#676869] mt-0.5">{t.checkout.subtitle}</p>
      </div>

      {error && (
        <div className="p-2.5 text-xs bg-red-50 border border-red-200 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
            {t.checkout.fullName} *
          </label>
          <input
            type="text"
            maxLength={80}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder={t.checkout.fullNamePlaceholder}
            className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#C0BDB8] text-sm outline-none focus:border-[#1A1714]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
            {t.checkout.phone} *
          </label>
          <input
            type="tel"
            dir="ltr"
            maxLength={14}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.checkout.phonePlaceholder}
            className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#C0BDB8] text-sm outline-none focus:border-[#1A1714]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1">
            {t.checkout.wilaya} *
          </label>
          <select
            value={wilayaCode}
            onChange={(e) => setWilayaCode(e.target.value)}
            className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#C0BDB8] text-sm outline-none focus:border-[#1A1714]"
          >
            <option value="">{t.checkout.selectWilaya}</option>
            {ALGERIA_WILAYAS.map((w) => (
              <option key={w.code} value={w.code}>
                {w.code} - {lang === 'ar' ? w.nameAr : w.nameFr}
              </option>
            ))}
          </select>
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
            className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#C0BDB8] text-sm outline-none focus:border-[#1A1714]"
          />
        </div>
      </div>

      {/* Home vs Stop-Desk */}
      <div>
        <label className="block text-[11px] uppercase tracking-wider text-[#676869] mb-1.5">
          {t.checkout.deliveryType}
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setDeliveryType('home')}
            className={`px-3 py-2 text-xs border text-center transition-colors cursor-pointer ${
              deliveryType === 'home'
                ? 'bg-[#1A1714] text-white border-[#1A1714]'
                : 'bg-[#F7F4EE] text-[#1A1714] border-[#C0BDB8]'
            }`}
          >
            {t.checkout.homeDelivery}
            {rate ? ` (${rate.home} ${t.catalog.currency})` : ''}
          </button>
          <button
            type="button"
            onClick={() => setDeliveryType('desk')}
            className={`px-3 py-2 text-xs border text-center transition-colors cursor-pointer ${
              deliveryType === 'desk'
                ? 'bg-[#1A1714] text-white border-[#1A1714]'
                : 'bg-[#F7F4EE] text-[#1A1714] border-[#C0BDB8]'
            }`}
          >
            {t.checkout.deskDelivery}
            {rate ? ` (${rate.desk} ${t.catalog.currency})` : ''}
          </button>
        </div>
      </div>

      <div>
        <input
          type="text"
          maxLength={200}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t.checkout.notesPlaceholder}
          className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#C0BDB8] text-xs outline-none focus:border-[#1A1714]"
        />
      </div>

      {/* Totals */}
      <div className="border-t border-[#DCD6CC] pt-3 space-y-1 text-xs sm:text-sm">
        <div className="flex justify-between text-[#676869]">
          <span>{t.checkout.subtotal}</span>
          <span>
            {subtotal.toLocaleString()} {t.catalog.currency}
          </span>
        </div>
        <div className="flex justify-between text-[#676869]">
          <span>{t.checkout.deliveryFee}</span>
          <span>
            {wilayaCode
              ? `${deliveryFee.toLocaleString()} ${t.catalog.currency}`
              : '—'}
          </span>
        </div>
        <div className="flex justify-between font-semibold text-[#1A1714] text-base pt-1">
          <span>{t.checkout.total}</span>
          <span>
            {total.toLocaleString()} {t.catalog.currency}
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 bg-[#1A1714] text-white text-xs tracking-[0.2em] uppercase hover:bg-[#4A2E20] transition-colors disabled:opacity-60 cursor-pointer"
      >
        {submitting ? t.checkout.submitting : t.checkout.submitOrder}
      </button>
    </form>
  );
}

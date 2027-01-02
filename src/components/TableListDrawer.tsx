import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  MENU_ITEMS,
  RESTAURANT_INFO,
  getCartPairings,
  toThumbPath,
  type PaymentMethod,
  type PlacedOrder,
} from '../data/restaurantData';
import { supabase } from '../lib/supabase';
import { ResilientImage } from './ResilientImage';

interface TableListDrawerProps {
  open: boolean;
  defaultTable?: string | null;
  shortlist: Record<string, number>;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClear: () => void;
}

const ORDERS_STORAGE_KEY = 'interval_placed_orders_v1';
const TAKEAWAY_PACKAGING_FEE = 25;
const PICKUP_OPTIONS = ['ASAP (~25 mins)', 'In 45 mins', 'In 1 hour', 'Later today'];

function formatPaymentLabel(method: PaymentMethod | undefined, mode: 'Dine-In' | 'Takeaway'): string {
  if (method === 'online-upi') return 'Online Payment (UPI)';
  if (method === 'online-link') return 'Online Payment Link (Card / Net Banking)';
  return mode === 'Takeaway' ? 'Pay at Counter (Pickup)' : 'Pay at Table';
}

export function TableListDrawer({
  open,
  defaultTable,
  shortlist,
  onClose,
  onUpdateQty,
  onClear,
}: TableListDrawerProps) {
  const { user } = useAuth();
  const [orderMode, setOrderMode] = useState<'Dine-In' | 'Takeaway'>('Dine-In');
  const [tableOrName, setTableOrName] = useState(defaultTable ?? '');
  const [phone, setPhone] = useState('');
  const [pickupTime, setPickupTime] = useState(PICKUP_OPTIONS[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('online-upi');
  const [paymentRef, setPaymentRef] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(null);

  useEffect(() => {
    if (defaultTable && orderMode === 'Dine-In' && !tableOrName) {
      setTableOrName(defaultTable);
    }
  }, [defaultTable, orderMode, tableOrName]);

  const entries = useMemo(
    () =>
      Object.entries(shortlist)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => {
          const item = MENU_ITEMS.find((m) => m.id === id);
          return item ? { item, qty } : null;
        })
        .filter((x): x is { item: (typeof MENU_ITEMS)[number]; qty: number } => x !== null),
    [shortlist]
  );

  const subtotal = entries.reduce((sum, { item, qty }) => sum + item.price * qty, 0);
  const packagingFee = orderMode === 'Takeaway' && entries.length > 0 ? TAKEAWAY_PACKAGING_FEE : 0;
  const gst = Math.round((subtotal + packagingFee) * 0.05);
  const grandTotal = subtotal + packagingFee + gst;

  const upiId = `${RESTAURANT_INFO.whatsappNumber.slice(-10)}@ybl`;
  const upiUri = useMemo(() => {
    const params = new URLSearchParams({
      pa: upiId,
      pn: RESTAURANT_INFO.name,
      am: String(grandTotal),
      cu: 'INR',
      tn: `${RESTAURANT_INFO.name} ${orderMode} Order`,
    });
    return `upi://pay?${params.toString()}`;
  }, [upiId, grandTotal, orderMode]);

  if (!open) return null;

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(RESTAURANT_INFO.mobile.replace(/\s+/g, ''));
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      setCopiedUpi(false);
    }
  };

  const handleModeChange = (mode: 'Dine-In' | 'Takeaway') => {
    setError('');
    setOrderMode(mode);
    if (mode === 'Dine-In' && defaultTable && !tableOrName.startsWith('Table') && !tableOrName.startsWith('Alcove') && !tableOrName.startsWith('Courtyard')) {
      setTableOrName(defaultTable);
    } else if (mode === 'Takeaway' && defaultTable && tableOrName === defaultTable) {
      setTableOrName('');
    }
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const target = tableOrName.trim();
    if (!target) {
      setError(
        orderMode === 'Dine-In'
          ? 'Please enter your table number (e.g. Table 12).'
          : 'Please enter your name for takeaway pickup.'
      );
      return;
    }

    const cleanPhone = phone.replace(/[^\d+]/g, '');
    if (orderMode === 'Takeaway' && cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit phone number for takeaway updates.');
      return;
    }

    const order: PlacedOrder = {
      id: `${Date.now()}`,
      orderNumber: `INT-${Math.floor(1000 + Math.random() * 9000)}`,
      mode: orderMode,
      tableOrName: target,
      phone: orderMode === 'Takeaway' ? phone.trim() : undefined,
      pickupTime: orderMode === 'Takeaway' ? pickupTime : undefined,
      items: entries.map(({ item, qty }) => ({
        id: item.id,
        name: item.name,
        qty,
        price: item.price,
        image: item.image,
      })),
      subtotal,
      packagingFee,
      gst,
      total: grandTotal,
      paymentMethod,
      paymentRef: paymentMethod === 'online-upi' && paymentRef.trim() ? paymentRef.trim() : undefined,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    const metaParts = [
      `Payment: ${formatPaymentLabel(paymentMethod, orderMode)}`,
      order.paymentRef ? `UTR: ${order.paymentRef}` : '',
      orderMode === 'Takeaway' ? `Pickup: ${pickupTime}` : '',
      orderMode === 'Takeaway' && order.phone ? `Phone: ${order.phone}` : '',
      packagingFee > 0 ? `Packaging: ₹${packagingFee}` : '',
      notes.trim() ? `Note: ${notes.trim()}` : '',
    ].filter(Boolean);

    if (user && supabase) {
      const tryInsertOrder = (orderNum: string) =>
        supabase.from('orders').insert({
          user_id: user.id,
          order_number: orderNum,
          mode: order.mode,
          table_or_name: order.tableOrName,
          items: order.items,
          subtotal: order.subtotal,
          gst: order.gst,
          total: order.total,
          notes: metaParts.join(' | '),
          status: paymentMethod === 'online-link' ? 'Awaiting Payment' : 'Preparing',
        });

      try {
        let { error: dbErr } = await tryInsertOrder(order.orderNumber);
        if (dbErr?.code === '23505') {
          order.orderNumber = `INT-${Math.floor(10000 + Math.random() * 90000)}`;
          const retry = await tryInsertOrder(order.orderNumber);
          dbErr = retry.error;
        }
        if (dbErr) {
          console.error('Supabase order insert failed:', dbErr.code, dbErr.message);
        }
      } catch (err) {
        console.error('Unexpected order error:', err);
      }
    }

    try {
      const prevRaw = localStorage.getItem(ORDERS_STORAGE_KEY);
      const prev = prevRaw ? (JSON.parse(prevRaw) as PlacedOrder[]) : [];
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...prev].slice(0, 10)));
    } catch {
      // ignore storage errors
    }

    setConfirmedOrder(order);
    onClear();
    setTableOrName(defaultTable ?? '');
    setPhone('');
    setPaymentRef('');
    setNotes('');
  };

  const handleClose = () => {
    setError('');
    setConfirmedOrder(null);
    onClose();
  };

  const orderWhatsAppUrl = confirmedOrder
    ? `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
        [
          `NEW ORDER — ${RESTAURANT_INFO.name}`,
          `Order #: ${confirmedOrder.orderNumber}`,
          `Mode: ${confirmedOrder.mode}${
            confirmedOrder.pickupTime ? ` (${confirmedOrder.pickupTime})` : ''
          }`,
          `${confirmedOrder.mode === 'Dine-In' ? 'Table' : 'Name'}: ${confirmedOrder.tableOrName}`,
          confirmedOrder.phone ? `Phone: ${confirmedOrder.phone}` : '',
          `Payment: ${formatPaymentLabel(confirmedOrder.paymentMethod, confirmedOrder.mode)}`,
          confirmedOrder.paymentRef ? `UTR Ref: ${confirmedOrder.paymentRef}` : '',
          '',
          'Items:',
          ...confirmedOrder.items.map((i) => `• ${i.qty} x ${i.name} — ₹${i.price * i.qty}`),
          '',
          `Subtotal: ₹${confirmedOrder.subtotal}`,
          confirmedOrder.packagingFee ? `Packaging: ₹${confirmedOrder.packagingFee}` : '',
          `GST (5%): ₹${confirmedOrder.gst}`,
          `Total: ₹${confirmedOrder.total}`,
          confirmedOrder.notes ? `\nNote: ${confirmedOrder.notes}` : '',
        ]
          .filter((line) => line !== '')
          .join('\n')
      )}`
    : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your Order Cart & Payment"
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-[#30251F]/65 backdrop-blur-[2px] flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#F5EFE5] h-full shadow-2xl flex flex-col justify-between border-l border-[#E5D5C0]"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-white border-b border-[#E5D5C0] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#30251F]">
              {confirmedOrder ? 'Order Placed' : 'Checkout & Payment'}
            </h2>
            <p className="text-[12px] text-[#704B35]">
              INTERVAL · Road No. 36, Jubilee Hills
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#30251F] hover:bg-[#F5EFE5] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {confirmedOrder ? (
          <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-7 flex flex-col items-center text-center">
            <CheckCircle2 className="w-12 h-12 text-[#2E6F40] mb-3 stroke-[1.5]" />
            <p className="text-xs tracking-[0.14em] uppercase text-[#704B35] font-semibold mb-1">
              {confirmedOrder.mode === 'Takeaway' ? 'Takeaway Order Ready' : 'Sent to Kitchen'}
            </p>
            <h3 className="font-serif text-2xl font-semibold text-[#30251F] mb-1.5">
              Order #{confirmedOrder.orderNumber}
            </h3>
            <p className="text-[13.5px] text-[#30251F]/78 max-w-xs mb-5">
              {confirmedOrder.mode === 'Takeaway' ? (
                <>
                  Pickup for <strong className="text-[#30251F]">{confirmedOrder.tableOrName}</strong>{' '}
                  · {confirmedOrder.pickupTime}.
                </>
              ) : (
                <>
                  Preparing fresh for{' '}
                  <strong className="text-[#30251F]">{confirmedOrder.tableOrName}</strong> (Dine-In).
                </>
              )}
            </p>

            <div className="w-full bg-white rounded-xl border border-[#E5D5C0] p-4 text-left space-y-2.5 text-[13px] mb-6">
              <div className="pb-2 border-b border-[#E5D5C0] flex items-center justify-between gap-3">
                <span className="text-[#704B35]">Payment Method</span>
                <span className="font-semibold text-[#30251F] text-right">
                  {formatPaymentLabel(confirmedOrder.paymentMethod, confirmedOrder.mode)}
                </span>
              </div>
              {confirmedOrder.paymentRef && (
                <div className="flex justify-between gap-3 text-[12.5px]">
                  <span className="text-[#704B35]">UTR / Ref</span>
                  <span className="font-medium text-[#30251F] tabular-nums">
                    {confirmedOrder.paymentRef}
                  </span>
                </div>
              )}
              {confirmedOrder.items.map((entry) => (
                <div key={entry.id} className="flex justify-between gap-3">
                  <span className="text-[#30251F] truncate">
                    {entry.qty} × {entry.name}
                  </span>
                  <span className="text-[#704B35] font-medium tabular-nums shrink-0">
                    ₹{entry.price * entry.qty}
                  </span>
                </div>
              ))}
              {Boolean(confirmedOrder.packagingFee) && (
                <div className="flex justify-between gap-3 text-[#30251F]/75">
                  <span>Takeaway Packaging</span>
                  <span className="tabular-nums">₹{confirmedOrder.packagingFee}</span>
                </div>
              )}
              <div className="flex justify-between gap-3 text-[#30251F]/75">
                <span>GST (5%)</span>
                <span className="tabular-nums">₹{confirmedOrder.gst}</span>
              </div>
              <div className="pt-2.5 border-t border-[#E5D5C0] flex justify-between text-[14.5px] font-bold text-[#30251F]">
                <span>Total</span>
                <span className="tabular-nums">₹{confirmedOrder.total}</span>
              </div>
            </div>

            <div className="w-full space-y-2.5">
              <a
                href={orderWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#25D366] hover:bg-[#1FB858] rounded-xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Order Details on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleClose}
                className="w-full px-5 py-3 text-sm font-medium text-white bg-[#704B35] hover:bg-[#5B3C29] rounded-xl transition-colors cursor-pointer"
              >
                Back to Menu
              </button>
            </div>
          </div>
        ) : entries.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <ShoppingBag className="w-9 h-9 text-[#A77B55] mb-3 stroke-[1.5]" />
            <p className="font-serif text-xl text-[#30251F] mb-2">Your cart is empty</p>
            <p className="text-[13.5px] text-[#30251F]/70 mb-6 max-w-xs">
              Explore our menu card and tap ADD to start building a dine-in or takeaway order.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex px-6 py-2.5 text-sm font-medium text-white bg-[#704B35] rounded-lg hover:bg-[#5B3C29] transition-colors cursor-pointer"
            >
              Browse Dishes
            </button>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
              {/* Dine-In / Takeaway switch */}
              <div className="grid grid-cols-2 p-1 bg-[#E5D5C0]/65 rounded-xl">
                {(['Dine-In', 'Takeaway'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleModeChange(mode)}
                    className={`py-2.5 text-[13px] font-semibold rounded-lg transition-colors cursor-pointer ${
                      orderMode === mode
                        ? 'bg-white text-[#30251F] shadow-sm'
                        : 'text-[#30251F]/70 hover:text-[#30251F]'
                    }`}
                  >
                    {mode === 'Dine-In' ? 'Dine-In Table' : 'Takeaway Pickup'}
                  </button>
                ))}
              </div>

              {/* Cart items with thumbnails */}
              <div className="bg-white rounded-xl border border-[#E5D5C0] divide-y divide-[#E5D5C0]">
                {entries.map(({ item, qty }) => (
                  <div key={item.id} className="p-3.5 flex items-center gap-3">
                    <div className="w-13 h-13 rounded-lg overflow-hidden bg-[#E5D5C0] shrink-0">
                      <ResilientImage
                        src={toThumbPath(item.image)}
                        alt={item.imageAlt}
                        fallbackLabel={item.name}
                        width={52}
                        height={52}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-[14.5px] font-medium text-[#30251F] leading-snug truncate">
                        {item.name}
                      </p>
                      <p className="text-[12.5px] font-semibold text-[#704B35] tabular-nums mt-0.5">
                        ₹{item.price * qty}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 bg-[#F5EFE5] border border-[#E5D5C0] rounded-lg px-1 py-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        aria-label={`Remove one ${item.name}`}
                        className="w-6 h-6 flex items-center justify-center rounded text-[#704B35] hover:bg-white cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center text-[12.5px] font-bold tabular-nums text-[#30251F]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        aria-label={`Add one more ${item.name}`}
                        className="w-6 h-6 flex items-center justify-center rounded text-[#704B35] hover:bg-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* One-tap "Complete Your Meal" pairing suggestions */}
              {(() => {
                const suggestions = getCartPairings(shortlist, 3);
                if (suggestions.length === 0) return null;
                return (
                  <div className="bg-white rounded-xl border border-[#E5D5C0] p-3.5">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#704B35] font-semibold mb-2.5">
                      Complete Your Meal
                    </p>
                    <div className="flex gap-2.5 overflow-x-auto pb-1">
                      {suggestions.map((dish) => (
                        <div
                          key={dish.id}
                          className="w-[148px] shrink-0 rounded-lg border border-[#E5D5C0] bg-[#F5EFE5]/55 p-2 flex flex-col justify-between gap-2"
                        >
                          <div className="flex items-center gap-2">
                            <img
                              src={toThumbPath(dish.image)}
                              alt={dish.name}
                              className="w-9 h-9 rounded-md object-cover bg-[#E5D5C0] shrink-0"
                            />
                            <p className="text-[11.5px] font-medium text-[#30251F] leading-tight line-clamp-2">
                              {dish.name}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[11.5px] font-semibold text-[#704B35] tabular-nums">
                              ₹{dish.price}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(dish.id, 1)}
                              className="px-2.5 py-1 rounded-md bg-white hover:bg-[#704B35] hover:text-white text-[#704B35] border border-[#D9C4AA] text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              + ADD
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Order details & takeaway pickup scheduling */}
              <div className="bg-white rounded-xl border border-[#E5D5C0] p-4 space-y-3">
                <p className="text-[12.5px] font-semibold text-[#30251F]">
                  {orderMode === 'Takeaway' ? 'Takeaway Pickup Details' : 'Table Details'}
                </p>

                <div>
                  <label
                    htmlFor="cart-target"
                    className="block text-[12px] font-medium text-[#704B35] mb-1"
                  >
                    {orderMode === 'Dine-In' ? 'Table Number *' : 'Pickup Name *'}
                  </label>
                  <input
                    id="cart-target"
                    type="text"
                    value={tableOrName}
                    onChange={(e) => setTableOrName(e.target.value)}
                    placeholder={orderMode === 'Dine-In' ? 'e.g. Table 12' : 'e.g. Karthik Rao'}
                    className="w-full px-3 py-2 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:bg-white focus:border-[#A77B55]"
                  />
                </div>

                {orderMode === 'Takeaway' && (
                  <>
                    <div>
                      <label
                        htmlFor="cart-phone"
                        className="block text-[12px] font-medium text-[#704B35] mb-1"
                      >
                        Mobile Number for Pickup Alert *
                      </label>
                      <input
                        id="cart-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98480 00000"
                        className="w-full px-3 py-2 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] tabular-nums focus:outline-none focus:bg-white focus:border-[#A77B55]"
                      />
                    </div>

                    <div>
                      <p className="text-[12px] font-medium text-[#704B35] mb-1.5 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Preferred Pickup Time</span>
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {PICKUP_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setPickupTime(opt)}
                            className={`py-2 px-2.5 text-[12px] font-medium rounded-lg border transition-colors cursor-pointer ${
                              pickupTime === opt
                                ? 'bg-[#30251F] text-[#F5EFE5] border-[#30251F]'
                                : 'bg-[#F5EFE5]/60 text-[#30251F]/80 border-[#E5D5C0] hover:border-[#A77B55]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label
                    htmlFor="cart-notes"
                    className="block text-[12px] font-medium text-[#704B35] mb-1"
                  >
                    Cooking Requests (Optional)
                  </label>
                  <input
                    id="cart-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Less spicy, extra raita, no cutlery..."
                    className="w-full px-3 py-2 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:bg-white focus:border-[#A77B55]"
                  />
                </div>
              </div>

              {/* Payment Method Section */}
              <div className="bg-white rounded-xl border border-[#E5D5C0] p-4 space-y-3">
                <p className="text-[13px] font-semibold text-[#30251F]">Payment Method</p>

                <div className="space-y-2">
                  {/* Option 1: Online UPI */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('online-upi')}
                    className={`w-full p-3 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      paymentMethod === 'online-upi'
                        ? 'bg-[#F0F7F2] border-[#2E6F40]'
                        : 'bg-[#F5EFE5]/45 border-[#E5D5C0] hover:border-[#A77B55]'
                    }`}
                  >
                    <Smartphone
                      className={`w-4.5 h-4.5 mt-0.5 shrink-0 ${
                        paymentMethod === 'online-upi' ? 'text-[#2E6F40]' : 'text-[#704B35]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[#30251F]">
                        Online Payment — UPI
                      </p>
                      <p className="text-[11.5px] text-[#30251F]/65">
                        GPay, PhonePe, Paytm or scan QR instantly
                      </p>
                    </div>
                  </button>

                  {paymentMethod === 'online-upi' && (
                    <div className="rounded-xl bg-[#F5EFE5]/70 border border-[#E5D5C0] p-3.5 space-y-3">
                      <div className="flex items-center gap-3.5">
                        <div className="p-2 bg-white rounded-lg border border-[#E5D5C0] shrink-0">
                          <QRCodeSVG
                            value={upiUri}
                            size={84}
                            level="M"
                            fgColor="#30251F"
                            bgColor="#FFFFFF"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <p className="text-[12px] font-semibold text-[#30251F] tabular-nums">
                            Pay ₹{grandTotal} via UPI
                          </p>
                          <p className="text-[11px] text-[#30251F]/70 tabular-nums">
                            Number: {RESTAURANT_INFO.mobile}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            <a
                              href={upiUri}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] font-semibold text-white bg-[#2E6F40] hover:bg-[#245A33] rounded-md transition-colors"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Open UPI App</span>
                            </a>
                            <button
                              type="button"
                              onClick={handleCopyUpi}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] font-medium text-[#30251F] bg-white border border-[#D9C4AA] rounded-md hover:bg-[#F5EFE5] cursor-pointer"
                            >
                              {copiedUpi ? (
                                <>
                                  <Check className="w-3 h-3 text-[#2E6F40]" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy No.</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="cart-utr"
                          className="block text-[11.5px] font-medium text-[#704B35] mb-1"
                        >
                          UTR / Transaction ID (Optional)
                        </label>
                        <input
                          id="cart-utr"
                          type="text"
                          value={paymentRef}
                          onChange={(e) => setPaymentRef(e.target.value)}
                          placeholder="Paste 12-digit UPI ref after paying"
                          className="w-full px-3 py-1.5 text-[12.5px] bg-white border border-[#E5D5C0] rounded-md text-[#30251F] tabular-nums focus:outline-none focus:border-[#A77B55]"
                        />
                      </div>
                    </div>
                  )}

                  {/* Option 2: Card / Net Banking payment link */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('online-link')}
                    className={`w-full p-3 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      paymentMethod === 'online-link'
                        ? 'bg-[#F0F7F2] border-[#2E6F40]'
                        : 'bg-[#F5EFE5]/45 border-[#E5D5C0] hover:border-[#A77B55]'
                    }`}
                  >
                    <CreditCard
                      className={`w-4.5 h-4.5 mt-0.5 shrink-0 ${
                        paymentMethod === 'online-link' ? 'text-[#2E6F40]' : 'text-[#704B35]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[#30251F]">
                        Card / Net Banking Link
                      </p>
                      <p className="text-[11.5px] text-[#30251F]/65">
                        Receive a secure online payment link via WhatsApp
                      </p>
                    </div>
                  </button>

                  {/* Option 3: Pay at Venue */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('pay-at-venue')}
                    className={`w-full p-3 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      paymentMethod === 'pay-at-venue'
                        ? 'bg-[#F0F7F2] border-[#2E6F40]'
                        : 'bg-[#F5EFE5]/45 border-[#E5D5C0] hover:border-[#A77B55]'
                    }`}
                  >
                    <Wallet
                      className={`w-4.5 h-4.5 mt-0.5 shrink-0 ${
                        paymentMethod === 'pay-at-venue' ? 'text-[#2E6F40]' : 'text-[#704B35]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[#30251F]">
                        {orderMode === 'Takeaway' ? 'Pay at Counter on Pickup' : 'Pay at Table'}
                      </p>
                      <p className="text-[11.5px] text-[#30251F]/65">
                        Cash, card, or UPI accepted directly at the restaurant
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Swiggy/Zomato Bill Details */}
              <div className="bg-white rounded-xl border border-[#E5D5C0] p-4 space-y-2 text-[13px]">
                <p className="font-semibold text-[#30251F] mb-1">Bill Details</p>
                <div className="flex justify-between text-[#30251F]/75">
                  <span>Item Total</span>
                  <span className="tabular-nums">₹{subtotal}</span>
                </div>
                {packagingFee > 0 && (
                  <div className="flex justify-between text-[#30251F]/75">
                    <span>Takeaway Packaging</span>
                    <span className="tabular-nums">₹{packagingFee}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#30251F]/75">
                  <span>GST (5%)</span>
                  <span className="tabular-nums">₹{gst}</span>
                </div>
                <div className="pt-2.5 mt-1 border-t border-[#E5D5C0] flex justify-between text-[15px] font-bold text-[#30251F]">
                  <span>To Pay</span>
                  <span className="tabular-nums">₹{grandTotal}</span>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-[12.5px] text-[#7A271A] bg-[#FEF3F2] border border-[#FECDCA] rounded-lg px-3 py-2"
                >
                  {error}
                </p>
              )}
            </div>

            {/* Footer action */}
            <div className="px-4 sm:px-5 py-4 bg-white border-t border-[#E5D5C0] flex items-center gap-3">
              <button
                type="button"
                onClick={onClear}
                aria-label="Clear cart"
                className="p-3 text-[#704B35] border border-[#E5D5C0] rounded-lg hover:bg-[#F5EFE5] transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-4 text-sm font-bold text-white bg-[#2E6F40] hover:bg-[#245A33] transition-colors rounded-xl cursor-pointer tabular-nums"
              >
                {paymentMethod === 'online-upi'
                  ? `Confirm UPI Order · ₹${grandTotal}`
                  : paymentMethod === 'online-link'
                    ? `Place & Request Link · ₹${grandTotal}`
                    : `Place ${orderMode} Order · ₹${grandTotal}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

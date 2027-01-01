import { useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { MENU_ITEMS, toThumbPath, type PlacedOrder } from '../data/restaurantData';
import { supabase } from '../lib/supabase';
import { ResilientImage } from './ResilientImage';

interface TableListDrawerProps {
  open: boolean;
  shortlist: Record<string, number>;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClear: () => void;
}

const ORDERS_STORAGE_KEY = 'interval_placed_orders_v1';

export function TableListDrawer({
  open,
  shortlist,
  onClose,
  onUpdateQty,
  onClear,
}: TableListDrawerProps) {
  const { user } = useAuth();
  const [orderMode, setOrderMode] = useState<'Dine-In' | 'Takeaway'>('Dine-In');
  const [tableOrName, setTableOrName] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(null);

  if (!open) return null;

  const entries = Object.entries(shortlist)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = MENU_ITEMS.find((m) => m.id === id);
      return item ? { item, qty } : null;
    })
    .filter((x): x is { item: (typeof MENU_ITEMS)[number]; qty: number } => x !== null);

  const subtotal = entries.reduce((sum, { item, qty }) => sum + item.price * qty, 0);
  const gst = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + gst;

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

    const order: PlacedOrder = {
      id: `${Date.now()}`,
      orderNumber: `INT-${Math.floor(1000 + Math.random() * 9000)}`,
      mode: orderMode,
      tableOrName: target,
      items: entries.map(({ item, qty }) => ({
        id: item.id,
        name: item.name,
        qty,
        price: item.price,
        image: item.image,
      })),
      subtotal,
      gst,
      total: grandTotal,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    if (user && supabase) {
      const { error: dbErr } = await supabase.from('orders').insert({
        user_id: user.id,
        order_number: order.orderNumber,
        mode: order.mode,
        table_or_name: order.tableOrName,
        items: order.items,
        subtotal: order.subtotal,
        gst: order.gst,
        total: order.total,
        notes: order.notes ?? '',
        status: 'Preparing',
      });
      if (dbErr) {
        setError('Could not save your order right now. Please try again.');
        return;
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
    setTableOrName('');
    setNotes('');
  };

  const handleClose = () => {
    setError('');
    setConfirmedOrder(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your Order Cart"
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-[#30251F]/60 backdrop-blur-[2px] flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#F5EFE5] h-full shadow-2xl flex flex-col justify-between border-l border-[#E5D5C0]"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E5D5C0] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#30251F]">
              {confirmedOrder ? 'Order Confirmed' : 'Your Cart'}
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
          <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col items-center justify-center text-center">
            <CheckCircle2 className="w-12 h-12 text-[#2E6F40] mb-4 stroke-[1.5]" />
            <p className="text-xs tracking-[0.14em] uppercase text-[#704B35] font-semibold mb-1">
              Sent to Kitchen
            </p>
            <h3 className="font-serif text-2xl font-semibold text-[#30251F] mb-2">
              Order #{confirmedOrder.orderNumber}
            </h3>
            <p className="text-[13.5px] text-[#30251F]/78 max-w-xs mb-6">
              Preparing fresh for <strong className="text-[#30251F]">{confirmedOrder.tableOrName}</strong>{' '}
              ({confirmedOrder.mode}). Estimated readiness: 25–30 mins.
            </p>

            <div className="w-full bg-white rounded-xl border border-[#E5D5C0] p-4 text-left space-y-2.5 text-sm mb-7">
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
              <div className="pt-2.5 border-t border-[#E5D5C0] flex justify-between font-semibold text-[#30251F]">
                <span>Total (incl. 5% GST)</span>
                <span className="tabular-nums">₹{confirmedOrder.total}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="px-7 py-3 text-sm font-medium text-white bg-[#704B35] hover:bg-[#5B3C29] rounded-lg transition-colors cursor-pointer"
            >
              Back to Menu
            </button>
          </div>
        ) : entries.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <p className="font-serif text-xl text-[#30251F] mb-2">Your cart is empty</p>
            <p className="text-[13.5px] text-[#30251F]/70 mb-6 max-w-xs">
              Explore our photographed dishes and tap ADD to start building your order.
            </p>
            <a
              href="#menu"
              onClick={handleClose}
              className="inline-flex px-6 py-2.5 text-sm font-medium text-white bg-[#704B35] rounded-lg hover:bg-[#5B3C29] transition-colors"
            >
              Browse Dishes
            </a>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {/* Dine-In / Takeaway switch */}
              <div className="grid grid-cols-2 p-1 bg-[#E5D5C0]/60 rounded-lg">
                {(['Dine-In', 'Takeaway'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setOrderMode(mode)}
                    className={`py-2 text-[13px] font-medium rounded-md transition-colors cursor-pointer ${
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
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#E5D5C0] shrink-0">
                      <ResilientImage
                        src={toThumbPath(item.image)}
                        alt={item.imageAlt}
                        fallbackLabel={item.name}
                        width={56}
                        height={56}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-[15px] font-medium text-[#30251F] leading-snug truncate">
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

              {/* Order details & notes */}
              <div className="bg-white rounded-xl border border-[#E5D5C0] p-4 space-y-3">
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
                    placeholder="Less spicy, extra raita, no garlic..."
                    className="w-full px-3 py-2 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:bg-white focus:border-[#A77B55]"
                  />
                </div>
              </div>

              {/* Swiggy/Zomato Bill Details */}
              <div className="bg-white rounded-xl border border-[#E5D5C0] p-4 space-y-2 text-[13px]">
                <p className="font-semibold text-[#30251F] mb-1">Bill Details</p>
                <div className="flex justify-between text-[#30251F]/75">
                  <span>Item Total</span>
                  <span className="tabular-nums">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-[#30251F]/75">
                  <span>GST (5%)</span>
                  <span className="tabular-nums">₹{gst}</span>
                </div>
                <div className="pt-2.5 mt-1 border-t border-[#E5D5C0] flex justify-between text-[15px] font-semibold text-[#30251F]">
                  <span>To Pay</span>
                  <span className="tabular-nums">₹{grandTotal}</span>
                </div>
              </div>

              {error && (
                <p role="alert" className="text-[12.5px] text-[#7A271A]">
                  {error}
                </p>
              )}
            </div>

            {/* Footer action */}
            <div className="px-5 py-4 bg-white border-t border-[#E5D5C0] flex items-center gap-3">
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
                className="flex-1 py-3 px-5 text-sm font-semibold text-white bg-[#704B35] hover:bg-[#5B3C29] transition-colors rounded-lg cursor-pointer tabular-nums"
              >
                Place Order · ₹{grandTotal}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

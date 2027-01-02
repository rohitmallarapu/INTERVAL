import { useMemo, useState } from 'react';
import { CalendarCheck, Check, Flame, ShoppingBag, Users, Utensils } from 'lucide-react';
import { MENU_ITEMS, toThumbPath } from '../data/restaurantData';
import { ResilientImage } from './ResilientImage';

interface FeastBuilderSectionProps {
  onAddBundle: (items: Record<string, number>, scrollToReservations?: boolean) => void;
}

type PartySize = 2 | 4 | 6;
type SpiceChoice = 'Mild' | 'Medium' | 'Spicy';

interface FeastBaseOption {
  id: string;
  label: string;
  shortTag: string;
  dietary: 'Veg' | 'Non-Veg';
  baseQtyMultiplier: number;
}

const FEAST_BASES: FeastBaseOption[] = [
  { id: 'md-1', label: 'Chicken Juicy Mandi', shortTag: 'Signature Platter', dietary: 'Non-Veg', baseQtyMultiplier: 1 },
  { id: 'md-2', label: 'Mutton Juicy Mandi', shortTag: 'Royal Slow-Braised', dietary: 'Non-Veg', baseQtyMultiplier: 1 },
  { id: 'md-3', label: 'Al Faham Chicken Mandi', shortTag: 'Charcoal Smoky', dietary: 'Non-Veg', baseQtyMultiplier: 1 },
  { id: 'md-4', label: 'Paneer & Veg Mandi', shortTag: 'Pure Veg Platter', dietary: 'Veg', baseQtyMultiplier: 1 },
  { id: 'hy-1', label: 'Nizami Chicken Biryani Handi', shortTag: 'Copper Handi Dum', dietary: 'Non-Veg', baseQtyMultiplier: 1 },
  { id: 'hy-3', label: 'Royal Paneer Biryani Handi', shortTag: 'Pure Veg Handi', dietary: 'Veg', baseQtyMultiplier: 1 },
];

const STARTER_OPTIONS = [
  { id: 'kb-1', label: 'Charcoal Kebab Platter', dietary: 'Non-Veg' as const },
  { id: 'kb-4', label: 'Hyderabadi Chicken 65', dietary: 'Non-Veg' as const },
  { id: 'kb-2', label: 'Zafrani Paneer Tikka', dietary: 'Veg' as const },
  { id: 'kb-5', label: 'Crispy Corn Pepper Salt', dietary: 'Veg' as const },
];

const DRINK_OPTIONS = [
  { id: 'bv-4', label: 'Fresh Mint Lime Soda' },
  { id: 'bv-3', label: 'Alphonso Mango Lassi' },
  { id: 'bv-2', label: 'Irani Dum Chai & Osmania' },
];

const DESSERT_OPTIONS = [
  { id: 'ds-1', label: 'Saffron Shahi Tukda' },
  { id: 'ds-2', label: 'Warm Double Ka Meetha' },
  { id: 'ds-3', label: 'Qubani Ka Meetha' },
];

const PARTY_SIZES: { size: PartySize; label: string; note: string }[] = [
  { size: 2, label: 'For 2 Guests', note: 'Intimate table' },
  { size: 4, label: 'For 4 Guests', note: 'Family favourite' },
  { size: 6, label: 'For 6 Guests', note: 'Grand celebration' },
];

function DietaryDot({ dietary }: { dietary: 'Veg' | 'Non-Veg' }) {
  const isVeg = dietary === 'Veg';
  return (
    <span
      className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[2px] border shrink-0 ${
        isVeg ? 'border-[#2E6F40]' : 'border-[#9B2C2C]'
      }`}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      {isVeg ? (
        <span className="w-1.5 h-1.5 rounded-full bg-[#2E6F40]" />
      ) : (
        <span className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[5.5px] border-b-[#9B2C2C]" />
      )}
    </span>
  );
}

export function FeastBuilderSection({ onAddBundle }: FeastBuilderSectionProps) {
  const [partySize, setPartySize] = useState<PartySize>(4);
  const [baseId, setBaseId] = useState<string>('md-1');
  const [spice, setSpice] = useState<SpiceChoice>('Medium');
  const [starterId, setStarterId] = useState<string | null>('kb-4');
  const [includeBreadCurry, setIncludeBreadCurry] = useState<boolean>(false);
  const [drinkId, setDrinkId] = useState<string | null>('bv-4');
  const [dessertId, setDessertId] = useState<string | null>('ds-1');
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const selectedBase = useMemo(
    () => MENU_ITEMS.find((m) => m.id === baseId) ?? MENU_ITEMS[0],
    [baseId]
  );

  const isVegBase = selectedBase.dietary === 'Veg';

  // Auto-keep starter vegetarian when a Veg base is chosen
  const handleSelectBase = (id: string) => {
    setBaseId(id);
    const baseItem = MENU_ITEMS.find((m) => m.id === id);
    if (baseItem?.dietary === 'Veg' && starterId) {
      const currentStarter = MENU_ITEMS.find((m) => m.id === starterId);
      if (currentStarter?.dietary === 'Non-Veg') {
        setStarterId('kb-2');
      }
    }
  };

  const bundlePlan = useMemo(() => {
    const qtyScale = partySize / 2; // 1 for 2 guests, 2 for 4, 3 for 6
    const items: Record<string, number> = {
      [baseId]: qtyScale,
    };

    if (starterId) {
      items[starterId] = partySize === 6 ? 2 : 1;
    }

    if (includeBreadCurry) {
      items[isVegBase ? 'cr-2' : 'cr-1'] = 1;
      items['rt-4'] = partySize;
    }

    if (drinkId) {
      items[drinkId] = partySize;
    }

    if (dessertId) {
      items[dessertId] = partySize === 6 ? 3 : partySize === 4 ? 2 : 1;
    }

    const lines = Object.entries(items)
      .map(([id, qty]) => {
        const dish = MENU_ITEMS.find((m) => m.id === id);
        return dish ? { dish, qty, lineTotal: dish.price * qty } : null;
      })
      .filter((x): x is { dish: (typeof MENU_ITEMS)[number]; qty: number; lineTotal: number } => x !== null);

    const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    const dishCount = lines.reduce((sum, l) => sum + l.qty, 0);
    const perGuest = Math.round(total / partySize);

    return { items, lines, total, dishCount, perGuest };
  }, [partySize, baseId, starterId, includeBreadCurry, drinkId, dessertId, isVegBase]);

  const handleAddToCart = () => {
    onAddBundle(bundlePlan.items, false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2200);
  };

  const handlePreOrderWithTable = () => {
    onAddBundle(bundlePlan.items, true);
  };

  return (
    <section
      id="feast-builder"
      className="scroll-mt-24 bg-[#F5EFE5] border-t border-[#E5D5C0] py-16 lg:py-22"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs tracking-[0.16em] uppercase text-[#704B35] font-medium mb-2.5">
            Custom Table Spread
          </p>
          <h2 className="font-serif text-[clamp(2rem,3.4vw,2.85rem)] leading-[1.12] text-[#30251F] font-medium mb-3">
            Interactive Mandi &amp; Feast Builder
          </h2>
          <p className="text-[15px] leading-[1.7] text-[#30251F]/78">
            Tailor a complete Hyderabadi or Arabian spread for your group with live pricing, then
            add it straight to your cart or pre-order it with your table booking.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
          {/* Left Builder Controls */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5D5C0] p-5 sm:p-7 space-y-7 shadow-[0_18px_46px_-28px_rgba(48,37,31,0.2)]">
            {/* Step 1: Party Size */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#704B35] flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  1. Party Size
                </p>
                <span className="text-[12px] text-[#30251F]/60">Scales quantities automatically</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {PARTY_SIZES.map(({ size, label, note }) => {
                  const active = partySize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setPartySize(size)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#30251F] text-[#F5EFE5] border-[#30251F]'
                          : 'bg-[#F5EFE5]/60 text-[#30251F] border-[#E5D5C0] hover:border-[#A77B55]'
                      }`}
                    >
                      <p className="text-[13.5px] font-semibold leading-tight">{label}</p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-[#E5D5C0]' : 'text-[#704B35]'
                        }`}
                      >
                        {note}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Platter / Handi Base */}
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#704B35] flex items-center gap-2 mb-3">
                <Utensils className="w-4 h-4" />
                2. Choose Your Centerpiece
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FEAST_BASES.map((base) => {
                  const dish = MENU_ITEMS.find((m) => m.id === base.id);
                  if (!dish) return null;
                  const active = baseId === base.id;
                  return (
                    <button
                      key={base.id}
                      type="button"
                      onClick={() => handleSelectBase(base.id)}
                      className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F5EFE5] border-[#704B35] ring-1 ring-[#704B35]'
                          : 'bg-white border-[#E5D5C0] hover:border-[#A77B55]'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#E5D5C0] shrink-0">
                        <ResilientImage
                          src={toThumbPath(dish.image)}
                          alt={dish.imageAlt}
                          fallbackLabel={base.label}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <DietaryDot dietary={base.dietary} />
                          <span className="text-[13px] font-semibold text-[#30251F] truncate">
                            {base.label}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#704B35] mt-0.5 tabular-nums">
                          {base.shortTag} · ₹{dish.price}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Spice Level */}
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#704B35] flex items-center gap-2 mb-3">
                <Flame className="w-4 h-4" />
                3. Spice Preference
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {(['Mild', 'Medium', 'Spicy'] as SpiceChoice[]).map((level) => {
                  const active = spice === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSpice(level)}
                      className={`py-2.5 px-3 rounded-xl border text-[13px] font-medium transition-colors cursor-pointer ${
                        active
                          ? level === 'Spicy'
                            ? 'bg-[#9B2C2C] text-white border-[#9B2C2C]'
                            : 'bg-[#704B35] text-white border-[#704B35]'
                          : 'bg-[#F5EFE5]/60 text-[#30251F]/80 border-[#E5D5C0] hover:border-[#A77B55]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Add-on Sides */}
            <div className="space-y-4 pt-2 border-t border-[#E5D5C0]">
              <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#704B35]">
                4. Round Out the Table
              </p>

              {/* Starters */}
              <div>
                <p className="text-[12px] font-medium text-[#30251F]/70 mb-2">Starter</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setStarterId(null)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border cursor-pointer transition-colors ${
                      starterId === null
                        ? 'bg-[#30251F] text-[#F5EFE5] border-[#30251F]'
                        : 'bg-white text-[#30251F]/75 border-[#E5D5C0] hover:border-[#A77B55]'
                    }`}
                  >
                    None
                  </button>
                  {STARTER_OPTIONS.filter((s) => !isVegBase || s.dietary === 'Veg').map((s) => {
                    const active = starterId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setStarterId(s.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#704B35] text-white border-[#704B35]'
                            : 'bg-[#F5EFE5]/60 text-[#30251F] border-[#E5D5C0] hover:border-[#A77B55]'
                        }`}
                      >
                        <DietaryDot dietary={s.dietary} />
                        <span>{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Curry + Garlic Naan */}
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F5EFE5]/65 border border-[#E5D5C0]">
                <div>
                  <p className="text-[13px] font-semibold text-[#30251F]">
                    Add {isVegBase ? 'Dal Makhani' : 'Smoked Butter Chicken'} &amp; {partySize}× Garlic Butter Naan
                  </p>
                  <p className="text-[11.5px] text-[#704B35]">
                    Classic gravy &amp; clay-oven bread pairing for the table
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={includeBreadCurry}
                  onClick={() => setIncludeBreadCurry((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer shrink-0 ${
                    includeBreadCurry
                      ? 'bg-[#2E6F40] text-white'
                      : 'bg-white text-[#704B35] border border-[#D9C4AA] hover:border-[#704B35]'
                  }`}
                >
                  {includeBreadCurry ? 'Added ✓' : '+ Add'}
                </button>
              </div>

              {/* Drinks */}
              <div>
                <p className="text-[12px] font-medium text-[#30251F]/70 mb-2">
                  Drinks ({partySize}×)
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDrinkId(null)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border cursor-pointer transition-colors ${
                      drinkId === null
                        ? 'bg-[#30251F] text-[#F5EFE5] border-[#30251F]'
                        : 'bg-white text-[#30251F]/75 border-[#E5D5C0] hover:border-[#A77B55]'
                    }`}
                  >
                    None
                  </button>
                  {DRINK_OPTIONS.map((d) => {
                    const active = drinkId === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDrinkId(d.id)}
                        className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#704B35] text-white border-[#704B35]'
                            : 'bg-[#F5EFE5]/60 text-[#30251F] border-[#E5D5C0] hover:border-[#A77B55]'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dessert */}
              <div>
                <p className="text-[12px] font-medium text-[#30251F]/70 mb-2">Sweet Finale</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDessertId(null)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border cursor-pointer transition-colors ${
                      dessertId === null
                        ? 'bg-[#30251F] text-[#F5EFE5] border-[#30251F]'
                        : 'bg-white text-[#30251F]/75 border-[#E5D5C0] hover:border-[#A77B55]'
                    }`}
                  >
                    None
                  </button>
                  {DESSERT_OPTIONS.map((ds) => {
                    const active = dessertId === ds.id;
                    return (
                      <button
                        key={ds.id}
                        type="button"
                        onClick={() => setDessertId(ds.id)}
                        className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#704B35] text-white border-[#704B35]'
                            : 'bg-[#F5EFE5]/60 text-[#30251F] border-[#E5D5C0] hover:border-[#A77B55]'
                        }`}
                      >
                        {ds.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Feast Preview Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 bg-[#30251F] text-[#F5EFE5] rounded-2xl overflow-hidden shadow-[0_24px_54px_-22px_rgba(48,37,31,0.45)] border border-[#704B35]/35">
            <div className="relative aspect-[16/10] bg-[#231A15]">
              <ResilientImage
                src={selectedBase.image}
                alt={selectedBase.imageAlt}
                fallbackLabel={selectedBase.name}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#30251F] via-[#30251F]/25 to-transparent" />
              <div className="absolute bottom-3.5 left-5 right-5 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#E5D5C0]">
                    Your Feast · {partySize} Guests · {spice}
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white leading-tight mt-0.5">
                    {selectedBase.name}
                  </h3>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="space-y-2.5 text-[13px] pb-4 border-b border-[#F5EFE5]/14">
                {bundlePlan.lines.map(({ dish, qty, lineTotal }) => (
                  <div key={dish.id} className="flex items-baseline justify-between gap-3">
                    <span className="text-[#F5EFE5]/88 truncate">
                      {qty} × {dish.name}
                    </span>
                    <span className="text-[#E5D5C0] font-medium tabular-nums shrink-0">
                      ₹{lineTotal}
                    </span>
                  </div>
                ))}
              </div>

              <div className="py-4 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[11.5px] uppercase tracking-[0.14em] text-[#E5D5C0]/80">
                    Spread Total (excl. GST)
                  </p>
                  <p className="text-[12.5px] text-[#E5D5C0] mt-0.5 tabular-nums">
                    Approx. ₹{bundlePlan.perGuest} per guest · {bundlePlan.dishCount} items
                  </p>
                </div>
                <p className="font-serif text-3xl font-semibold text-white tabular-nums">
                  ₹{bundlePlan.total}
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-[14px] font-semibold transition-colors cursor-pointer ${
                    justAdded
                      ? 'bg-[#2E6F40] text-white'
                      : 'bg-[#F5EFE5] text-[#30251F] hover:bg-white'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Feast Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add Feast to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePreOrderWithTable}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-[13.5px] font-medium text-[#F5EFE5] border border-[#C69C6D]/60 hover:bg-[#704B35] transition-colors cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4 text-[#E5D5C0]" />
                  <span>Pre-Order This Feast With a Table</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

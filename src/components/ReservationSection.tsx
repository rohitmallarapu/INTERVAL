import { useState, useEffect, type FormEvent } from 'react';
import { Calendar, CheckCircle2, Clock, Trash2, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { RESTAURANT_INFO, type Reservation } from '../data/restaurantData';
import { supabase } from '../lib/supabase';

const STORAGE_KEY = 'interval_reservations_v1';

const TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
  '8:00 PM',
  '9:00 PM',
  '10:00 PM',
];

const SEATING_OPTIONS: Reservation['seating'][] = [
  'Indoor Dining',
  'Arched Alcove',
  'Courtyard Garden',
  'Private Table',
];

function getTodayIso(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseTimeSlotToMinutes(slot: string): number {
  const match = slot.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function isSlotExpired(slot: string, selectedDate: string, now: Date): boolean {
  const todayIso = getTodayIso(now);
  if (selectedDate < todayIso) return true;
  if (selectedDate > todayIso) return false;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return parseTimeSlotToMinutes(slot) <= currentMinutes;
}

function getNextAvailableSlot(selectedDate: string, now: Date): string {
  return TIME_SLOTS.find((slot) => !isSlotExpired(slot, selectedDate, now)) ?? '';
}

export function ReservationSection() {
  const { user } = useAuth();
  const [now, setNow] = useState(() => new Date());
  const todayIso = getTodayIso(now);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState(() => getTodayIso());
  const [timeSlot, setTimeSlot] = useState(() => {
    const current = new Date();
    const today = getTodayIso(current);
    return getNextAvailableSlot(today, current) || TIME_SLOTS[0];
  });
  const [guests, setGuests] = useState(4);
  const [seating, setSeating] = useState<Reservation['seating']>('Arched Alcove');
  const [occasion, setOccasion] = useState('Casual Dining');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [latestConfirmed, setLatestConfirmed] = useState<Reservation | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Reservation[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const availableSlots = TIME_SLOTS.filter((slot) => !isSlotExpired(slot, date, now));
  const isToday = date === todayIso;
  const allSlotsExpired = availableSlots.length === 0;

  useEffect(() => {
    if (!date) return;
    if (!timeSlot || isSlotExpired(timeSlot, date, now)) {
      const next = getNextAvailableSlot(date, now);
      if (next !== timeSlot) {
        setTimeSlot(next);
      }
    }
  }, [date, now, timeSlot]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
    } catch {
      // ignore storage errors
    }
  }, [reservations]);

  useEffect(() => {
    if (!user || !supabase) return;
    if (!email && user.email) {
      setEmail(user.email);
    }
    let cancelled = false;
    supabase
      .from('reservations')
      .select(
        'id, reference, guest_name, phone, email, reservation_date, time_slot, guests, seating, occasion, notes, created_at'
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(6)
      .then(({ data, error: fetchErr }) => {
        if (cancelled || fetchErr || !data) return;
        setReservations(
          data.map((row) => ({
            id: row.id as string,
            reference: row.reference as string,
            guestName: row.guest_name as string,
            phone: row.phone as string,
            email: (row.email as string) ?? '',
            date: row.reservation_date as string,
            timeSlot: row.time_slot as string,
            guests: row.guests as number,
            seating: row.seating as Reservation['seating'],
            occasion: (row.occasion as string) ?? undefined,
            notes: (row.notes as string) ?? undefined,
            createdAt: row.created_at as string,
          }))
        );
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = guestName.trim();
    const cleanedPhone = phone.replace(/[^\d+]/g, '');
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name for the reservation.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }
    if (!date) {
      setError('Please choose a reservation date.');
      return;
    }
    const freshNow = new Date();
    setNow(freshNow);
    const freshToday = getTodayIso(freshNow);
    if (date < freshToday) {
      setError('Please choose today or a future date.');
      return;
    }
    if (!timeSlot || isSlotExpired(timeSlot, date, freshNow)) {
      const nextOpen = getNextAvailableSlot(date, freshNow);
      setTimeSlot(nextOpen);
      setError(
        nextOpen
          ? 'That time slot has just passed. We moved your selection to the next available slot — please review and confirm.'
          : 'All time slots for today have passed. Please choose a later date.'
      );
      return;
    }

    const referenceCode = `INT-${Math.floor(1000 + Math.random() * 9000)}`;
    const booking: Reservation = {
      id: `${Date.now()}`,
      reference: referenceCode,
      guestName: trimmedName,
      phone: phone.trim(),
      email: trimmedEmail,
      date,
      timeSlot,
      guests,
      seating,
      occasion,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    if (user && supabase) {
      const { data, error: dbErr } = await supabase
        .from('reservations')
        .insert({
          user_id: user.id,
          reference: booking.reference,
          guest_name: booking.guestName,
          phone: booking.phone,
          email: booking.email,
          reservation_date: booking.date,
          time_slot: booking.timeSlot,
          guests: booking.guests,
          seating: booking.seating,
          occasion: booking.occasion,
          notes: booking.notes,
        })
        .select('id')
        .single();
      if (dbErr) {
        setError('Could not save your reservation to your account. Please try again.');
        return;
      }
      if (data?.id) {
        booking.id = data.id as string;
      }
    }

    setReservations((prev) => [booking, ...prev].slice(0, 6));
    setLatestConfirmed(booking);
    setGuestName('');
    setPhone('');
    setNotes('');
  };

  const handleCancel = async (id: string) => {
    if (user && supabase) {
      await supabase.from('reservations').delete().eq('id', id).eq('user_id', user.id);
    }
    setReservations((prev) => prev.filter((item) => item.id !== id));
    if (latestConfirmed?.id === id) {
      setLatestConfirmed(null);
    }
  };

  const formatDate = (iso: string) => {
    try {
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      return dt.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  return (
    <section
      id="reservations"
      className="bg-[#E5D5C0]/45 border-y border-[#E5D5C0] py-20 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left editorial intro & saved reservations */}
          <div className="lg:col-span-5">
            <p className="text-xs tracking-[0.14em] uppercase text-[#704B35] font-medium mb-3">
              Table Bookings
            </p>
            <h2 className="font-serif text-[clamp(2.1rem,3.5vw,3rem)] leading-[1.12] text-[#30251F] font-medium mb-5">
              Reserve Your Table
            </h2>
            <p className="text-[15px] leading-[1.8] text-[#30251F]/80 mb-8 max-w-[46ch]">
              Whether it is a quiet lunch for two or a celebratory family table around a copper
              handi, we will prepare your seating with care before you arrive.
            </p>

            <div className="space-y-4 pt-6 border-t border-[#30251F]/12 text-[14px] text-[#30251F]/80 mb-10">
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#704B35] mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-[#30251F]">Service Hours</p>
                  <p className="text-[13.5px] text-[#30251F]/72 tabular-nums">
                    Mon – Thu: 10:00 AM – 11:00 PM · Fri – Sun: 10:00 AM – 11:45 PM
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-4 h-4 text-[#704B35] mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-[#30251F]">Private Gatherings</p>
                  <p className="text-[13.5px] text-[#30251F]/72">
                    For parties of 10 or more, call{' '}
                    <a
                      href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, '')}`}
                      className="font-medium text-[#704B35] hover:underline tabular-nums"
                    >
                      {RESTAURANT_INFO.phone}
                    </a>{' '}
                    so our chef can curate a shared menu.
                  </p>
                </div>
              </div>
            </div>

            {/* Saved reservations on this device */}
            {reservations.length > 0 && (
              <div className="pt-6 border-t border-[#30251F]/12">
                <h3 className="font-serif text-xl text-[#30251F] font-medium mb-4">
                  Your Upcoming Reservations
                </h3>
                <div className="space-y-3">
                  {reservations.map((booking) => (
                    <div
                      key={booking.id}
                      className="bg-[#F5EFE5] rounded-xl p-4 border border-[#E5D5C0] flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 text-[11.5px] text-[#704B35] font-medium mb-1">
                          <span className="tabular-nums">{booking.reference}</span>
                          <span aria-hidden="true">·</span>
                          <span>{booking.seating}</span>
                        </div>
                        <p className="font-serif text-[17px] text-[#30251F] font-medium truncate">
                          {booking.guestName}
                        </p>
                        <p className="text-[13px] text-[#30251F]/75 tabular-nums mt-0.5">
                          {formatDate(booking.date)} · {booking.timeSlot} · {booking.guests}{' '}
                          {booking.guests === 1 ? 'Guest' : 'Guests'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCancel(booking.id)}
                        aria-label={`Cancel reservation ${booking.reference}`}
                        className="p-2 text-[#704B35]/70 hover:text-[#30251F] hover:bg-[#E5D5C0]/60 rounded-md transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right reservation form / confirmation card */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl p-6 sm:p-9 shadow-[0_20px_54px_-28px_rgba(48,37,31,0.22)]">
              {latestConfirmed ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="w-11 h-11 text-[#704B35] mx-auto mb-4 stroke-[1.5]" />
                  <p className="text-xs tracking-[0.14em] uppercase text-[#A77B55] font-medium mb-2">
                    Booking Confirmed
                  </p>
                  <h3 className="font-serif text-3xl text-[#30251F] font-medium mb-2">
                    We Look Forward to Hosting You
                  </h3>
                  <p className="text-sm text-[#30251F]/75 max-w-md mx-auto mb-7">
                    Thank you, {latestConfirmed.guestName}. Your table request has been saved
                    under reference{' '}
                    <span className="font-semibold text-[#30251F] tabular-nums">
                      {latestConfirmed.reference}
                    </span>
                    .
                  </p>

                  <div className="max-w-md mx-auto bg-[#F5EFE5] rounded-xl p-5 border border-[#E5D5C0] text-left space-y-2.5 text-sm mb-8">
                    <div className="flex justify-between gap-4">
                      <span className="text-[#704B35]">Date &amp; Time</span>
                      <span className="text-[#30251F] font-medium tabular-nums">
                        {formatDate(latestConfirmed.date)}, {latestConfirmed.timeSlot}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#704B35]">Party Size</span>
                      <span className="text-[#30251F] font-medium tabular-nums">
                        {latestConfirmed.guests}{' '}
                        {latestConfirmed.guests === 1 ? 'Guest' : 'Guests'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#704B35]">Seating Area</span>
                      <span className="text-[#30251F] font-medium">{latestConfirmed.seating}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#704B35]">Phone</span>
                      <span className="text-[#30251F] font-medium tabular-nums">
                        {latestConfirmed.phone}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const freshNow = new Date();
                      setNow(freshNow);
                      if (!timeSlot || isSlotExpired(timeSlot, date, freshNow)) {
                        setTimeSlot(getNextAvailableSlot(date, freshNow));
                      }
                      setLatestConfirmed(null);
                    }}
                    className="px-6 py-3 text-sm font-medium text-white bg-[#704B35] hover:bg-[#5B3C29] transition-colors rounded-md cursor-pointer"
                  >
                    Make Another Reservation
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="res-name"
                        className="block text-[13px] font-medium text-[#30251F] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="res-name"
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="e.g. Kavya Reddy"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] placeholder:text-[#30251F]/40 focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="res-phone"
                        className="block text-[13px] font-medium text-[#30251F] mb-1.5"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="res-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98480 00000"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] placeholder:text-[#30251F]/40 focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label
                        htmlFor="res-date"
                        className="block text-[13px] font-medium text-[#30251F] mb-1.5"
                      >
                        Date *
                      </label>
                      <div className="relative">
                        <input
                          id="res-date"
                          type="date"
                          required
                          min={todayIso}
                          value={date}
                          onChange={(e) => {
                            setError('');
                            setDate(e.target.value);
                          }}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] tabular-nums focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="res-guests"
                        className="block text-[13px] font-medium text-[#30251F] mb-1.5"
                      >
                        Guests
                      </label>
                      <select
                        id="res-guests"
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] tabular-nums focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="res-occasion"
                        className="block text-[13px] font-medium text-[#30251F] mb-1.5"
                      >
                        Occasion
                      </label>
                      <select
                        id="res-occasion"
                        value={occasion}
                        onChange={(e) => setOccasion(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                      >
                        <option>Casual Dining</option>
                        <option>Family Dinner</option>
                        <option>Birthday</option>
                        <option>Anniversary</option>
                        <option>Business Meal</option>
                      </select>
                    </div>
                  </div>

                  {/* Time slot selector */}
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                      <p className="text-[13px] font-medium text-[#30251F]">
                        Preferred Time Slot
                      </p>
                      <span className="text-[11.5px] text-[#704B35]">
                        {allSlotsExpired
                          ? 'All slots for today have passed — please pick a later date'
                          : isToday
                            ? 'Past slots close automatically'
                            : 'All time slots open'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {TIME_SLOTS.map((slot) => {
                        const expired = isSlotExpired(slot, date, now);
                        const selected = !expired && timeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={expired}
                            aria-disabled={expired}
                            onClick={() => {
                              if (expired) return;
                              setError('');
                              setTimeSlot(slot);
                            }}
                            className={`py-2 px-2 text-[12px] sm:text-[12.5px] font-medium rounded-md tabular-nums transition-colors flex flex-col items-center justify-center leading-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] ${
                              expired
                                ? 'bg-[#E5D5C0]/40 text-[#30251F]/35 border border-[#E5D5C0]/70 cursor-not-allowed'
                                : selected
                                  ? 'bg-[#30251F] text-[#F5EFE5] cursor-pointer'
                                  : 'bg-[#F5EFE5] text-[#30251F]/80 border border-[#E5D5C0] hover:border-[#A77B55] cursor-pointer'
                            }`}
                          >
                            <span className={expired ? 'line-through' : ''}>{slot}</span>
                            {expired && (
                              <span className="text-[10px] font-normal tracking-wide uppercase mt-0.5 no-underline">
                                Closed
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Seating preference */}
                  <div>
                    <p className="text-[13px] font-medium text-[#30251F] mb-2">
                      Seating Preference
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {SEATING_OPTIONS.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setSeating(option)}
                          className={`py-2 px-2.5 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] ${
                            seating === option
                              ? 'bg-[#704B35] text-white'
                              : 'bg-[#F5EFE5] text-[#30251F]/80 border border-[#E5D5C0] hover:border-[#A77B55]'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="res-email"
                        className="block text-[13px] font-medium text-[#30251F] mb-1.5"
                      >
                        Email (Optional)
                      </label>
                      <input
                        id="res-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] placeholder:text-[#30251F]/40 focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="res-notes"
                        className="block text-[13px] font-medium text-[#30251F] mb-1.5"
                      >
                        Special Requests
                      </label>
                      <input
                        id="res-notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="High chair, allergies, cake note..."
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] placeholder:text-[#30251F]/40 focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                      />
                    </div>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="text-[13px] text-[#7A271A] bg-[#FEF3F2] border border-[#FECDCA] rounded-md px-3.5 py-2.5"
                    >
                      {error}
                    </p>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <span className="text-[12.5px] text-[#30251F]/65 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#704B35]" />
                      No booking deposit required
                    </span>
                    <button
                      type="submit"
                      disabled={allSlotsExpired}
                      aria-disabled={allSlotsExpired}
                      className={`px-8 py-3.5 text-sm font-medium text-white rounded-md whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] focus-visible:ring-offset-2 ${
                        allSlotsExpired
                          ? 'bg-[#704B35]/40 cursor-not-allowed'
                          : 'bg-[#704B35] hover:bg-[#5B3C29] cursor-pointer'
                      }`}
                    >
                      {allSlotsExpired ? 'Choose Another Date' : 'Confirm Reservation'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

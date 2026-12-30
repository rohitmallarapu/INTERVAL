import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  Mail,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { IMAGES, RESTAURANT_INFO, type PlacedOrder, type Reservation } from '../data/restaurantData';
import {
  hasInvalidSupabaseUrl,
  hasSecretKeyInClientEnv,
  supabase,
} from '../lib/supabase';
import { ResilientImage } from './ResilientImage';

interface AuthPageProps {
  onBack: () => void;
}

type AuthMode = 'signin' | 'signup' | 'magic' | 'reset';

export function AuthPage({ onBack }: AuthPageProps) {
  const {
    user,
    isConfigured,
    signInWithEmail,
    signUpWithEmail,
    sendMagicLink,
    sendPasswordReset,
    signOut,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // Signed-in guest history from Supabase
  const [orders, setOrders] = useState<PlacedOrder[]>([]);
  const [bookings, setBookings] = useState<Reservation[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    if (!user || !supabase) return;
    let cancelled = false;
    setHistoryLoading(true);

    Promise.all([
      supabase
        .from('orders')
        .select('id, order_number, mode, table_or_name, items, subtotal, gst, total, notes, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10),
      supabase
        .from('reservations')
        .select(
          'id, reference, guest_name, phone, email, reservation_date, time_slot, guests, seating, occasion, notes, created_at'
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10),
    ])
      .then(([ordersRes, bookingsRes]) => {
        if (cancelled) return;
        if (!ordersRes.error && ordersRes.data) {
          setOrders(
            ordersRes.data.map((row) => ({
              id: row.id as string,
              orderNumber: row.order_number as string,
              mode: row.mode as 'Dine-In' | 'Takeaway',
              tableOrName: row.table_or_name as string,
              items: (row.items as PlacedOrder['items']) ?? [],
              subtotal: row.subtotal as number,
              gst: row.gst as number,
              total: row.total as number,
              notes: (row.notes as string) ?? undefined,
              createdAt: row.created_at as string,
            }))
          );
        }
        if (!bookingsRes.error && bookingsRes.data) {
          setBookings(
            bookingsRes.data.map((row) => ({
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
        }
        setHistoryLoading(false);
      })
      .catch(() => {
        if (!cancelled) setHistoryLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setStatusMessage('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'signup' && fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if ((mode === 'signin' || mode === 'signup') && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const res = await signInWithEmail(trimmedEmail, password);
        if (res.error) setError(res.error);
        else if (res.message) setStatusMessage(res.message);
      } else if (mode === 'signup') {
        const res = await signUpWithEmail(trimmedEmail, password, fullName);
        if (res.error) setError(res.error);
        else if (res.message) setStatusMessage(res.message);
      } else if (mode === 'magic') {
        const res = await sendMagicLink(trimmedEmail);
        if (res.error) setError(res.error);
        else if (res.message) setStatusMessage(res.message);
      } else {
        const res = await sendPasswordReset(trimmedEmail);
        if (res.error) setError(res.error);
        else if (res.message) setStatusMessage(res.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'Guest';

  return (
    <div className="min-h-screen bg-[#F5EFE5] paper-grain flex flex-col">
      {/* Compact top bar */}
      <header className="h-16 border-b border-[#E5D5C0] bg-[#F5EFE5]/95 px-5 sm:px-8 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#30251F] hover:text-[#704B35] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Menu</span>
        </button>

        <span className="font-serif text-xl font-semibold tracking-[0.18em] text-[#30251F]">
          {RESTAURANT_INFO.name}
        </span>

        <div className="w-24" aria-hidden="true" />
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-10 lg:py-14 flex items-center">
        {user ? (
          /* Signed-in Account Dashboard */
          <div className="w-full space-y-8">
            <div className="bg-white rounded-2xl p-7 sm:p-9 shadow-[0_20px_50px_-28px_rgba(48,37,31,0.22)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-[#E5D5C0] text-[#704B35] flex items-center justify-center shrink-0">
                  <UserIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#704B35] font-medium">
                    INTERVAL Member Account
                  </p>
                  <h1 className="font-serif text-3xl text-[#30251F] font-semibold leading-tight">
                    Welcome, {displayName}
                  </h1>
                  <p className="text-sm text-[#30251F]/70 mt-0.5">{user.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  setOrders([]);
                  setBookings([]);
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[#30251F] border border-[#704B35]/35 hover:border-[#704B35] hover:bg-[#F5EFE5] rounded-lg transition-colors cursor-pointer self-start sm:self-center"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
              {/* Saved Orders */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-[0_14px_36px_-24px_rgba(48,37,31,0.18)]">
                <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[#E5D5C0]">
                  <ShoppingBag className="w-4 h-4 text-[#704B35]" />
                  <h2 className="font-serif text-xl font-semibold text-[#30251F]">
                    Recent Orders
                  </h2>
                </div>
                {historyLoading ? (
                  <p className="text-sm text-[#30251F]/65 py-6">Loading your orders...</p>
                ) : orders.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-sm text-[#30251F]/70 mb-4">
                      No orders placed from this account yet.
                    </p>
                    <button
                      type="button"
                      onClick={onBack}
                      className="px-5 py-2 text-sm font-medium text-white bg-[#704B35] rounded-lg hover:bg-[#5B3C29] transition-colors cursor-pointer"
                    >
                      Explore Menu
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-4 rounded-xl bg-[#F5EFE5]/65 border border-[#E5D5C0]"
                      >
                        <div className="flex justify-between gap-2 text-[12px] text-[#704B35] font-medium mb-1">
                          <span className="tabular-nums">#{ord.orderNumber}</span>
                          <span>
                            {ord.mode} · {ord.tableOrName}
                          </span>
                        </div>
                        <p className="text-sm text-[#30251F]">
                          {ord.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                        </p>
                        <p className="text-sm font-semibold text-[#30251F] tabular-nums mt-1.5">
                          ₹{ord.total}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saved Reservations */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-[0_14px_36px_-24px_rgba(48,37,31,0.18)]">
                <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[#E5D5C0]">
                  <Calendar className="w-4 h-4 text-[#704B35]" />
                  <h2 className="font-serif text-xl font-semibold text-[#30251F]">
                    Table Reservations
                  </h2>
                </div>
                {historyLoading ? (
                  <p className="text-sm text-[#30251F]/65 py-6">Loading your reservations...</p>
                ) : bookings.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-sm text-[#30251F]/70 mb-4">
                      You have no upcoming bookings saved yet.
                    </p>
                    <button
                      type="button"
                      onClick={onBack}
                      className="px-5 py-2 text-sm font-medium text-white bg-[#704B35] rounded-lg hover:bg-[#5B3C29] transition-colors cursor-pointer"
                    >
                      Book a Table
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {bookings.map((bk) => (
                      <div
                        key={bk.id}
                        className="p-4 rounded-xl bg-[#F5EFE5]/65 border border-[#E5D5C0]"
                      >
                        <div className="flex justify-between gap-2 text-[12px] text-[#704B35] font-medium mb-1">
                          <span className="tabular-nums">{bk.reference}</span>
                          <span>{bk.seating}</span>
                        </div>
                        <p className="font-serif text-lg text-[#30251F] font-medium">
                          {bk.guestName}
                        </p>
                        <p className="text-[13px] text-[#30251F]/75 tabular-nums mt-0.5">
                          {bk.date} · {bk.timeSlot} · {bk.guests} Guests
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Editorial Split Email Login Card */
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl overflow-hidden shadow-[0_28px_70px_-32px_rgba(48,37,31,0.3)] border border-[#E5D5C0]">
            {/* Left culinary campaign panel */}
            <div className="hidden lg:flex lg:col-span-5 relative bg-[#30251F] flex-col justify-between p-10 text-white">
              <ResilientImage
                src={IMAGES.interior}
                alt="Sunlit interior of INTERVAL restaurant"
                fallbackLabel="INTERVAL Dining"
                className="absolute inset-0 w-full h-full object-cover opacity-55"
              />
              <div className="relative z-10">
                <p className="font-serif text-2xl tracking-[0.2em] font-semibold">
                  {RESTAURANT_INFO.name}
                </p>
                <p className="font-serif italic text-[#E5D5C0] text-sm mt-1">
                  {RESTAURANT_INFO.tagline}
                </p>
              </div>
              <div className="relative z-10 space-y-3">
                <h2 className="font-serif text-3xl leading-tight font-medium">
                  Sign in for saved orders &amp; effortless bookings.
                </h2>
                <p className="text-[13.5px] leading-relaxed text-white/85">
                  Keep your favourite Hyderabadi biryanis, past dine-in orders, and table
                  reservations synced securely to your email account.
                </p>
              </div>
            </div>

            {/* Right form panel */}
            <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-center">
              <div className="max-w-md w-full mx-auto">
                <p className="text-xs uppercase tracking-[0.14em] text-[#704B35] font-semibold mb-2">
                  Guest Sign In
                </p>
                <h1 className="font-serif text-3xl sm:text-[34px] font-semibold text-[#30251F] leading-tight mb-2">
                  {mode === 'signin'
                    ? 'Welcome Back'
                    : mode === 'signup'
                      ? 'Create Your Account'
                      : mode === 'magic'
                        ? 'Email Sign-In Link'
                        : 'Reset Password'}
                </h1>
                <p className="text-[13.5px] text-[#30251F]/70 mb-6">
                  {mode === 'signin'
                    ? 'Sign in with your email address and password.'
                    : mode === 'signup'
                      ? 'Register with your email to save orders and table bookings.'
                      : mode === 'magic'
                        ? 'We will email you a one-tap sign-in link—no password required.'
                        : 'Enter your email and we will send password reset instructions.'}
                </p>

                {!isConfigured && (
                  <div className="mb-6 p-4 rounded-xl bg-[#F5EFE5] border border-[#D9C4AA] text-[12.5px] leading-relaxed text-[#30251F]/85">
                    <p className="font-semibold text-[#704B35] mb-1">
                      {hasSecretKeyInClientEnv
                        ? 'Use Your Publishable Key Instead'
                        : hasInvalidSupabaseUrl
                          ? 'Check Your Supabase Project URL'
                          : 'Connect Your Supabase Project'}
                    </p>
                    <p>
                      {hasSecretKeyInClientEnv
                        ? 'A private secret key was placed in VITE_SUPABASE_ANON_KEY. For browser security, replace it in Settings → Secrets with your public sb_publishable_ key (and rotate the private key in Supabase).'
                        : hasInvalidSupabaseUrl
                          ? 'VITE_SUPABASE_URL must be your project URL starting with https:// (for example https://xxxx.supabase.co). Please update it in Settings → Secrets.'
                          : 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment secrets to activate email sign-in and database sync.'}
                    </p>
                  </div>
                )}

                {/* Mode switcher */}
                {(mode === 'signin' || mode === 'signup') && (
                  <div className="grid grid-cols-2 p-1 bg-[#F5EFE5] rounded-lg mb-6">
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className={`py-2 text-[13px] font-medium rounded-md transition-colors cursor-pointer ${
                        mode === 'signin'
                          ? 'bg-white text-[#30251F] shadow-sm'
                          : 'text-[#30251F]/70 hover:text-[#30251F]'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className={`py-2 text-[13px] font-medium rounded-md transition-colors cursor-pointer ${
                        mode === 'signup'
                          ? 'bg-white text-[#30251F] shadow-sm'
                          : 'text-[#30251F]/70 hover:text-[#30251F]'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {mode === 'signup' && (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="block text-[13px] font-medium text-[#30251F] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Ananya Reddy"
                        className="w-full px-4 py-2.5 text-sm bg-[#F5EFE5]/50 border border-[#E5D5C0] rounded-lg text-[#30251F] placeholder:text-[#30251F]/40 focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-[13px] font-medium text-[#30251F] mb-1.5"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#704B35]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F5EFE5]/50 border border-[#E5D5C0] rounded-lg text-[#30251F] placeholder:text-[#30251F]/40 focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                      />
                    </div>
                  </div>

                  {(mode === 'signin' || mode === 'signup') && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="auth-password"
                          className="block text-[13px] font-medium text-[#30251F]"
                        >
                          Password
                        </label>
                        {mode === 'signin' && (
                          <button
                            type="button"
                            onClick={() => switchMode('reset')}
                            className="text-[12px] text-[#704B35] hover:underline cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          id="auth-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimum 6 characters"
                          className="w-full pl-4 pr-11 py-2.5 text-sm bg-[#F5EFE5]/50 border border-[#E5D5C0] rounded-lg text-[#30251F] placeholder:text-[#30251F]/40 focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#704B35]/70 hover:text-[#30251F] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {error && (
                    <p
                      role="alert"
                      className="text-[13px] text-[#7A271A] bg-[#FEF3F2] border border-[#FECDCA] rounded-lg px-3.5 py-2.5"
                    >
                      {error}
                    </p>
                  )}

                  {statusMessage && (
                    <div className="flex items-start gap-2.5 text-[13px] text-[#22543D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg px-3.5 py-2.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{statusMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 text-sm font-semibold text-white bg-[#704B35] hover:bg-[#5B3C29] disabled:opacity-60 transition-colors rounded-lg cursor-pointer"
                  >
                    {submitting
                      ? 'Please wait...'
                      : mode === 'signin'
                        ? 'Sign In with Email'
                        : mode === 'signup'
                          ? 'Create Account'
                          : mode === 'magic'
                            ? 'Send Magic Link'
                            : 'Send Reset Instructions'}
                  </button>
                </form>

                {/* Secondary auth options */}
                <div className="mt-6 pt-5 border-t border-[#E5D5C0] flex flex-wrap items-center justify-between gap-3 text-[13px]">
                  {mode === 'signin' ? (
                    <button
                      type="button"
                      onClick={() => switchMode('magic')}
                      className="inline-flex items-center gap-1.5 font-medium text-[#704B35] hover:text-[#30251F] transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Use Email Magic Link instead</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="font-medium text-[#704B35] hover:text-[#30251F] transition-colors cursor-pointer"
                    >
                      ← Back to Password Sign In
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

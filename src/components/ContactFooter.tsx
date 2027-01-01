import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

function buildWhatsAppUrl(text: string): string {
  return `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

function buildMailtoUrl(subject: string, body: string): string {
  return `mailto:${RESTAURANT_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function ContactFooter() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedNote, setSubmittedNote] = useState<{
    name: string;
    email: string;
    message: string;
  } | null>(null);

  const [claimName, setClaimName] = useState('');
  const [claimEmail, setClaimEmail] = useState('');
  const [claimUrl, setClaimUrl] = useState('');
  const [claimDetails, setClaimDetails] = useState('');
  const [claimConfirmed, setClaimConfirmed] = useState(false);
  const [claimError, setClaimError] = useState('');
  const [submittedClaim, setSubmittedClaim] = useState<{
    name: string;
    email: string;
    url: string;
    details: string;
  } | null>(null);

  const scrollToCopyrightSection = () => {
    const el = document.getElementById('copyright-claim');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleInquiry = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (trimmedMsg.length < 8) {
      setError('Please include a brief message for our hospitality team.');
      return;
    }

    setSubmittedNote({ name: trimmedName, email: trimmedEmail, message: trimmedMsg });
    setName('');
    setEmail('');
    setMessage('');
  };

  const handleCopyrightSubmit = (e: FormEvent) => {
    e.preventDefault();
    setClaimError('');
    const trimmedName = claimName.trim();
    const trimmedEmail = claimEmail.trim();
    const trimmedUrl = claimUrl.trim();
    const trimmedDetails = claimDetails.trim();

    if (trimmedName.length < 2) {
      setClaimError('Please enter your full name or organization.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setClaimError('Please enter a valid email address.');
      return;
    }
    if (trimmedUrl.length < 4) {
      setClaimError('Please specify the page URL or content being reported.');
      return;
    }
    if (trimmedDetails.length < 15) {
      setClaimError('Please describe the copyrighted work and your claim (at least 15 characters).');
      return;
    }
    if (!claimConfirmed) {
      setClaimError('Please confirm your good-faith declaration before submitting.');
      return;
    }

    setSubmittedClaim({
      name: trimmedName,
      email: trimmedEmail,
      url: trimmedUrl,
      details: trimmedDetails,
    });
  };

  const resetClaimForm = () => {
    setSubmittedClaim(null);
    setClaimName('');
    setClaimEmail('');
    setClaimUrl('');
    setClaimDetails('');
    setClaimConfirmed(false);
    setClaimError('');
  };

  const ownerWhatsAppDirect = buildWhatsAppUrl(
    'Hello INTERVAL, I would like to get in touch regarding your restaurant.'
  );
  const ownerEmailDirect = buildMailtoUrl(
    'Inquiry for INTERVAL Restaurant',
    'Hello INTERVAL team,\n\n'
  );

  const noteText = submittedNote
    ? `Hello INTERVAL,\n\nName: ${submittedNote.name}\nEmail: ${submittedNote.email}\n\nMessage:\n${submittedNote.message}`
    : '';

  const claimText = submittedClaim
    ? `COPYRIGHT CLAIM REPORT — INTERVAL\n\nClaimant: ${submittedClaim.name}\nEmail: ${submittedClaim.email}\nContent / URL: ${submittedClaim.url}\n\nDetails:\n${submittedClaim.details}\n\nDeclaration: I confirm in good faith that the information in this report is accurate and that I am the copyright owner or authorized to act on their behalf.`
    : '';

  return (
    <>
      <section id="contact" className="bg-[#F5EFE5] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Address & Owner Details */}
            <div className="lg:col-span-6">
              <p className="text-xs tracking-[0.14em] uppercase text-[#704B35] font-medium mb-3">
                Visit &amp; Contact Owner
              </p>
              <h2 className="font-serif text-[clamp(2.1rem,3.5vw,3rem)] leading-[1.12] text-[#30251F] font-medium mb-5">
                Find INTERVAL in Jubilee Hills
              </h2>
              <p className="text-[15px] leading-[1.75] text-[#30251F]/78 mb-10 max-w-[48ch]">
                Valet parking is available at the main entrance along Road No. 36. Reach the owner
                directly on WhatsApp or email for private dining, catering, feedback, or official
                inquiries.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[#E5D5C0]">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#704B35] text-xs uppercase tracking-[0.1em] font-medium">
                    <MapPin className="w-4 h-4 stroke-[1.6]" />
                    <span>Address</span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#30251F]">
                    {RESTAURANT_INFO.addressLine1}
                    <br />
                    {RESTAURANT_INFO.addressLine2}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#704B35] text-xs uppercase tracking-[0.1em] font-medium">
                    <Clock className="w-4 h-4 stroke-[1.6]" />
                    <span>Opening Hours</span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#30251F] tabular-nums">
                    {RESTAURANT_INFO.hoursWeekday}
                    <br />
                    {RESTAURANT_INFO.hoursWeekend}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#704B35] text-xs uppercase tracking-[0.1em] font-medium">
                    <Phone className="w-4 h-4 stroke-[1.6]" />
                    <span>Phone &amp; WhatsApp</span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#30251F] tabular-nums">
                    <a
                      href={`tel:${RESTAURANT_INFO.mobile.replace(/\s+/g, '')}`}
                      className="hover:text-[#704B35] transition-colors font-medium"
                    >
                      {RESTAURANT_INFO.mobile}
                    </a>
                    <br />
                    <a
                      href={ownerWhatsAppDirect}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13px] text-[#2E6F40] hover:underline mt-0.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#704B35] text-xs uppercase tracking-[0.1em] font-medium">
                    <Mail className="w-4 h-4 stroke-[1.6]" />
                    <span>Owner Email</span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#30251F] break-all">
                    <a
                      href={ownerEmailDirect}
                      className="hover:text-[#704B35] transition-colors font-medium"
                    >
                      {RESTAURANT_INFO.email}
                    </a>
                  </p>
                </div>
              </div>

              {/* Direct Owner Contact Actions */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={ownerWhatsAppDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-[13.5px] font-medium text-white bg-[#2E6F40] hover:bg-[#255933] transition-colors rounded-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Owner</span>
                </a>
                <a
                  href={ownerEmailDirect}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-[13.5px] font-medium text-[#30251F] border border-[#704B35]/35 hover:border-[#704B35] hover:bg-[#E5D5C0]/45 transition-colors rounded-md"
                >
                  <Mail className="w-4 h-4 text-[#704B35]" />
                  <span>Email Owner</span>
                </a>
                <a
                  href="#copyright-claim"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToCopyrightSection();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-[13px] font-medium text-[#704B35] hover:text-[#30251F] underline underline-offset-4 transition-colors"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Copyright Claim Report</span>
                </a>
              </div>
            </div>

            {/* Direct Message Form */}
            <div className="lg:col-span-6">
              <div className="bg-[#E5D5C0]/45 rounded-2xl p-7 sm:p-9 border border-[#E5D5C0]">
                <h3 className="font-serif text-2xl text-[#30251F] font-medium mb-2">
                  Send a Note to the Owner
                </h3>
                <p className="text-[13.5px] text-[#30251F]/72 mb-6">
                  Write your message here and send it straight to the owner via WhatsApp or email.
                </p>

                {submittedNote ? (
                  <div className="py-6 text-center">
                    <CheckCircle2 className="w-9 h-9 text-[#704B35] mx-auto mb-3 stroke-[1.5]" />
                    <p className="font-serif text-xl text-[#30251F] mb-1">Ready to Send</p>
                    <p className="text-sm text-[#30251F]/75 mb-6 max-w-sm mx-auto">
                      Choose WhatsApp or Email below to deliver your message directly to the owner
                      at <span className="font-medium text-[#30251F]">{RESTAURANT_INFO.mobile}</span>{' '}
                      or <span className="font-medium text-[#30251F]">{RESTAURANT_INFO.email}</span>.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
                      <a
                        href={buildWhatsAppUrl(noteText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2E6F40] hover:bg-[#255933] rounded-md transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Send via WhatsApp</span>
                      </a>
                      <a
                        href={buildMailtoUrl(`Message from ${submittedNote.name} — INTERVAL`, noteText)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#30251F] hover:bg-[#704B35] rounded-md transition-colors"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Send via Email</span>
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSubmittedNote(null)}
                      className="px-4 py-2 text-[13px] font-medium text-[#704B35] hover:text-[#30251F] underline underline-offset-4 transition-colors cursor-pointer"
                    >
                      Write Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleInquiry} className="space-y-4" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="ct-name"
                          className="block text-[12.5px] font-medium text-[#30251F] mb-1.5"
                        >
                          Your Name
                        </label>
                        <input
                          id="ct-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="ct-email"
                          className="block text-[12.5px] font-medium text-[#30251F] mb-1.5"
                        >
                          Email Address
                        </label>
                        <input
                          id="ct-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="ct-message"
                        className="block text-[12.5px] font-medium text-[#30251F] mb-1.5"
                      >
                        Message
                      </label>
                      <textarea
                        id="ct-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us how we can make your visit special..."
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20 resize-none"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-[12.5px] text-[#7A271A]">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="px-6 py-3 text-sm font-medium text-white bg-[#30251F] hover:bg-[#704B35] transition-colors rounded-md cursor-pointer"
                    >
                      Prepare Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Scrollable Copyright Claim Report Section */}
      <section
        id="copyright-claim"
        aria-labelledby="copyright-section-title"
        className="scroll-mt-20 bg-[#E5D5C0]/45 border-t border-[#E5D5C0] py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs tracking-[0.14em] uppercase text-[#704B35] font-medium mb-3">
                Legal &amp; Rights
              </p>
              <h2
                id="copyright-section-title"
                className="font-serif text-[clamp(1.85rem,3vw,2.5rem)] leading-[1.15] text-[#30251F] font-medium mb-4"
              >
                Copyright Claim Report
              </h2>
              <p className="text-[14.5px] leading-[1.75] text-[#30251F]/78 mb-6 max-w-[44ch]">
                If you believe any image, text, or material on this website infringes your
                copyright, submit the notice form to send a structured report directly to the
                owner.
              </p>
              <div className="space-y-2.5 text-[13.5px] text-[#30251F]/80 pt-5 border-t border-[#30251F]/12">
                <p>
                  <span className="text-[#704B35] font-medium">Owner Email:</span>{' '}
                  <a
                    href={ownerEmailDirect}
                    className="hover:text-[#704B35] underline underline-offset-2 break-all"
                  >
                    {RESTAURANT_INFO.email}
                  </a>
                </p>
                <p>
                  <span className="text-[#704B35] font-medium">WhatsApp / Phone:</span>{' '}
                  <a
                    href={ownerWhatsAppDirect}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#2E6F40] hover:underline tabular-nums"
                  >
                    {RESTAURANT_INFO.mobile}
                  </a>
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E5D5C0] shadow-[0_14px_40px_-28px_rgba(48,37,31,0.22)]">
                {submittedClaim ? (
                  <div className="py-6 text-center">
                    <CheckCircle2 className="w-10 h-10 text-[#704B35] mx-auto mb-3 stroke-[1.5]" />
                    <h3 className="font-serif text-2xl font-medium text-[#30251F] mb-2">
                      Report Prepared for Owner
                    </h3>
                    <p className="text-[13.5px] text-[#30251F]/78 max-w-sm mx-auto mb-6">
                      Please send your prepared copyright claim report directly to{' '}
                      <span className="font-medium text-[#30251F]">{RESTAURANT_INFO.email}</span> or
                      via WhatsApp at{' '}
                      <span className="font-medium text-[#30251F] tabular-nums">
                        {RESTAURANT_INFO.mobile}
                      </span>
                      .
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
                      <a
                        href={buildMailtoUrl(
                          `Copyright Claim Report — INTERVAL (${submittedClaim.name})`,
                          claimText
                        )}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#30251F] hover:bg-[#704B35] rounded-md transition-colors"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Send via Email</span>
                      </a>
                      <a
                        href={buildWhatsAppUrl(claimText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2E6F40] hover:bg-[#255933] rounded-md transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Send via WhatsApp</span>
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={resetClaimForm}
                      className="px-4 py-2 text-[13px] font-medium text-[#704B35] hover:text-[#30251F] underline underline-offset-4 transition-colors cursor-pointer"
                    >
                      File Another Report
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCopyrightSubmit} className="space-y-4" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="cp-name"
                          className="block text-[12.5px] font-medium text-[#30251F] mb-1"
                        >
                          Full Name / Rights Holder *
                        </label>
                        <input
                          id="cp-name"
                          type="text"
                          required
                          value={claimName}
                          onChange={(e) => setClaimName(e.target.value)}
                          placeholder="Your name"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="cp-email"
                          className="block text-[12.5px] font-medium text-[#30251F] mb-1"
                        >
                          Your Email *
                        </label>
                        <input
                          id="cp-email"
                          type="email"
                          required
                          value={claimEmail}
                          onChange={(e) => setClaimEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="cp-url"
                        className="block text-[12.5px] font-medium text-[#30251F] mb-1"
                      >
                        Content Location / Page URL *
                      </label>
                      <input
                        id="cp-url"
                        type="text"
                        required
                        value={claimUrl}
                        onChange={(e) => setClaimUrl(e.target.value)}
                        placeholder="e.g. Gallery photo or menu item name / URL"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cp-details"
                        className="block text-[12.5px] font-medium text-[#30251F] mb-1"
                      >
                        Description of Copyrighted Work &amp; Claim *
                      </label>
                      <textarea
                        id="cp-details"
                        rows={4}
                        required
                        value={claimDetails}
                        onChange={(e) => setClaimDetails(e.target.value)}
                        placeholder="Identify the original work, proof of ownership, and requested action..."
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE5]/60 border border-[#E5D5C0] rounded-md text-[#30251F] focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20 resize-none"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-[12.5px] text-[#30251F]/80 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={claimConfirmed}
                        onChange={(e) => setClaimConfirmed(e.target.checked)}
                        className="mt-0.5 accent-[#704B35]"
                      />
                      <span>
                        I confirm in good faith that this claim is accurate and that I am the
                        copyright owner or authorized to act on their behalf.
                      </span>
                    </label>

                    {claimError && (
                      <p
                        role="alert"
                        className="text-[12.5px] text-[#7A271A] bg-[#FEF3F2] border border-[#FECDCA] rounded-md px-3 py-2"
                      >
                        {claimError}
                      </p>
                    )}

                    <div className="pt-1 flex justify-end">
                      <button
                        type="submit"
                        className="px-6 py-2.5 text-sm font-medium text-white bg-[#704B35] hover:bg-[#5B3C29] transition-colors rounded-md cursor-pointer"
                      >
                        Prepare Report
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#30251F] text-[#F5EFE5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-10 border-b border-[#F5EFE5]/15">
            <div className="flex flex-col items-start">
              <div className="bg-[#FCF8F1] rounded-2xl px-5 py-3 border border-[#C69C6D]/65 shadow-md">
                <img
                  src={RESTAURANT_INFO.logo}
                  alt="INTERVAL Restaurant — Dine, Relish, Repeat"
                  className="h-28 sm:h-32 w-auto max-w-full object-contain"
                />
              </div>
              <p className="font-serif italic text-[14px] text-[#E5D5C0]/85 mt-3">
                {RESTAURANT_INFO.tagline}
              </p>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-7 gap-y-3 text-[13px] text-[#E5D5C0]/85"
            >
              <a href="#home" className="hover:text-white transition-colors">
                Home
              </a>
              <a href="#about" className="hover:text-white transition-colors">
                About
              </a>
              <a href="#menu" className="hover:text-white transition-colors">
                Menu
              </a>
              <a href="#qr-menu" className="hover:text-white transition-colors">
                QR Menu
              </a>
              <a href="#gallery" className="hover:text-white transition-colors">
                Gallery
              </a>
              <a href="#reservations" className="hover:text-white transition-colors">
                Reservations
              </a>
              <a href="#contact" className="hover:text-white transition-colors">
                Contact
              </a>
            </nav>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12.5px] text-[#E5D5C0]/70">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <p>© {new Date().getFullYear()} INTERVAL Restaurant, Hyderabad. All rights reserved.</p>
              <span aria-hidden="true" className="hidden sm:inline text-[#E5D5C0]/35">
                ·
              </span>
              <a
                href="#copyright-claim"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToCopyrightSection();
                }}
                className="text-[#E5D5C0]/85 hover:text-white underline underline-offset-4 transition-colors"
              >
                Report a Copyright Claim
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 tabular-nums">
              <a
                href={ownerWhatsAppDirect}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                WhatsApp: {RESTAURANT_INFO.mobile}
              </a>
              <span aria-hidden="true" className="hidden sm:inline text-[#E5D5C0]/35">
                ·
              </span>
              <a href={ownerEmailDirect} className="hover:text-white transition-colors break-all">
                {RESTAURANT_INFO.email}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

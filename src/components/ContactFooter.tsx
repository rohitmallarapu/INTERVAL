import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

export function ContactFooter() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleInquiry = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 8) {
      setError('Please include a brief message for our hospitality team.');
      return;
    }
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      <section id="contact" className="bg-[#F5EFE5] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Address & Details */}
            <div className="lg:col-span-6">
              <p className="text-xs tracking-[0.14em] uppercase text-[#704B35] font-medium mb-3">
                Visit Us
              </p>
              <h2 className="font-serif text-[clamp(2.1rem,3.5vw,3rem)] leading-[1.12] text-[#30251F] font-medium mb-5">
                Find INTERVAL in Jubilee Hills
              </h2>
              <p className="text-[15px] leading-[1.75] text-[#30251F]/78 mb-10 max-w-[48ch]">
                Valet parking is available at the main entrance along Road No. 36. Reach out for
                private dining menus, catering inquiries, or dietary questions.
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
                    <span>Telephone</span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#30251F] tabular-nums">
                    <a
                      href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, '')}`}
                      className="hover:text-[#704B35] transition-colors"
                    >
                      {RESTAURANT_INFO.phone}
                    </a>
                    <br />
                    <a
                      href={`tel:${RESTAURANT_INFO.mobile.replace(/\s+/g, '')}`}
                      className="hover:text-[#704B35] transition-colors"
                    >
                      {RESTAURANT_INFO.mobile}
                    </a>
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#704B35] text-xs uppercase tracking-[0.1em] font-medium">
                    <Mail className="w-4 h-4 stroke-[1.6]" />
                    <span>Email</span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#30251F] break-all">
                    <a
                      href={`mailto:${RESTAURANT_INFO.email}`}
                      className="hover:text-[#704B35] transition-colors"
                    >
                      {RESTAURANT_INFO.email}
                    </a>
                  </p>
                </div>
              </div>
            </div>

            {/* Direct Message Form */}
            <div className="lg:col-span-6">
              <div className="bg-[#E5D5C0]/45 rounded-2xl p-7 sm:p-9 border border-[#E5D5C0]">
                <h3 className="font-serif text-2xl text-[#30251F] font-medium mb-2">
                  Send a Note to Our Team
                </h3>
                <p className="text-[13.5px] text-[#30251F]/72 mb-6">
                  Questions about private dining, allergens, or weekend celebrations? We reply the
                  same day.
                </p>

                {sent ? (
                  <div className="py-8 text-center">
                    <CheckCircle2 className="w-9 h-9 text-[#704B35] mx-auto mb-3 stroke-[1.5]" />
                    <p className="font-serif text-xl text-[#30251F] mb-1">Message Received</p>
                    <p className="text-sm text-[#30251F]/75 mb-5">
                      Our hospitality desk will respond shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="px-5 py-2.5 text-sm font-medium text-[#704B35] border border-[#704B35]/35 rounded-md hover:bg-[#F5EFE5] transition-colors cursor-pointer"
                    >
                      Send Another Note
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
                      Send Message
                    </button>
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
            <div>
              <p className="font-serif text-2xl tracking-[0.2em] font-semibold text-[#F5EFE5]">
                {RESTAURANT_INFO.name}
              </p>
              <p className="font-serif italic text-[14px] text-[#E5D5C0]/85 mt-1">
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

          <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12.5px] text-[#E5D5C0]/65">
            <p>© {new Date().getFullYear()} INTERVAL Restaurant, Hyderabad. All rights reserved.</p>
            <p>Road No. 36, Jubilee Hills · Hyderabad, Telangana</p>
          </div>
        </div>
      </footer>
    </>
  );
}

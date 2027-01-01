import { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, ExternalLink, Printer, QrCode } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

const TABLE_OPTIONS = [
  'Table 01',
  'Table 04',
  'Table 08',
  'Table 12',
  'Alcove 02',
  'Courtyard 05',
];

export function QrMenuSection({
  onPreviewMenuCard,
}: {
  onPreviewMenuCard?: (tableLabel: string) => void;
}) {
  const [selectedTable, setSelectedTable] = useState('Table 12');
  const [copied, setCopied] = useState(false);

  const menuUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://intervalhyderabad.in';
    const param = encodeURIComponent(selectedTable.toLowerCase().replace(/\s+/g, '-'));
    return `${base}?view=menu&table=${param}`;
  }, [selectedTable]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section id="qr-menu" className="bg-[#E5D5C0]/55 border-y border-[#E5D5C0] py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left copy and interactive controls */}
          <div className="lg:col-span-6">
            <p className="text-xs tracking-[0.14em] uppercase text-[#704B35] font-medium mb-3">
              Tableside Digital Experience
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.15] text-[#30251F] font-medium mb-5">
              Scan &amp; Explore Our QR Menu
            </h2>
            <p className="text-[15px] leading-[1.8] text-[#30251F]/80 mb-8 max-w-[52ch]">
              Designed for effortless dining at your table. Point any smartphone camera at the
              card to browse our live dishes, filter vegetarian or spice preferences, and compose
              a table list before your server arrives.
            </p>

            {/* Table selector */}
            <div className="mb-8">
              <p className="text-[12.5px] font-medium text-[#704B35] mb-3">
                Preview Table Card For
              </p>
              <div className="flex flex-wrap gap-2">
                {TABLE_OPTIONS.map((table) => {
                  const active = selectedTable === table;
                  return (
                    <button
                      key={table}
                      type="button"
                      onClick={() => setSelectedTable(table)}
                      className={`px-3.5 py-2 text-[12.5px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] ${
                        active
                          ? 'bg-[#704B35] text-white'
                          : 'bg-[#F5EFE5] text-[#30251F]/80 hover:text-[#30251F] border border-[#30251F]/10'
                      }`}
                    >
                      {table}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {onPreviewMenuCard && (
                <button
                  type="button"
                  onClick={() => onPreviewMenuCard(selectedTable)}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#704B35] hover:bg-[#5B3C29] transition-colors rounded-md cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55]"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Preview Menu Book</span>
                </button>
              )}
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#30251F] hover:bg-[#704B35] transition-colors rounded-md cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55]"
              >
                <Printer className="w-4 h-4" />
                <span>Print Table Tent</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#30251F] bg-[#F5EFE5] border border-[#704B35]/30 hover:border-[#704B35] transition-colors rounded-md cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55]"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#704B35]" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Menu Link</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-[12.5px] text-[#30251F]/65 mt-5 flex items-center gap-2">
              <QrCode className="w-3.5 h-3.5 text-[#704B35] shrink-0" />
              <span className="truncate">Direct link: {menuUrl}</span>
            </p>
          </div>

          {/* Right printable Table Tent card */}
          <div className="lg:col-span-6 flex justify-center">
            <div
              id="qr-print-card"
              className="w-full max-w-[430px] bg-[#F5EFE5] rounded-2xl p-8 sm:p-10 text-center shadow-[0_24px_60px_-24px_rgba(48,37,31,0.28)] border border-[#D9C4AA]"
            >
              <img
                src={RESTAURANT_INFO.logo}
                alt="INTERVAL Restaurant — Dine, Relish, Repeat"
                className="h-36 sm:h-40 w-auto max-w-full mx-auto object-contain mb-2"
              />
              <p className="font-serif italic text-[14px] text-[#704B35] mb-5">
                {RESTAURANT_INFO.tagline}
              </p>

              <div className="inline-flex p-4 bg-white rounded-xl border border-[#E5D5C0] mb-6">
                <QRCodeSVG
                  value={menuUrl}
                  size={188}
                  level="M"
                  fgColor="#30251F"
                  bgColor="#FFFFFF"
                  includeMargin={false}
                />
              </div>

              <p className="font-serif text-xl text-[#30251F] font-medium mb-1">
                Scan for Digital Menu
              </p>
              <p className="text-[13px] text-[#704B35] mb-5">
                {selectedTable} <span aria-hidden="true">·</span> Jubilee Hills, Hyderabad
              </p>
              <div className="pt-4 border-t border-[#E5D5C0] text-[12px] text-[#30251F]/65 leading-relaxed">
                Point your phone camera above to view live dishes, dietary notes, and chef
                recommendations.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

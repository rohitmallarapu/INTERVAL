import { IMAGES, TESTIMONIALS } from '../data/restaurantData';
import { ResilientImage } from './ResilientImage';

export function AboutSection() {
  return (
    <section id="about" className="bg-[#E5D5C0]/45 border-y border-[#E5D5C0]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
        {/* Main story split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-2xl overflow-hidden bg-[#E5D5C0] shadow-[0_20px_50px_-24px_rgba(48,37,31,0.22)] aspect-[4/3] lg:aspect-auto">
              <ResilientImage
                src={IMAGES.interior}
                alt="Warm sunlit interior of INTERVAL restaurant in Jubilee Hills featuring ivory arches, teak tables, and ceramic tableware"
                fallbackLabel="INTERVAL Dining Salon"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs tracking-[0.14em] uppercase text-[#704B35] font-medium mb-4">
              Our Story · Hyderabad
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.15] text-[#30251F] font-medium mb-6">
              More Than Food. It&apos;s an Experience.
            </h2>
            <p className="text-[15.5px] leading-[1.8] text-[#30251F]/85 mb-5 max-w-[58ch]">
              At INTERVAL, we believe every meal deserves a moment worth remembering. Bringing
              together authentic flavours, diverse cuisines, and warm Hyderabadi hospitality, our
              kitchen honours slow traditions while welcoming the rhythm of contemporary dining.
            </p>
            <p className="text-[15px] leading-[1.8] text-[#30251F]/75 mb-8 max-w-[58ch]">
              Named after the cherished pause between busy hours, INTERVAL is designed to slow the
              evening down. From copper handis sealed with dough over saffron rice to hand-rolled
              pasta and wood-fired plates, every dish is composed to be shared around unhurried
              conversation beneath lime-washed ivory arches.
            </p>

            {/* Key culinary facts — unboxed editorial row */}
            <div className="grid grid-cols-3 gap-6 pt-7 border-t border-[#30251F]/12">
              <div>
                <p className="font-serif text-3xl text-[#704B35] tabular-nums leading-none mb-2">
                  24h
                </p>
                <p className="text-[12.5px] text-[#30251F]/75 leading-snug">
                  Overnight lentil &amp; marinade preparation
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl text-[#704B35] tabular-nums leading-none mb-2">
                  4
                </p>
                <p className="text-[12.5px] text-[#30251F]/75 leading-snug">
                  Dedicated regional &amp; global kitchen stations
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl text-[#704B35] tabular-nums leading-none mb-2">
                  84
                </p>
                <p className="text-[12.5px] text-[#30251F]/75 leading-snug">
                  Seats across salon, alcoves &amp; courtyard
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Adjacent guest reflections */}
        <div className="mt-20 pt-14 border-t border-[#30251F]/12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs tracking-[0.14em] uppercase text-[#704B35] font-medium mb-2">
                Around Our Tables
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#30251F] font-medium">
                Voices from Hyderabad
              </h3>
            </div>
            <p className="text-[13px] text-[#30251F]/70">
              Reflections from recent lunches, celebrations, and weekend gatherings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.id}
                className="flex flex-col justify-between bg-[#F5EFE5] rounded-xl p-7 shadow-[0_10px_30px_-20px_rgba(48,37,31,0.18)]"
              >
                <blockquote className="text-[14.5px] leading-[1.75] text-[#30251F]/85 mb-6">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="pt-4 border-t border-[#E5D5C0]">
                  <p className="font-serif text-[17px] text-[#30251F] font-medium">
                    {item.name}
                  </p>
                  <p className="text-[12.5px] text-[#704B35] mt-0.5">
                    {item.role} <span aria-hidden="true">·</span> {item.occasion}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

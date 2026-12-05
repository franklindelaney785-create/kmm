import { ArrowRight, ArrowUpRight, Award, MapPin, PhoneCall, Users } from 'lucide-react';
import { BUSINESS_INFO, HERO_MEDIA } from '../data/studioCatalog';

interface HeroSectionProps {
  onExploreClick: () => void;
  onBookClick: () => void;
}

export function HeroSection({ onExploreClick, onBookClick }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative min-h-[90vh] flex flex-col justify-end bg-[#0E0C0D] text-[#FAF7F3] pt-36 sm:pt-44 pb-10 sm:pb-14 overflow-hidden"
    >
      {/* Full-Bleed Atmospheric Mobile Spa Party Background */}
      <div className="absolute inset-0">
        <img
          src={HERO_MEDIA.backgroundImageUrl}
          alt="Evening Bay Area mobile spa party hosted around a silk-draped candlelit table"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center scale-[1.01]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0E0C0D]/92 via-[#0E0C0D]/62 to-[#0E0C0D]/22"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0E0C0D] via-[#0E0C0D]/25 to-[#0E0C0D]/45"
        />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto max-w-[1380px] w-full px-6 sm:px-10 space-y-14 sm:space-y-20">
        <div className="max-w-2xl space-y-7">
          <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.5rem] leading-[1.01] font-medium text-white">
            Clinical Glow.{' '}
            <span className="text-[#DFC7A7]">Private Parties.</span>
          </h1>

          <p className="text-base sm:text-xl leading-relaxed text-[#E7DFDC] max-w-xl">
            Bay Area mobile spa gatherings bringing hands-on facial mask rituals, artisanal body
            scrubs, and 20+ years of clinical skincare directly to your home.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onBookClick}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#FAF7F3] text-[#0E0C0D] px-7 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-[#A63A63] hover:text-white transition-all duration-200 shadow-lg"
            >
              <span>Reserve a Spa Party</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={onExploreClick}
              className="group inline-flex items-center gap-2 rounded-full bg-white/[0.11] backdrop-blur-md text-white px-6 py-3.5 text-sm font-medium whitespace-nowrap shrink-0 hover:bg-white/[0.18] transition-colors duration-200"
            >
              <span>Explore Rituals</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Unboxed Large-Icon Architectural Spec Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-white/[0.14]">
          <div className="flex items-center gap-4">
            <Award className="w-7 h-7 text-[#D87898] shrink-0" strokeWidth={1.5} />
            <div>
              <span className="block text-xs text-[#C6BEC2]">Clinical Esthetician</span>
              <span className="font-display text-lg text-white tabular-nums">
                {BUSINESS_INFO.founderExperienceYears}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <MapPin className="w-7 h-7 text-[#D87898] shrink-0" strokeWidth={1.5} />
            <div>
              <span className="block text-xs text-[#C6BEC2]">Mobile Territory</span>
              <span className="font-display text-lg text-white">
                San Francisco Bay Area
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Users className="w-7 h-7 text-[#D87898] shrink-0" strokeWidth={1.5} />
            <div>
              <span className="block text-xs text-[#C6BEC2]">Group Capacity</span>
              <span className="font-display text-lg text-white tabular-nums">
                4 to 16 Guests
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <PhoneCall className="w-7 h-7 text-[#D87898] shrink-0" strokeWidth={1.5} />
            <div>
              <span className="block text-xs text-[#C6BEC2]">Direct Concierge</span>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="font-display text-lg text-white hover:text-[#DFC7A7] transition-colors tabular-nums"
              >
                {BUSINESS_INFO.phone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

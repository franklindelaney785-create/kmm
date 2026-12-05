import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Clock, Users } from 'lucide-react';
import { SECTION_BACKDROPS } from '../data/studioCatalog';
import { filterExperiences, type SpaExperience } from '../lib/bookingEngine';
import { MediaFrame } from './MediaFrame';

interface ServicesDiscoveryProps {
  experiences: SpaExperience[];
  onSelectExperience: (experienceId: string) => void;
}

const OCCASIONS = ['All', 'Birthday', 'Bridal', 'Girls Night', 'Baby Shower', 'Corporate Wellness'];
const GUEST_BANDS = ['All', '4-6', '7-10', '11+'];

export function ServicesDiscovery({
  experiences,
  onSelectExperience,
}: ServicesDiscoveryProps) {
  const [occasion, setOccasion] = useState('All');
  const [guestCount, setGuestCount] = useState('All');

  const filtered = useMemo(
    () => filterExperiences(experiences, { occasion, experienceType: 'All', guestCount }),
    [experiences, occasion, guestCount]
  );

  return (
    <section
      id="services"
      className="relative scroll-mt-24 bg-[#0E0C0D] text-[#FAF7F3] py-20 sm:py-28 overflow-hidden"
    >
      {/* Visible Rich Dark Editorial Backdrop Photo */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src={SECTION_BACKDROPS.servicesOverlay}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-[0.22] saturate-[0.7] brightness-[0.82]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0E0C0D]/94 via-[#0E0C0D]/68 to-[#0E0C0D]/95"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10">
        {/* Header & Segmented Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-display text-4xl sm:text-5xl leading-[1.05] font-medium text-white">
              Signature Mobile{' '}
              <span className="text-[#DFC7A7]">Rituals.</span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#C4BCBF]">
              Interactive facial bars, apothecary scrubs, and calming manicure lounges brought straight
              to your table.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {OCCASIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setOccasion(item)}
                  className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
                    occasion === item
                      ? 'bg-[#FAF7F3] text-[#0E0C0D] shadow-sm'
                      : 'bg-white/[0.08] text-[#FAF7F3]/85 hover:bg-white/[0.15]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {GUEST_BANDS.map((band) => (
                <button
                  key={band}
                  type="button"
                  onClick={() => setGuestCount(band)}
                  className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
                    guestCount === band
                      ? 'bg-[#A63A63] text-white shadow-sm'
                      : 'bg-white/[0.07] text-[#C4BCBF] hover:text-white'
                  }`}
                >
                  {band === 'All' ? 'Any Size' : `${band} Guests`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Experiences List — Framer Dark Showcase Cards */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-[#161315]/90 backdrop-blur-md p-10 text-center space-y-4">
            <p className="font-display text-2xl text-white">
              Custom group sizes are always available.
            </p>
            <button
              type="button"
              onClick={() => {
                setOccasion('All');
                setGuestCount('All');
              }}
              className="rounded-full bg-[#FAF7F3] text-[#0E0C0D] px-6 py-2.5 text-sm font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {filtered.map((exp, index) => {
              const mediaFirst = index % 2 === 0;
              return (
                <article
                  key={exp.id}
                  data-testid="service-experience-card"
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-3xl bg-[#161315]/88 backdrop-blur-md p-5 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.4)] hover:bg-[#1C181B]/92 transition-colors duration-200"
                >
                  <div className={`lg:col-span-6 ${mediaFirst ? 'lg:order-1' : 'lg:order-2'}`}>
                    <div className="relative rounded-2xl overflow-hidden bg-[#0E0C0D]">
                      <MediaFrame
                        src={exp.imageUrl}
                        videoUrl={exp.videoUrl}
                        posterUrl={exp.posterUrl}
                        alt={exp.title}
                        className="aspect-[16/10] w-full"
                      />
                    </div>
                  </div>

                  <div className={`lg:col-span-6 space-y-5 ${mediaFirst ? 'lg:order-2' : 'lg:order-1'}`}>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#C4BCBF]">
                      <span className="text-[#D87898] font-semibold">{exp.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#DFC7A7]" strokeWidth={1.6} />
                        {exp.durationLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Users className="w-4 h-4 text-[#DFC7A7]" strokeWidth={1.6} />
                        {exp.minGuests}–{exp.maxGuests} Guests
                      </span>
                    </div>

                    <h3 className="font-display text-3xl sm:text-4xl font-medium text-white">
                      {exp.title}
                    </h3>

                    <p className="text-sm sm:text-base leading-relaxed text-[#C4BCBF]">
                      {exp.description}
                    </p>

                    <ul className="space-y-2.5">
                      {exp.highlights.map((item) => (
                        <li key={item} className="flex items-center gap-3 text-sm text-[#FAF7F3]/92">
                          <Check className="w-5 h-5 text-[#D87898] shrink-0" strokeWidth={2} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="block text-xs text-[#B0A7AB]">Starting Estimate</span>
                        <span className="font-display text-3xl text-white tabular-nums">
                          ${exp.startingEstimate}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectExperience(exp.id)}
                        className="group inline-flex items-center gap-2 rounded-full bg-[#FAF7F3] text-[#0E0C0D] px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-[#A63A63] hover:text-white transition-colors duration-200"
                      >
                        <span>Reserve Ritual</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

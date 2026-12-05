import { ArrowUpRight, Check, Clock, Sparkles, Users } from 'lucide-react';
import { SECTION_BACKDROPS } from '../data/studioCatalog';
import type { SpaPackage } from '../lib/bookingEngine';

interface PackagesSectionProps {
  packages: SpaPackage[];
  selectedPackageId: string;
  onSelectPackage: (packageId: string) => void;
}

export function PackagesSection({
  packages,
  selectedPackageId,
  onSelectPackage,
}: PackagesSectionProps) {
  const featuredPkg = packages.find((p) => p.featured) || packages[1] || packages[0];
  const companionPkgs = packages.filter((p) => p.id !== featuredPkg?.id);

  return (
    <section
      id="packages"
      className="relative scroll-mt-24 bg-[#F5F1EC] text-[#151214] py-20 sm:py-28 overflow-hidden"
    >
      {/* Clearly Visible Warm Editorial Studio Photography Overlay */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src={SECTION_BACKDROPS.packagesOverlay}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-[0.17] saturate-[0.75]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#F5F1EC]/92 via-[#F5F1EC]/68 to-[#F5F1EC]/92"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10 space-y-10">
        {/* Top Split Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-display text-4xl sm:text-5xl leading-[1.05] font-medium text-[#151214]">
              Gathering{' '}
              <span className="text-[#A63A63]">Packages.</span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#625B5F]">
              Flexible private party tiers brought directly to your doorstep. Every tier includes
              full mobile tablescape setup, rolled warm towels, and a 20-year Clinical Esthetician.
            </p>
          </div>
          <span className="text-sm font-medium text-[#151214] whitespace-nowrap">
            35% Deposit Reserves Your Date
          </span>
        </div>

        {/* Marquee Flagship Suite (Featured Full-Width Atelier Layout) */}
        {featuredPkg && (
          <div className="relative rounded-3xl overflow-hidden bg-[#141113] text-[#FAF7F3] shadow-[0_32px_80px_rgba(17,15,16,0.22)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-8 p-8 sm:p-11 flex flex-col justify-between gap-8">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <Sparkles className="w-5 h-5 text-[#D87898]" strokeWidth={1.6} />
                    <span className="font-semibold text-[#D87898]">Most Popular Flagship Tier</span>
                    <span aria-hidden="true" className="text-white/30">·</span>
                    <span className="text-[#DFC7A7]">{featuredPkg.subtitle}</span>
                  </div>

                  <h3 className="font-display text-3xl sm:text-5xl font-medium text-white">
                    {featuredPkg.name}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-[#C4BCBF] max-w-2xl">
                    {featuredPkg.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-white/[0.08]">
                  {featuredPkg.inclusions.map((inc) => (
                    <div key={inc} className="flex items-start gap-3 text-sm text-[#FAF7F3]/92">
                      <Check className="w-5 h-5 text-[#D87898] shrink-0 mt-0.5" strokeWidth={2} />
                      <span>{inc}</span>
                    </div>
                  ))}
                  <div className="flex items-start gap-3 text-sm text-[#DFC7A7]">
                    <Clock className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.6} />
                    <span className="tabular-nums">
                      {featuredPkg.durationLabel} · {featuredPkg.minGuests}–{featuredPkg.maxGuests} guests
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Investment & Action Pedestal */}
              <div className="lg:col-span-4 bg-white/[0.04] p-8 sm:p-10 flex flex-col justify-between gap-8 border-t lg:border-t-0 lg:border-l border-white/[0.08]">
                <div className="space-y-3">
                  <span className="block text-xs text-[#C4BCBF]">Starting Suite Rate</span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-5xl sm:text-6xl font-medium text-white tabular-nums">
                      ${featuredPkg.basePrice}
                    </span>
                    <span className="text-sm text-[#C4BCBF] tabular-nums">
                      for {featuredPkg.includedGuests} guests
                    </span>
                  </div>
                  <div className="pt-3 space-y-1 text-xs text-[#DFC7A7] tabular-nums">
                    <p>
                      35% deposit today: ${Math.round(featuredPkg.basePrice * featuredPkg.depositRate)}
                    </p>
                    <p className="text-[#B0A7AB]">
                      Additional guests +${featuredPkg.additionalGuestRate}/guest
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPackage(featuredPkg.id)}
                  className="group w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FAF7F3] text-[#0E0C0D] py-4 px-6 text-sm font-semibold hover:bg-[#A63A63] hover:text-white transition-all duration-200"
                >
                  <span>
                    {selectedPackageId === featuredPkg.id
                      ? 'Selected Suite'
                      : `Select ${featuredPkg.name}`}
                  </span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Companion Suites (2 Asymmetric Glass Atelier Cards) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-stretch">
          {companionPkgs.map((pkg) => {
            const isSelected = pkg.id === selectedPackageId;
            return (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-3xl bg-white/88 backdrop-blur-md p-8 sm:p-10 shadow-[0_22px_54px_rgba(20,17,19,0.06)] hover:bg-white transition-all duration-200"
              >
                <div className="space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-[#A63A63]">
                        {pkg.subtitle}
                      </span>
                      <h3 className="font-display text-3xl sm:text-4xl font-medium text-[#151214]">
                        {pkg.name}
                      </h3>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="block font-display text-4xl font-medium text-[#151214] tabular-nums">
                        ${pkg.basePrice}
                      </span>
                      <span className="text-xs text-[#625B5F] tabular-nums">
                        for {pkg.includedGuests} guests
                      </span>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed text-[#625B5F]">
                    {pkg.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-6 py-4 border-y border-[#151214]/[0.08] text-xs font-medium text-[#151214] tabular-nums">
                    <span className="inline-flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#A63A63]" strokeWidth={1.6} />
                      {pkg.minGuests}–{pkg.maxGuests} guests (+${pkg.additionalGuestRate}/extra)
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Clock className="w-5 h-5 text-[#A63A63]" strokeWidth={1.6} />
                      {pkg.durationLabel}
                    </span>
                  </div>

                  <ul className="space-y-3">
                    {pkg.inclusions.map((inc) => (
                      <li key={inc} className="flex items-start gap-3 text-sm text-[#151214]/90">
                        <Check className="w-5 h-5 text-[#A63A63] shrink-0 mt-0.5" strokeWidth={2} />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8">
                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg.id)}
                    className={`group w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-sm font-semibold transition-all duration-200 ${
                      isSelected
                        ? 'bg-[#A63A63] text-white'
                        : 'bg-[#151214] text-[#FAF7F3] hover:bg-[#A63A63]'
                    }`}
                  >
                    <span>{isSelected ? 'Selected Tier' : `Select ${pkg.name}`}</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

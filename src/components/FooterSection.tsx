import { useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { BUSINESS_INFO } from '../data/studioCatalog';

interface FooterSectionProps {
  onBookClick: () => void;
  onOpenOwnerModal: () => void;
}

type PolicyType = 'privacy' | 'terms' | 'cancellation' | null;

const POLICY_COPY: Record<Exclude<PolicyType, null>, { title: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Contact and event details shared with MASK & MINGLE LLC are used solely to schedule and coordinate your mobile spa experience.',
      'Client information is never sold or shared with third parties.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'Packages and starting rates displayed are confirmed directly upon owner review based on Bay Area location and guest count.',
      'Activities are educational cosmetic skincare experiences and do not constitute medical dermatology.',
    ],
  },
  cancellation: {
    title: 'Cancellation Policy',
    body: [
      'Deposit and rescheduling windows are confirmed directly prior to live card processing. Call (925) 207-2046 as early as possible for date adjustments.',
    ],
  },
};

export function FooterSection({ onBookClick, onOpenOwnerModal }: FooterSectionProps) {
  const [policyModal, setPolicyModal] = useState<PolicyType>(null);

  return (
    <>
      <footer className="bg-[#090708] text-[#FAF7F3] pt-20 pb-14">
        <div className="mx-auto max-w-[1380px] px-6 sm:px-10 space-y-16">
          {/* Top Closing Showcase with Seamless Borderless Large Logo */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-14 border-b border-white/[0.08]">
            <div className="lg:col-span-5">
              <img
                src={BUSINESS_INFO.logoUrl}
                alt="MASK & MINGLE LLC"
                className="h-32 sm:h-40 w-auto object-contain rounded-2xl"
              />
            </div>

            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-display text-4xl sm:text-5xl leading-[1.06] font-medium text-white">
                Make Room for a{' '}
                <span className="text-[#DFC7A7]">Little More You.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#A59DA1] max-w-xl">
                Bring 20+ years of clinical skincare care directly to your celebration across the
                San Francisco Bay Area.
              </p>
              <button
                type="button"
                onClick={onBookClick}
                className="group inline-flex items-center gap-2 rounded-full bg-[#FAF7F3] text-[#0E0C0D] px-8 py-3.5 text-sm font-semibold hover:bg-[#A63A63] hover:text-white transition-colors"
              >
                <span>Reserve Your Experience</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>

          {/* Structured Footer Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-2">
              <span className="font-display text-xl text-white">MASK &amp; MINGLE LLC</span>
              <p className="text-xs font-medium text-[#D87898]">{BUSINESS_INFO.tagline}</p>
              <p className="text-sm text-[#A59DA1] max-w-sm pt-2">
                Mobile spa parties uniting clinical skincare education, botanical rituals, and
                connection.
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#DFC7A7]">
                Navigation
              </span>
              <ul className="space-y-2 text-sm text-[#A59DA1]">
                <li><a href="#experience" className="hover:text-white">Experience</a></li>
                <li><a href="#services" className="hover:text-white">Services</a></li>
                <li><a href="#packages" className="hover:text-white">Packages</a></li>
                <li><a href="#gallery" className="hover:text-white">Lookbook</a></li>
                <li><a href="#booking" className="hover:text-white">Reserve Online</a></li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#DFC7A7]">
                Concierge
              </span>
              <div className="space-y-1.5 text-sm text-[#A59DA1]">
                <p>
                  <a href={BUSINESS_INFO.phoneHref} className="hover:text-white tabular-nums">
                    {BUSINESS_INFO.phone}
                  </a>
                </p>
                <p>{BUSINESS_INFO.emailDisplay}</p>
                <p>{BUSINESS_INFO.serviceArea}</p>
              </div>
              <button
                type="button"
                onClick={onOpenOwnerModal}
                className="pt-2 text-xs text-[#D87898] underline underline-offset-4 hover:text-white transition-colors"
              >
                Owner Studio Manager
              </button>
            </div>
          </div>

          <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A59DA1]">
            <p>&copy; {new Date().getFullYear()} MASK &amp; MINGLE LLC. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-6">
              <button type="button" onClick={() => setPolicyModal('privacy')} className="hover:text-white">
                Privacy Policy
              </button>
              <button type="button" onClick={() => setPolicyModal('terms')} className="hover:text-white">
                Terms &amp; Conditions
              </button>
              <button type="button" onClick={() => setPolicyModal('cancellation')} className="hover:text-white">
                Cancellation Policy
              </button>
            </div>
          </div>
        </div>
      </footer>

      {policyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={POLICY_COPY[policyModal].title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#181517] text-[#F7F3EE] p-7 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="font-display text-2xl text-white">{POLICY_COPY[policyModal].title}</h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                aria-label="Close policy dialog"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center hover:bg-white/[0.16]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-[#C6BEC2]">
              {POLICY_COPY[policyModal].body.map((line) => (
                <p key={line.slice(0, 18)}>{line}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

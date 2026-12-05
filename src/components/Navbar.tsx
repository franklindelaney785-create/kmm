import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BUSINESS_INFO } from '../data/studioCatalog';

interface NavbarProps {
  onBookClick: () => void;
}

const NAV_LINKS = [
  { label: 'Experience', href: '#experience' },
  { label: 'Services', href: '#services' },
  { label: 'Packages', href: '#packages' },
  { label: 'Lookbook', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ onBookClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-[#0E0C0D]/88 backdrop-blur-2xl border-b border-white/[0.08] py-2.5'
          : 'bg-gradient-to-b from-[#0E0C0D]/88 via-[#0E0C0D]/55 to-transparent py-3.5'
      }`}
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-10 flex items-center justify-between gap-8">
        {/* Zone 1: Prominent Logo Integrated Cleanly (No Box Outline) */}
        <a
          href="#top"
          aria-label="MASK & MINGLE LLC home"
          className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#FAF7F3] rounded-lg"
        >
          <img
            src={BUSINESS_INFO.logoUrl}
            alt="MASK & MINGLE LLC"
            className="h-12 sm:h-14 w-auto object-contain rounded-lg"
          />
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-9" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#FAF7F3]/82 hover:text-white py-1 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Crisp Framer Action Button + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="group hidden sm:inline-flex items-center gap-2 rounded-full bg-[#FAF7F3] text-[#0E0C0D] px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-[#A63A63] hover:text-white transition-colors duration-200"
          >
            <span>Book a Party</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/[0.08] text-[#F7F3EE] hover:bg-white/[0.16] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden mx-4 mt-3 rounded-2xl mm-glass-obsidian p-6 text-[#F7F3EE]">
          <nav className="flex flex-col divide-y divide-white/[0.08]" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-base font-medium text-[#F7F3EE]/90 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookClick();
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F7F3EE] text-[#110F10] py-3.5 px-6 text-sm font-semibold"
            >
              <span>Book Your Spa Party</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

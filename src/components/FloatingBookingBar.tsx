import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface FloatingBookingBarProps {
  onBookClick: () => void;
}

export function FloatingBookingBar({ onBookClick }: FloatingBookingBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      const bookingEl = document.getElementById('booking');
      const packagesEl = document.getElementById('packages');
      const footerEl = document.querySelector('footer');
      const scrollY = window.scrollY;
      let insideBooking = false;
      let insidePackages = false;
      let nearFooter = false;
      if (bookingEl) {
        const rect = bookingEl.getBoundingClientRect();
        insideBooking = rect.top < window.innerHeight * 0.75 && rect.bottom > 100;
      }
      if (packagesEl) {
        const pkgRect = packagesEl.getBoundingClientRect();
        insidePackages = pkgRect.top < window.innerHeight * 0.65 && pkgRect.bottom > 120;
      }
      if (footerEl) {
        const footerRect = footerEl.getBoundingClientRect();
        nearFooter = footerRect.top < window.innerHeight - 20;
      }
      setVisible(scrollY > 560 && !insideBooking && !insidePackages && !nearFooter);
    };

    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    return () => window.removeEventListener('scroll', checkScroll);
  }, []);

  if (!visible) return null;

  return (
    <>
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 items-center gap-4 mm-glass-obsidian rounded-full pl-5 pr-2 py-2">
        <span className="font-display text-base text-[#FAF7F3] whitespace-nowrap">
          Ready to host?
        </span>
        <button
          type="button"
          onClick={onBookClick}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F3] text-[#0E0C0D] px-5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#A63A63] hover:text-white transition-colors"
        >
          <span>Book Party</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="md:hidden fixed bottom-3 inset-x-4 z-40">
        <button
          type="button"
          onClick={onBookClick}
          className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-full bg-[#0E0C0D]/92 backdrop-blur-xl text-[#FAF7F3] shadow-2xl px-5 text-sm font-semibold"
        >
          <span>Book Your Spa Party</span>
          <ArrowUpRight className="w-4 h-4 text-[#DFC7A7]" />
        </button>
      </div>
    </>
  );
}

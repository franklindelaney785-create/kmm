import { useEffect, useMemo, useState } from 'react';
import { Play, X } from 'lucide-react';
import { SECTION_BACKDROPS } from '../data/studioCatalog';
import type { GalleryItem } from '../lib/bookingEngine';
import { MediaFrame } from './MediaFrame';

interface GallerySectionProps {
  items: GalleryItem[];
}

const CATEGORIES = [
  'All',
  'Spa Experiences',
  'Skincare Moments',
  'Group Gatherings',
  'Products & Details',
];

export function GallerySection({ items }: GallerySectionProps) {
  const [category, setCategory] = useState('All');
  const [videosOnly, setVideosOnly] = useState(false);
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      const catMatch = category === 'All' || item.category === category;
      const vidMatch = !videosOnly || item.mediaType === 'video';
      return catMatch && vidMatch;
    });
  }, [items, category, videosOnly]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section
      id="gallery"
      className="relative scroll-mt-24 bg-[#110E10] text-[#FAF7F3] py-20 sm:py-28 overflow-hidden"
    >
      {/* Visible Dark Editorial Backdrop Photography */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src={SECTION_BACKDROPS.galleryOverlay}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-[0.20] saturate-[0.75] brightness-[0.82]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#110E10]/94 via-[#110E10]/68 to-[#110E10]/94"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-display text-4xl sm:text-5xl leading-[1.05] font-medium text-white">
              Spa{' '}
              <span className="text-[#DFC7A7]">Lookbook.</span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#C4BCBF]">
              Real skincare ritual videos, rose clay preparations, and Bay Area guest details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                  category === cat
                    ? 'bg-[#F7F3EE] text-[#110F10]'
                    : 'bg-white/[0.06] text-[#F7F3EE]/80 hover:bg-white/[0.12]'
                }`}
              >
                {cat}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setVideosOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                videosOnly
                  ? 'bg-[#C84677] text-white'
                  : 'bg-white/[0.06] text-[#F7F3EE]/85 hover:bg-white/[0.12]'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Videos Only</span>
            </button>
          </div>
        </div>

        {/* Seamless 4-Column Dark Framer Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleItems.map((item, idx) => {
            const isWide =
              visibleItems.length >= 6 &&
              (idx === 0 || idx === 5 || idx === 6 || idx === 7);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                className={`group text-left flex flex-col rounded-3xl overflow-hidden bg-[#1A1619] shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:bg-[#221D21] transition-colors focus-visible:outline-2 focus-visible:outline-white ${
                  isWide ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div
                  className={`relative w-full overflow-hidden flex-1 ${
                    isWide ? 'aspect-[16/9]' : 'aspect-[9/10]'
                  }`}
                >
                  <MediaFrame
                    src={item.posterUrl || item.src}
                    videoUrl={item.mediaType === 'video' ? item.src : undefined}
                    posterUrl={item.posterUrl}
                    alt={item.title}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  {item.mediaType === 'video' && (
                    <span className="absolute top-3.5 right-3.5 mm-glass-tag rounded-full px-3 py-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-white">
                      <Play className="w-3 h-3 fill-[#E57BA3] text-[#E57BA3]" />
                      <span>Video</span>
                    </span>
                  )}
                </div>
                <div className="p-5 flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-lg sm:text-xl text-white">{item.title}</h3>
                  <span className="text-[11px] text-[#A59DA1] shrink-0">{item.category}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lookbook Lightbox Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-md p-4 sm:p-6"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl bg-[#181517] text-[#F7F3EE] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
              <div>
                <h3 className="font-display text-2xl text-white">{activeItem.title}</h3>
                <p className="text-xs text-[#E57BA3]">{activeItem.category}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close lightbox"
                className="w-10 h-10 rounded-full bg-white/[0.08] flex items-center justify-center hover:bg-white/[0.16]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black">
              {activeItem.mediaType === 'video' ? (
                <video
                  src={activeItem.src}
                  poster={activeItem.posterUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[68vh] mx-auto"
                />
              ) : (
                <img
                  src={activeItem.src}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[68vh] object-contain mx-auto"
                />
              )}
            </div>
            <p className="px-6 py-4 text-sm text-[#A59DA1]">{activeItem.caption}</p>
          </div>
        </div>
      )}
    </section>
  );
}

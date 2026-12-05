import { useState } from 'react';
import { ArrowUpRight, BookOpen, X } from 'lucide-react';
import { FOUNDER_STORY, SECTION_BACKDROPS } from '../data/studioCatalog';
import type { EducationArticle } from '../lib/bookingEngine';
import { MediaFrame } from './MediaFrame';

interface FounderSectionProps {
  articles: EducationArticle[];
}

export function FounderSection({ articles }: FounderSectionProps) {
  const [activeArticle, setActiveArticle] = useState<EducationArticle | null>(null);

  return (
    <section
      id="about"
      className="relative scroll-mt-24 bg-[#EFEAE4] text-[#151214] py-20 sm:py-28 overflow-hidden"
    >
      {/* Visible Soft Editorial Overlay */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src={SECTION_BACKDROPS.founderOverlay}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-[0.15] saturate-[0.7]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#EFEAE4]/92 via-[#EFEAE4]/68 to-[#EFEAE4]/92"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Clean Frameless Elevated Portrait */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden shadow-[0_28px_70px_rgba(20,17,19,0.14)] bg-white">
              <MediaFrame
                src={FOUNDER_STORY.portraitUrl}
                alt="Clinical Esthetician and Founder of MASK & MINGLE LLC"
                className="aspect-[3/4] w-full"
              />
            </div>
          </div>

          {/* Story + Integrated Interactive Skincare Notes */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-5">
              <h2 className="font-display text-4xl sm:text-5xl leading-[1.05] font-medium text-[#141113]">
                {FOUNDER_STORY.heading}
              </h2>

              <blockquote className="py-5 border-y border-[#151214]/[0.1] text-lg sm:text-xl leading-relaxed text-[#A63A63] font-medium">
                &ldquo;{FOUNDER_STORY.quote}&rdquo;
              </blockquote>

              <div className="space-y-3 text-sm sm:text-base leading-relaxed text-[#645D61]">
                {FOUNDER_STORY.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 20)}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Interactive Skincare Journal Cards */}
            <div className="pt-2 space-y-3">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#151214]">
                <BookOpen className="w-5 h-5 text-[#A63A63]" strokeWidth={1.6} />
                <span>Esthetician Notes</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {articles.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="group p-4 rounded-2xl bg-white/85 hover:bg-white shadow-[0_8px_24px_rgba(20,17,19,0.04)] text-left flex items-start justify-between gap-3 transition-all duration-150"
                  >
                    <div>
                      <span className="text-sm font-semibold block text-[#151214] group-hover:text-[#A63A63] transition-colors">
                        {article.title}
                      </span>
                      <span className="mt-1 block text-xs text-[#645D61]">
                        {article.category} · {article.readTime}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#645D61] group-hover:text-[#A63A63] shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-[#181517] text-[#F7F3EE] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between px-7 py-5 bg-[#181517]/95 backdrop-blur border-b border-white/[0.08]">
              <div className="flex items-center gap-2 text-xs text-[#E57BA3]">
                <span>{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readTime}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center hover:bg-white/[0.16]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-7 sm:p-9 space-y-6">
              <h3 className="font-display text-3xl leading-tight text-white">{activeArticle.title}</h3>
              <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#110F10]">
                <MediaFrame
                  src={activeArticle.imageUrl}
                  alt={activeArticle.title}
                  className="w-full h-full"
                />
              </div>
              <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#C6BEC2]">
                {activeArticle.paragraphs.map((p) => (
                  <p key={p.slice(0, 20)}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

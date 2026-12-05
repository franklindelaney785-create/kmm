import { useState } from 'react';
import { BookOpen, HeartHandshake, Sparkles, Sun } from 'lucide-react';
import { EXPERIENCE_PILLARS, SECTION_BACKDROPS } from '../data/studioCatalog';
import { MediaFrame } from './MediaFrame';

const PILLAR_ICONS = [BookOpen, Sun, HeartHandshake, Sparkles];

export function ExperienceSection() {
  const [activeId, setActiveId] = useState(EXPERIENCE_PILLARS[0]?.id || 'education');
  const activePillar =
    EXPERIENCE_PILLARS.find((item) => item.id === activeId) || EXPERIENCE_PILLARS[0];

  return (
    <section
      id="experience"
      className="relative scroll-mt-24 bg-[#F5F1EC] text-[#151214] py-20 sm:py-28 overflow-hidden"
    >
      {/* Visible Warm Soft-Opacity Background Texture Overlay */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src={SECTION_BACKDROPS.experienceOverlay}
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

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Interactive Framer Pillar Switcher with Unboxed Large Icons */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <h2 className="font-display text-4xl sm:text-5xl leading-[1.05] font-medium text-[#151214]">
                Self-Care Is Better{' '}
                <span className="text-[#A63A63]">When Shared.</span>
              </h2>
              <p className="text-base leading-relaxed text-[#625B5F] max-w-lg">
                Curated skincare education and relaxing rituals designed around conversation, comfort,
                and real skin health.
              </p>
            </div>

            <div className="space-y-3">
              {EXPERIENCE_PILLARS.map((pillar, idx) => {
                const isSelected = pillar.id === activePillar.id;
                const IconComp = PILLAR_ICONS[idx] || Sparkles;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveId(pillar.id)}
                    onMouseEnter={() => setActiveId(pillar.id)}
                    className={`w-full text-left p-5 sm:p-6 rounded-2xl transition-all duration-200 flex items-start gap-5 ${
                      isSelected
                        ? 'bg-white/95 backdrop-blur-md shadow-[0_18px_40px_rgba(20,17,19,0.08)]'
                        : 'bg-white/55 backdrop-blur-sm hover:bg-white/85'
                    }`}
                  >
                    <IconComp
                      className={`w-7 h-7 shrink-0 mt-0.5 transition-colors ${
                        isSelected ? 'text-[#A63A63]' : 'text-[#625B5F]'
                      }`}
                      strokeWidth={1.6}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-display text-xl sm:text-2xl text-[#151214]">
                          {pillar.title}
                        </h3>
                        <span
                          className={`text-xs font-medium shrink-0 ${
                            isSelected ? 'text-[#A63A63]' : 'text-[#625B5F]/85'
                          }`}
                        >
                          {pillar.subtitle}
                        </span>
                      </div>
                      {isSelected && (
                        <p className="mt-1.5 text-sm leading-relaxed text-[#625B5F]">
                          {pillar.description}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Dynamic Elevated Visual Showcase */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden bg-white shadow-[0_30px_76px_rgba(20,17,19,0.14)]">
              <MediaFrame
                src={activePillar.imageUrl}
                alt={activePillar.title}
                className="aspect-[4/3] w-full"
              />
              <div className="px-7 py-5 bg-[#161315] text-[#FAF7F3] flex items-center justify-between gap-4">
                <span className="font-display text-xl">{activePillar.title}</span>
                <span className="text-xs font-medium text-[#DFC7A7]">{activePillar.subtitle}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

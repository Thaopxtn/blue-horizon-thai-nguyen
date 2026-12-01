import React, { useState } from 'react';
import { Calendar, Flame, MapPin, Sparkles, Utensils } from 'lucide-react';
import type { MediaAsset, SiteContent } from '../data';

interface CultureSectionProps {
  content: SiteContent;
  onOpenLightbox: (images: MediaAsset[], index: number) => void;
}

export const CultureSection: React.FC<CultureSectionProps> = ({ content, onOpenLightbox }) => {
  const { cultureSection } = content;
  const [calendarFilter, setCalendarFilter] = useState<'all' | 'lunar' | 'solar'>('all');

  const filteredFestivals = cultureSection.festivals.filter((f) =>
    calendarFilter === 'all' ? true : f.lunarOrSolar === calendarFilter
  );

  return (
    <section id="culture" className="relative bg-[#F7F4EB] py-20 text-[#13221C] sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7426]">
            {cultureSection.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-[#0B241B] sm:text-5xl">
            {cultureSection.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#354B41]">{cultureSection.subtitle}</p>
        </div>

        {/* 4 Heritage Pillars Editorial Bento */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {cultureSection.pillars.map((pillar) => (
            <article
              key={pillar.id}
              className="group overflow-hidden rounded-3xl border border-[#13221C]/10 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#D4A853] hover:shadow-xl"
            >
              <button
                type="button"
                onClick={() => onOpenLightbox([pillar.image], 0)}
                className="relative block h-64 w-full cursor-pointer overflow-hidden text-left"
              >
                <img
                  src={pillar.image.src}
                  alt={pillar.image.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071A14]/75 via-transparent to-transparent" />
                {pillar.badge && (
                  <span className="absolute left-4 top-4 rounded-full bg-[#D4A853] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#071A14]">
                    {pillar.badge}
                  </span>
                )}
                <span className="absolute bottom-3 left-4 right-4 text-xs text-[#F7F4EB]/90">
                  {pillar.image.caption}
                </span>
              </button>
              <div className="p-6">
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9E7426]">
                  {pillar.subtitle}
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#0B241B]">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#354B41]">{pillar.body}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Ethnic Ancestral Dishes Strip */}
        <div className="mt-12 rounded-3xl border border-[#13221C]/10 bg-[#EFEAD8]/80 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-[#0F2D23]">
            <Utensils className="h-5 w-5 text-[#9E7426]" />
            <h3 className="font-display text-2xl font-semibold">{cultureSection.ethnicDishesTitle}</h3>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cultureSection.ethnicDishes.map((dish) => (
              <div key={dish.name} className="rounded-2xl border border-[#13221C]/8 bg-white p-4">
                <h4 className="font-display text-lg font-semibold text-[#0F2D23]">{dish.name}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#465B52]">{dish.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 7-Festival Interactive Calendar */}
        <div className="mt-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7426]">
                <Calendar className="h-4 w-4" />
                <span>{content.lang === 'en' ? 'Festival Calendar' : 'Lịch Lễ hội'}</span>
              </div>
              <h3 className="mt-2 font-display text-3xl font-semibold text-[#0B241B] sm:text-4xl">
                {cultureSection.festivalsTitle}
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm text-[#465B52]">{cultureSection.festivalsSubtitle}</p>
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-[#13221C]/15 bg-white p-1">
              {(
                [
                  { id: 'all', label: content.lang === 'en' ? 'All (7)' : 'Tất cả (7)' },
                  { id: 'lunar', label: content.lang === 'en' ? 'Lunar Spring' : 'Hội Xuân Âm lịch' },
                  { id: 'solar', label: content.lang === 'en' ? 'Tea Festivals' : 'Lễ hội Trà' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCalendarFilter(tab.id)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    calendarFilter === tab.id
                      ? 'bg-[#0F2D23] text-[#F7F4EB]'
                      : 'text-[#465B52] hover:bg-[#EFEAD8]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {filteredFestivals.map((fest) => (
              <article
                key={fest.id}
                className={`group flex flex-col justify-between overflow-hidden rounded-3xl border transition-all duration-200 hover:-translate-y-1 ${
                  fest.featured
                    ? 'border-[#D4A853] bg-[#0F2D23] text-[#F7F4EB] shadow-xl lg:col-span-3 lg:grid lg:grid-cols-12'
                    : 'border-[#13221C]/10 bg-white text-[#13221C] shadow-sm'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox([fest.image], 0)}
                  className={`relative block cursor-pointer overflow-hidden text-left ${
                    fest.featured ? 'h-64 w-full lg:col-span-6 lg:h-full' : 'h-52 w-full'
                  }`}
                >
                  <img
                    src={fest.image.src}
                    alt={fest.image.caption}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span
                    className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${
                      fest.featured
                        ? 'bg-[#D4A853] text-[#071A14]'
                        : 'bg-[#071A14]/85 text-[#F2D28B]'
                    }`}
                  >
                    {fest.featured ? <Flame className="h-3.5 w-3.5" /> : <Calendar className="h-3.5 w-3.5" />}
                    {fest.dateLabel}
                  </span>
                </button>

                <div className={`flex flex-col justify-between p-6 ${fest.featured ? 'lg:col-span-6 lg:p-8' : ''}`}>
                  <div>
                    {fest.heritageStatus && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                          fest.featured
                            ? 'bg-[#D4A853]/20 text-[#F2D28B]'
                            : 'bg-[#EFEAD8] text-[#9E7426]'
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        {fest.heritageStatus}
                      </span>
                    )}
                    <h4
                      className={`mt-2 font-display text-2xl font-semibold ${
                        fest.featured ? 'text-[#F7F4EB] sm:text-3xl' : 'text-[#0B241B]'
                      }`}
                    >
                      {fest.name}
                    </h4>
                    <div
                      className={`mt-1.5 flex items-center gap-1.5 text-xs ${
                        fest.featured ? 'text-[#77B99D]' : 'text-[#465B52]'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>{fest.location}</span>
                    </div>
                    <p
                      className={`mt-3 text-sm leading-relaxed ${
                        fest.featured ? 'text-[#F4F1E8]/85' : 'text-[#354B41]'
                      }`}
                    >
                      {fest.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {fest.activities.map((act) => (
                      <span
                        key={act}
                        className={`rounded-full px-3 py-1 text-xs ${
                          fest.featured
                            ? 'border border-white/15 bg-white/8 text-[#F4F1E8]'
                            : 'bg-[#F7F4EB] text-[#13221C]'
                        }`}
                      >
                        {act}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

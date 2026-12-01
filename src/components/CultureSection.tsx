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
    <section
      id="culture"
      className="relative border-t border-line bg-b-alt py-24 text-l1 transition-colors duration-200 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="font-mono-2 text-[11px] uppercase tracking-[0.22em] text-lime-adaptive">
              {cultureSection.eyebrow}
            </span>
            <h2 className="mt-3 font-wdth-120 text-4xl font-medium leading-[1.02] text-l1 sm:text-6xl">
              {cultureSection.title}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-l2 lg:col-span-5">{cultureSection.subtitle}</p>
        </div>

        {/* 4 Heritage Pillars — De-boxed Editorial Lookbook Grid */}
        <div className="mt-16 grid gap-x-8 gap-y-12 md:grid-cols-2">
          {cultureSection.pillars.map((pillar) => (
            <article
              key={pillar.id}
              className="group flex flex-col justify-between border-b border-line pb-8"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onOpenLightbox([pillar.image], 0)}
                  className="dotted-hover relative block h-72 w-full cursor-pointer overflow-hidden rounded-xl text-left"
                >
                  <img
                    src={pillar.image.src}
                    alt={pillar.image.caption}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1111]/85 via-transparent to-transparent" />
                  {pillar.badge && (
                    <span className="absolute left-4 top-4 rounded-full bg-[#C0FE04] px-3 py-1 font-mono-2 text-[10px] font-bold uppercase tracking-wider text-[#0F1111]">
                      {pillar.badge}
                    </span>
                  )}
                  <span className="absolute bottom-3 left-4 right-4 text-xs text-white/90">
                    {pillar.image.caption}
                  </span>
                </button>
                <div className="pt-5">
                  <div className="font-mono-2 text-[10px] font-semibold uppercase tracking-wider text-cyan">
                    {pillar.subtitle}
                  </div>
                  <h3 className="mt-1.5 font-wdth-120 text-3xl font-medium text-l1">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-l2">{pillar.body}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Ethnic Ancestral Dishes — Clean 4-Column Hairline Divider Grid */}
        <div className="mt-20">
          <div className="flex items-center gap-2.5 text-l1">
            <Utensils className="h-5 w-5 text-lime-adaptive" />
            <h3 className="font-wdth-120 text-2xl font-medium sm:text-3xl">{cultureSection.ethnicDishesTitle}</h3>
          </div>
          <div className="mt-6 grid divide-y border-y border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {cultureSection.ethnicDishes.map((dish) => (
              <div key={dish.name} className="border-line py-6 sm:px-5 sm:first:pl-0 sm:last:pr-0">
                <h4 className="font-wdth-120 text-xl font-medium text-l1">{dish.name}</h4>
                <p className="mt-2 text-xs leading-relaxed text-l2">{dish.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 7-Festival Interactive Calendar */}
        <div className="mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-lime-adaptive">
                <Calendar className="h-4 w-4" />
                <span>{content.lang === 'en' ? 'Festival Calendar' : 'Lịch Lễ hội'}</span>
              </div>
              <h3 className="mt-2 font-wdth-120 text-3xl font-medium text-l1 sm:text-5xl">
                {cultureSection.festivalsTitle}
              </h3>
              <p className="mt-2 max-w-2xl text-sm text-l2">{cultureSection.festivalsSubtitle}</p>
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-line bg-card p-1">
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
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono-2 text-[11px] uppercase transition ${
                    calendarFilter === tab.id
                      ? 'bg-[#C0FE04] font-bold text-[#0F1111]'
                      : 'text-l2 hover:text-l1'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-x-7 gap-y-12 lg:grid-cols-3">
            {filteredFestivals.map((fest) => (
              <article
                key={fest.id}
                className={`group flex flex-col justify-between transition-all duration-200 ${
                  fest.featured
                    ? 'overflow-hidden rounded-2xl border border-[#C0FE04]/60 bg-card lg:col-span-3 lg:grid lg:grid-cols-12'
                    : 'border-b border-line pb-6'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox([fest.image], 0)}
                  className={`dotted-hover relative block cursor-pointer overflow-hidden text-left ${
                    fest.featured ? 'h-64 w-full lg:col-span-6 lg:h-full' : 'h-56 w-full rounded-xl'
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
                    className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-2 text-[10px] font-bold uppercase ${
                      fest.featured
                        ? 'bg-[#C0FE04] text-[#0F1111]'
                        : 'bg-[#0F1111]/85 text-[#C0FE04]'
                    }`}
                  >
                    {fest.featured ? <Flame className="h-3.5 w-3.5" /> : <Calendar className="h-3.5 w-3.5" />}
                    {fest.dateLabel}
                  </span>
                </button>

                <div className={`flex flex-col justify-between ${fest.featured ? 'p-6 lg:col-span-6 lg:p-10' : 'pt-5'}`}>
                  <div>
                    {fest.heritageStatus && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#009DFF]/15 px-2.5 py-0.5 font-mono-2 text-[10px] font-semibold uppercase tracking-wider text-cyan">
                        <Sparkles className="h-3 w-3" />
                        {fest.heritageStatus}
                      </span>
                    )}
                    <h4 className={`mt-2 font-wdth-120 text-2xl font-medium text-l1 ${fest.featured ? 'sm:text-4xl' : ''}`}>
                      {fest.name}
                    </h4>
                    <div className="mt-1.5 flex items-center gap-1.5 text-xs text-cyan">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>{fest.location}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-l2">{fest.summary}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {fest.activities.map((act) => (
                      <span
                        key={act}
                        className="rounded-full border border-line px-3 py-1 text-xs text-l1"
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

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Compass,
  Landmark,
  Map as MapIcon,
  Mountain,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { ADMIN_UNITS, type MediaAsset, type SiteContent } from '../data';

interface OverviewSectionProps {
  content: SiteContent;
  onOpenLightbox: (images: MediaAsset[], index: number) => void;
}

export const OverviewSection: React.FC<OverviewSectionProps> = ({ content, onOpenLightbox }) => {
  const { overview } = content;
  const [selectedEraIdx, setSelectedEraIdx] = useState(6);
  const [selectedSeasonId, setSelectedSeasonId] = useState<'spring' | 'summer' | 'autumn' | 'winter'>('autumn');
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [adminFilter, setAdminFilter] = useState<'all' | 'ward' | 'commune'>('all');

  const activeEra = overview.historyEras[selectedEraIdx] ?? overview.historyEras[0];
  const activeSeason = overview.seasons.find((s) => s.id === selectedSeasonId) ?? overview.seasons[0];

  const filteredUnits = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return ADMIN_UNITS.filter((u) => {
      if (adminFilter !== 'all' && u.type !== adminFilter) return false;
      if (!q) return true;
      return u.en.toLowerCase().includes(q) || u.vi.toLowerCase().includes(q);
    });
  }, [adminSearch, adminFilter]);

  return (
    <section
      id="overview"
      className="relative border-b border-line bg-b-alt py-24 text-l1 transition-colors duration-200 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Intro Header */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="font-mono-2 text-[11px] uppercase tracking-[0.22em] text-lime-adaptive">
              {overview.eyebrow}
            </span>
            <h2 className="mt-3 font-wdth-120 text-4xl font-medium leading-[1.02] text-l1 sm:text-6xl">
              {overview.title}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-l2">{overview.lead}</p>
          </div>
        </div>

        {/* 4 Provincial Key Metrics — Airy Explora Hairline Columns */}
        <div className="mt-16 grid divide-y divide-white/10 border-y border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {overview.keyMetrics.map((m, idx) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="border-line px-0 py-7 sm:px-6 sm:first:pl-0 sm:last:pr-0"
            >
              <div className="flex items-baseline gap-2">
                <span className="font-wdth-120 text-5xl font-medium tabular-nums text-l1">
                  {m.value}
                </span>
                <span className="font-mono-2 text-[11px] uppercase text-cyan">{m.unit}</span>
              </div>
              <h3 className="mt-3 font-mono-2 text-xs font-semibold uppercase tracking-wider text-lime-adaptive">
                {m.label}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-l2">{m.detail}</p>
            </motion.div>
          ))}
        </div>

        {/* Geography, Borders, Topography & 92 Administrative Units Explorer */}
        <div className="mt-20 grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex items-center gap-2.5 text-cyan">
                <Compass className="h-5 w-5" />
                <h3 className="font-wdth-120 text-3xl font-medium text-l1">
                  {overview.geographyTitle}
                </h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-l2 sm:text-base">
                {overview.geographyDesc}
              </p>

              {/* Hairline 4-Direction Compass Strip */}
              <div className="mt-8 grid grid-cols-2 divide-y border-y border-line sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                {overview.borders.map((b) => (
                  <div key={b.direction} className="border-line py-4 sm:px-4 sm:first:pl-0 sm:last:pr-0">
                    <span className="block font-mono-2 text-[10px] uppercase tracking-wider text-cyan">
                      {b.direction}
                    </span>
                    <span className="mt-1 block text-xs font-semibold text-l1 sm:text-sm">
                      {b.neighbor}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-8 grid gap-8 sm:grid-cols-2">
                {overview.topographyItems.map((item) => (
                  <div key={item.title} className="border-t border-line pt-4">
                    <div className="flex items-center gap-2 text-l1">
                      <Mountain className="h-4 w-4 text-lime-adaptive" />
                      <h4 className="text-sm font-semibold">{item.title}</h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-l2">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Expandable 92 Administrative Units Trigger */}
            <div className="mt-10 border-t border-line pt-6">
              <button
                type="button"
                onClick={() => setAdminOpen((v) => !v)}
                aria-expanded={adminOpen}
                className="dotted-hover flex w-full cursor-pointer items-center justify-between rounded-xl border border-line bg-card/65 px-5 py-4 text-left text-l1 transition hover:border-[#C0FE04]"
              >
                <div className="flex items-center gap-3">
                  <MapIcon className="h-5 w-5 text-lime-adaptive" />
                  <div>
                    <div className="text-sm font-semibold">{overview.adminUnitsTitle}</div>
                    <div className="text-xs text-l2">{overview.adminUnitsDesc}</div>
                  </div>
                </div>
                {adminOpen ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-lime-adaptive" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-lime-adaptive" />
                )}
              </button>

              {adminOpen && (
                <div className="mt-4 rounded-xl border border-line bg-card p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-l3" />
                      <input
                        type="text"
                        value={adminSearch}
                        onChange={(e) => setAdminSearch(e.target.value)}
                        placeholder={overview.adminUnitsSearchPlaceholder}
                        className="w-full rounded-lg border border-line bg-surface-2 py-2 pl-9 pr-3 text-sm text-l1 placeholder:text-l3"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          { id: 'all', label: content.lang === 'en' ? 'All (92)' : 'Tất cả (92)' },
                          { id: 'ward', label: content.lang === 'en' ? '15 Wards' : '15 Phường' },
                          { id: 'commune', label: content.lang === 'en' ? '77 Communes' : '77 Xã' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setAdminFilter(tab.id)}
                          className={`cursor-pointer rounded-full px-3 py-1 font-mono-2 text-[10px] uppercase transition ${
                            adminFilter === tab.id
                              ? 'bg-[#C0FE04] font-bold text-[#0F1111]'
                              : 'border border-line text-l2 hover:text-l1'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 max-h-56 overflow-y-auto pr-1">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {filteredUnits.map((unit) => (
                        <div
                          key={unit.en}
                          className="flex items-center justify-between border-b border-line py-1.5 text-xs"
                        >
                          <span className="truncate font-medium text-l1">
                            {content.lang === 'en' ? unit.en : unit.vi}
                          </span>
                          <span
                            className={`ml-1.5 shrink-0 rounded px-1.5 py-0.5 font-mono-2 text-[9px] uppercase ${
                              unit.type === 'ward'
                                ? 'bg-[#C0FE04] font-bold text-[#0F1111]'
                                : 'bg-[#009DFF]/20 text-cyan'
                            }`}
                          >
                            {unit.type === 'ward' ? (content.lang === 'en' ? 'W' : 'P') : content.lang === 'en' ? 'C' : 'X'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Merged Atlas + Economy Progress + Ethnic Mosaic */}
          <div className="flex flex-col gap-10 lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-line">
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    [
                      {
                        src: 'media/image7.webp',
                        caption:
                          content.lang === 'en'
                            ? 'Administrative Map of New Thai Nguyen Province (92 Wards & Communes)'
                            : 'Bản đồ Hành chính Tỉnh Thái Nguyên Mới (92 Xã & Phường sau sáp nhập)',
                        credit: 'Thai Nguyen Legal Portal',
                      },
                      {
                        src: 'media/image25.webp',
                        caption:
                          content.lang === 'en'
                            ? 'Thai Nguyen Master Urban Plan to 2035'
                            : 'Bản đồ Quy hoạch Đô thị Thái Nguyên tầm nhìn 2035',
                        credit: 'baodep.vn',
                      },
                    ],
                    0
                  )
                }
                className="group relative block w-full cursor-pointer text-left"
              >
                <img
                  src="media/image7.webp"
                  alt={content.lang === 'en' ? 'Administrative map of Thai Nguyen' : 'Bản đồ hành chính Thái Nguyên'}
                  loading="lazy"
                  className="h-60 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1111]/90 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                  <span className="text-xs font-medium">
                    {content.lang === 'en'
                      ? 'Administrative Atlas After 2025 Merger (Click to zoom)'
                      : 'Bản đồ Hành chính sau Sáp nhập 2025 (Nhấn để phóng to)'}
                  </span>
                  <span className="rounded-full bg-[#C0FE04] px-2.5 py-0.5 font-mono-2 text-[10px] font-bold text-[#0F1111]">
                    2 MAPS
                  </span>
                </div>
              </button>
            </div>

            {/* 2026 Economic Trajectory — Airy Borderless Bars */}
            <div className="border-t border-line pt-6">
              <div className="flex items-center gap-2 text-cyan">
                <BarChart3 className="h-5 w-5" />
                <h3 className="font-wdth-120 text-xl font-medium text-l1">{overview.economyTitle}</h3>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-l2">{overview.economyDesc}</p>
              <div className="mt-5 space-y-4">
                {overview.economySectors.map((sec) => (
                  <div key={sec.label}>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-l1">{sec.label}</span>
                      <span className="font-mono tabular-nums text-lime-adaptive">{sec.percentage}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#009DFF] to-[#C0FE04]"
                        style={{ width: `${sec.percentage}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-l2">{sec.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Ethnic Diversity Minimal Tags */}
            <div className="border-t border-line pt-6">
              <div className="flex items-center gap-2 text-lime-adaptive">
                <Users className="h-5 w-5" />
                <h3 className="font-wdth-120 text-xl font-medium text-l1">{overview.populationTitle}</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-l2">{overview.populationDesc}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {overview.ethnicGroups.map((eg) => (
                  <span
                    key={eg}
                    className="rounded-full border border-line px-3 py-1 font-mono text-[11px] font-medium text-l1"
                  >
                    {eg}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Seven-Era History Chronicle (Minimalist Timeline Strip) */}
        <div className="mt-24 border-t border-line pt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono-2 text-[11px] uppercase tracking-[0.2em] text-lime-adaptive">
                <Landmark className="h-4 w-4" />
                <span>{content.lang === 'en' ? 'Historical Chronicle' : 'Dòng chảy Lịch sử'}</span>
              </div>
              <h3 className="mt-2 font-wdth-120 text-3xl font-medium text-l1 sm:text-5xl">
                {overview.historyTitle}
              </h3>
              <p className="mt-2 max-w-2xl text-sm text-l2">{overview.historySubtitle}</p>
            </div>
          </div>

          <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
            {overview.historyEras.map((era, idx) => {
              const active = idx === selectedEraIdx;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setSelectedEraIdx(idx)}
                  className={`dotted-hover shrink-0 cursor-pointer rounded-xl border px-4 py-2.5 text-left transition ${
                    active
                      ? 'border-[#C0FE04] bg-[#C0FE04] text-[#0F1111]'
                      : 'border-line text-l1 hover:border-[#009DFF]'
                  }`}
                >
                  <div className={`font-mono-2 text-[10px] uppercase ${active ? 'text-[#0F1111]/80' : 'text-cyan'}`}>
                    {era.period}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold sm:text-sm">{era.title}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid items-center gap-10 border-t border-line pt-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-block rounded-full bg-[#C0FE04] px-3 py-1 font-mono-2 text-[11px] font-bold text-[#0F1111]">
                {activeEra.period}
              </span>
              <h4 className="mt-4 font-wdth-120 text-3xl font-medium text-l1 sm:text-4xl">
                {activeEra.title}
              </h4>
              <p className="mt-3 text-sm leading-relaxed text-l2 sm:text-base">{activeEra.summary}</p>
            </div>
            {activeEra.image && (
              <div className="lg:col-span-6">
                <button
                  type="button"
                  onClick={() => activeEra.image && onOpenLightbox([activeEra.image], 0)}
                  className="dotted-hover group relative block w-full cursor-pointer overflow-hidden rounded-xl border border-line text-left"
                >
                  <img
                    src={activeEra.image.src}
                    alt={activeEra.image.caption}
                    loading="lazy"
                    className="h-72 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-xs text-white">
                    {activeEra.image.caption}
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Four-Season Interactive Climate Dial (Editorial Lookbook Split) */}
        <div className="mt-24 border-t border-line pt-16">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 font-mono-2 text-[11px] uppercase tracking-[0.2em] text-lime-adaptive">
                <CloudSun className="h-4 w-4" />
                <span>{overview.climateTitle}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-l2">{overview.climateSubtitle}</p>

              <div className="mt-6 grid grid-cols-2 divide-y border-y border-line">
                {overview.climateMetrics.map((cm) => (
                  <div key={cm.label} className="border-line p-3 odd:pr-4 even:border-l even:pl-4">
                    <div className="text-[11px] text-l2">{cm.label}</div>
                    <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-l1">
                      {cm.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                {overview.seasons.map((s) => {
                  const active = s.id === selectedSeasonId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSeasonId(s.id)}
                      className={`dotted-hover cursor-pointer rounded-xl border p-3.5 text-left transition ${
                        active
                          ? 'border-[#C0FE04] bg-[#C0FE04] text-[#0F1111]'
                          : 'border-line text-l1 hover:border-[#009DFF]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-wdth-120 text-lg font-medium">{s.name}</span>
                        <span className={`font-mono text-[11px] font-semibold ${active ? 'text-[#0F1111]' : 'text-cyan'}`}>
                          {s.tempRange}
                        </span>
                      </div>
                      <div className={`mt-0.5 text-[11px] ${active ? 'text-[#0F1111]/75' : 'text-l2'}`}>
                        {s.months}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-line bg-card/70">
                <button
                  type="button"
                  onClick={() => onOpenLightbox([activeSeason.image], 0)}
                  className="group relative block w-full cursor-pointer text-left"
                >
                  <img
                    src={activeSeason.image.src}
                    alt={activeSeason.image.caption}
                    loading="lazy"
                    className="h-72 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-80"
                  />
                  <div className="absolute left-4 top-4 rounded-full bg-[#C0FE04] px-3.5 py-1 font-mono-2 text-[11px] font-bold text-[#0F1111] shadow">
                    {activeSeason.mood}
                  </div>
                </button>
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-wdth-120 text-2xl font-medium text-l1">
                      {activeSeason.name} · {activeSeason.months}
                    </h4>
                    <span className="font-mono text-sm font-semibold text-cyan">{activeSeason.tempRange}</span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-l2">{activeSeason.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {activeSeason.bestFor.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-medium text-l1"
                      >
                        <Sparkles className="h-3 w-3 text-[#009DFF]" />
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="mt-5 border-t border-line pt-3 text-xs font-medium text-l2">
                    {activeSeason.advice}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

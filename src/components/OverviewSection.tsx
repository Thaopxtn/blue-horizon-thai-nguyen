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
  const [selectedEraIdx, setSelectedEraIdx] = useState(6); // Default to New Thai Nguyen 2025-Present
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
    <section id="overview" className="relative bg-[#F7F4EB] py-20 text-[#13221C] sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Intro Header */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7426]">
              {overview.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-[#0B241B] sm:text-5xl">
              {overview.title}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#354B41]">{overview.lead}</p>
          </div>
        </div>

        {/* 4 Provincial Key Metrics Cards */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {overview.keyMetrics.map((m, idx) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="group rounded-2xl border border-[#13221C]/10 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#D4A853] hover:shadow-lg"
            >
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-semibold tabular-nums text-[#0F2D23]">
                  {m.value}
                </span>
                <span className="font-mono text-xs font-semibold uppercase text-[#9E7426]">{m.unit}</span>
              </div>
              <h3 className="mt-2 text-sm font-semibold uppercase tracking-wide text-[#13221C]">
                {m.label}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#465B52]">{m.detail}</p>
            </motion.div>
          ))}
        </div>

        {/* Geography, Borders, Topography & 92 Administrative Units Explorer */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-3xl border border-[#13221C]/10 bg-[#EFEAD8]/80 p-7 lg:col-span-7">
            <div>
              <div className="flex items-center gap-2.5 text-[#9E7426]">
                <Compass className="h-5 w-5" />
                <h3 className="font-display text-2xl font-semibold text-[#0B241B]">
                  {overview.geographyTitle}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#354B41] sm:text-base">
                {overview.geographyDesc}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {overview.borders.map((b) => (
                  <div key={b.direction} className="rounded-xl border border-[#13221C]/10 bg-white/85 p-3.5">
                    <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9E7426]">
                      {b.direction}
                    </span>
                    <span className="mt-1 block text-xs font-semibold text-[#0B241B] sm:text-sm">
                      {b.neighbor}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {overview.topographyItems.map((item) => (
                  <div key={item.title} className="rounded-2xl border border-[#13221C]/10 bg-white/75 p-4">
                    <div className="flex items-center gap-2 text-[#164032]">
                      <Mountain className="h-4 w-4 text-[#9E7426]" />
                      <h4 className="text-sm font-semibold">{item.title}</h4>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#465B52]">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Expandable 92 Administrative Units Trigger */}
            <div className="mt-6 border-t border-[#13221C]/10 pt-5">
              <button
                type="button"
                onClick={() => setAdminOpen((v) => !v)}
                aria-expanded={adminOpen}
                className="flex w-full cursor-pointer items-center justify-between rounded-2xl bg-[#0F2D23] px-5 py-3.5 text-left text-[#F7F4EB] transition hover:bg-[#164032]"
              >
                <div className="flex items-center gap-3">
                  <MapIcon className="h-5 w-5 text-[#D4A853]" />
                  <div>
                    <div className="text-sm font-semibold">{overview.adminUnitsTitle}</div>
                    <div className="text-xs text-[#F4F1E8]/70">{overview.adminUnitsDesc}</div>
                  </div>
                </div>
                {adminOpen ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-[#D4A853]" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#D4A853]" />
                )}
              </button>

              {adminOpen && (
                <div className="mt-4 rounded-2xl border border-[#13221C]/12 bg-white p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#465B52]" />
                      <input
                        type="text"
                        value={adminSearch}
                        onChange={(e) => setAdminSearch(e.target.value)}
                        placeholder={overview.adminUnitsSearchPlaceholder}
                        className="w-full rounded-xl border border-[#13221C]/15 bg-[#F7F4EB] py-2 pl-9 pr-3 text-sm text-[#13221C] placeholder:text-[#465B52]/70"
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
                          className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                            adminFilter === tab.id
                              ? 'bg-[#0F2D23] text-[#F7F4EB]'
                              : 'bg-[#F7F4EB] text-[#465B52] hover:bg-[#EFEAD8]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 max-h-56 overflow-y-auto pr-1">
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {filteredUnits.map((unit) => (
                        <div
                          key={unit.en}
                          className="flex items-center justify-between rounded-lg border border-[#13221C]/8 bg-[#F7F4EB]/70 px-2.5 py-1.5 text-xs"
                        >
                          <span className="truncate font-medium text-[#13221C]">
                            {content.lang === 'en' ? unit.en : unit.vi}
                          </span>
                          <span
                            className={`ml-1.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                              unit.type === 'ward'
                                ? 'bg-[#D4A853]/25 text-[#7A5612]'
                                : 'bg-[#2A7B76]/15 text-[#1A5551]'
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

          {/* Right Column: Official Merged Map + Economy + Ethnic Mosaic */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#13221C]/12 bg-white shadow-sm">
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
                  className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071A14]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[#F7F4EB]">
                  <span className="text-xs font-medium">
                    {content.lang === 'en'
                      ? 'Administrative Atlas After 2025 Merger (Click to zoom)'
                      : 'Bản đồ Hành chính sau Sáp nhập 2025 (Nhấn để phóng to)'}
                  </span>
                  <span className="rounded-full bg-[#D4A853] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#071A14]">
                    2 MAPS
                  </span>
                </div>
              </button>
            </div>

            {/* 2026 Economic Trajectory */}
            <div className="rounded-3xl border border-[#13221C]/10 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-[#9E7426]">
                <BarChart3 className="h-5 w-5" />
                <h3 className="font-display text-xl font-semibold text-[#0B241B]">{overview.economyTitle}</h3>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#465B52]">{overview.economyDesc}</p>
              <div className="mt-4 space-y-3">
                {overview.economySectors.map((sec) => (
                  <div key={sec.label}>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#13221C]">{sec.label}</span>
                      <span className="font-mono tabular-nums text-[#9E7426]">{sec.percentage}%</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#EFEAD8]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0F2D23] to-[#2A7B76]"
                        style={{ width: `${sec.percentage}%` }}
                      />
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#465B52]">{sec.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Ethnic Diversity Tag Box */}
            <div className="rounded-3xl border border-[#13221C]/10 bg-[#0F2D23] p-6 text-[#F7F4EB]">
              <div className="flex items-center gap-2 text-[#D4A853]">
                <Users className="h-5 w-5" />
                <h3 className="font-display text-xl font-semibold">{overview.populationTitle}</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#F4F1E8]/80">{overview.populationDesc}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {overview.ethnicGroups.map((eg) => (
                  <span
                    key={eg}
                    className="rounded-full border border-[#D4A853]/35 bg-white/8 px-3 py-1 text-xs font-medium text-[#F2D28B]"
                  >
                    {eg}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Seven-Era History Timeline */}
        <div className="mt-20 rounded-3xl border border-[#13221C]/10 bg-[#0A221A] p-6 text-[#F7F4EB] shadow-xl sm:p-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853]">
                <Landmark className="h-4 w-4" />
                <span>{content.lang === 'en' ? 'Historical Chronicle' : 'Dòng chảy Lịch sử'}</span>
              </div>
              <h3 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{overview.historyTitle}</h3>
              <p className="mt-1.5 max-w-2xl text-sm text-[#F4F1E8]/75">{overview.historySubtitle}</p>
            </div>
          </div>

          <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
            {overview.historyEras.map((era, idx) => {
              const active = idx === selectedEraIdx;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setSelectedEraIdx(idx)}
                  className={`shrink-0 cursor-pointer rounded-2xl border px-4 py-2.5 text-left transition ${
                    active
                      ? 'border-[#D4A853] bg-[#D4A853] text-[#071A14]'
                      : 'border-white/15 bg-white/5 text-[#F4F1E8]/85 hover:border-[#D4A853]/50 hover:bg-white/10'
                  }`}
                >
                  <div className={`font-mono text-[10px] uppercase ${active ? 'text-[#071A14]/75' : 'text-[#D4A853]'}`}>
                    {era.period}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold sm:text-sm">{era.title}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid items-center gap-8 rounded-2xl border border-white/10 bg-[#071A14]/65 p-5 sm:p-7 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-block rounded-full border border-[#D4A853]/40 bg-[#D4A853]/15 px-3 py-1 font-mono text-xs text-[#F2D28B]">
                {activeEra.period}
              </span>
              <h4 className="mt-3 font-display text-2xl font-semibold text-[#F7F4EB] sm:text-3xl">
                {activeEra.title}
              </h4>
              <p className="mt-3 text-sm leading-relaxed text-[#F4F1E8]/85 sm:text-base">{activeEra.summary}</p>
            </div>
            {activeEra.image && (
              <div className="lg:col-span-6">
                <button
                  type="button"
                  onClick={() => activeEra.image && onOpenLightbox([activeEra.image], 0)}
                  className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-white/15 text-left"
                >
                  <img
                    src={activeEra.image.src}
                    alt={activeEra.image.caption}
                    loading="lazy"
                    className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-xs text-[#F7F4EB]">
                    {activeEra.image.caption}
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Four-Season Interactive Climate Dial */}
        <div className="mt-16 rounded-3xl border border-[#13221C]/10 bg-white p-6 shadow-sm sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7426]">
                <CloudSun className="h-4 w-4" />
                <span>{overview.climateTitle}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#465B52]">{overview.climateSubtitle}</p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {overview.climateMetrics.map((cm) => (
                  <div key={cm.label} className="rounded-xl border border-[#13221C]/10 bg-[#F7F4EB] p-3">
                    <div className="text-[11px] text-[#465B52]">{cm.label}</div>
                    <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0F2D23]">
                      {cm.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2">
                {overview.seasons.map((s) => {
                  const active = s.id === selectedSeasonId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSeasonId(s.id)}
                      className={`cursor-pointer rounded-2xl border p-3.5 text-left transition ${
                        active
                          ? 'border-[#0F2D23] bg-[#0F2D23] text-[#F7F4EB] shadow-md'
                          : 'border-[#13221C]/10 bg-[#F7F4EB]/75 text-[#13221C] hover:border-[#D4A853]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-lg font-semibold">{s.name}</span>
                        <span className={`font-mono text-[11px] ${active ? 'text-[#D4A853]' : 'text-[#9E7426]'}`}>
                          {s.tempRange}
                        </span>
                      </div>
                      <div className={`mt-0.5 text-[11px] ${active ? 'text-[#F4F1E8]/75' : 'text-[#465B52]'}`}>
                        {s.months}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-3xl border border-[#13221C]/10 bg-[#F7F4EB]">
                <button
                  type="button"
                  onClick={() => onOpenLightbox([activeSeason.image], 0)}
                  className="group relative block w-full cursor-pointer text-left"
                >
                  <img
                    src={activeSeason.image.src}
                    alt={activeSeason.image.caption}
                    loading="lazy"
                    className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-72"
                  />
                  <div className="absolute left-4 top-4 rounded-full bg-[#071A14]/85 px-3.5 py-1 font-mono text-xs text-[#D4A853] backdrop-blur-md">
                    {activeSeason.mood}
                  </div>
                </button>
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-2xl font-semibold text-[#0B241B]">
                      {activeSeason.name} · {activeSeason.months}
                    </h4>
                    <span className="font-mono text-sm font-semibold text-[#9E7426]">{activeSeason.tempRange}</span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#354B41]">{activeSeason.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {activeSeason.bestFor.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#0F2D23] shadow-xs"
                      >
                        <Sparkles className="h-3 w-3 text-[#D4A853]" />
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 rounded-xl border border-[#D4A853]/30 bg-white/80 px-4 py-2.5 text-xs font-medium text-[#354B41]">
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

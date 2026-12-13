import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bus,
  Calculator,
  CheckCircle2,
  Clock,
  Compass,
  Hotel,
  Minus,
  Plus,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import type { SiteContent, TourPackage } from '../data';

interface ToursSectionProps {
  content: SiteContent;
  selectedTourId: string;
  onSelectTourId: (id: string) => void;
  onOpenPlannerWithTour: (tour: TourPackage, pax: number, tierLabel: string, estTotalVnd: string) => void;
}

function formatVnd(amount: number): string {
  return Math.round(amount).toLocaleString('en-US') + ' VND';
}

export const ToursSection: React.FC<ToursSectionProps> = ({
  content,
  selectedTourId,
  onSelectTourId,
  onOpenPlannerWithTour,
}) => {
  const { toursSection, ui } = content;
  const [paxCount, setPaxCount] = useState(15);
  const [tierId, setTierId] = useState<'standard' | 'boutique' | 'luxury'>('standard');
  const [dayFilter, setDayFilter] = useState<string>('all');

  const activeTour =
    toursSection.tours.find((t) => t.id === selectedTourId) ?? toursSection.tours[0];

  const activeTier =
    toursSection.comfortTiers.find((t) => t.id === tierId) ?? toursSection.comfortTiers[0];

  const distinctDays = useMemo(() => {
    const days = new Set(activeTour.itinerary.map((r) => r.day));
    return Array.from(days);
  }, [activeTour]);

  const visibleItinerary = useMemo(() => {
    if (dayFilter === 'all' || !distinctDays.includes(dayFilter)) return activeTour.itinerary;
    return activeTour.itinerary.filter((row) => row.day === dayFilter);
  }, [activeTour, dayFilter, distinctDays]);

  const minPerPax = Math.round(activeTour.minPerPersonVnd * activeTier.multiplier);
  const maxPerPax = Math.round(activeTour.maxPerPersonVnd * activeTier.multiplier);
  const estPerPaxLabel =
    minPerPax === maxPerPax
      ? formatVnd(minPerPax)
      : `${Math.round(minPerPax).toLocaleString('en-US')} – ${formatVnd(maxPerPax)}`;
  const estGroupLabel =
    minPerPax === maxPerPax
      ? formatVnd(minPerPax * paxCount)
      : `${Math.round(minPerPax * paxCount).toLocaleString('en-US')} – ${formatVnd(maxPerPax * paxCount)}`;

  return (
    <section id="tours" className="relative bg-[#071A14] py-20 text-[#F7F4EB] sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A853]">
            {toursSection.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-5xl">
            {toursSection.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#F4F1E8]/80">{toursSection.subtitle}</p>
        </div>

        {/* 4 Tour Selector Cards */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {toursSection.tours.map((tour) => {
            const active = tour.id === activeTour.id;
            return (
              <button
                key={tour.id}
                type="button"
                onClick={() => {
                  onSelectTourId(tour.id);
                  setDayFilter('all');
                }}
                className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200 ${
                  active
                    ? 'border-[#D4A853] bg-[#0F2D23] shadow-xl shadow-[#D4A853]/15'
                    : 'border-white/10 bg-[#0B241B]/70 hover:border-[#D4A853]/50 hover:bg-[#0F2D23]/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                        active ? 'bg-[#D4A853] text-[#071A14]' : 'bg-white/10 text-[#D4A853]'
                      }`}
                    >
                      {tour.code}
                    </span>
                    <span className="font-mono text-[11px] text-[#77B99D]">{tour.durationBadge}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-[#F7F4EB]">
                    {tour.name}
                  </h3>
                </div>
                <div className="mt-4 border-t border-white/10 pt-3">
                  <div className="font-mono text-xs font-semibold tabular-nums text-[#F2D28B]">
                    {tour.pricePerPersonLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Tour Stage + Live Simulator */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left: Overview & Simulator */}
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#0B241B]">
              <div className="relative h-56">
                <img
                  src={activeTour.heroImage.src}
                  alt={activeTour.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B241B] via-black/30 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-[#071A14]/85 px-3 py-1 font-mono text-xs text-[#D4A853] backdrop-blur-md">
                  {activeTour.styleTag}
                </span>
              </div>

              <div className="p-6">
                <h3 className="font-display text-2xl font-semibold text-[#F7F4EB]">{activeTour.name}</h3>
                <p className="mt-1.5 font-mono text-xs text-[#77B99D]">{activeTour.route}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#F4F1E8]/85">{activeTour.summary}</p>

                <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs text-[#F4F1E8]/85">
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D4A853]" />
                    <span>{activeTour.departure}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Bus className="mt-0.5 h-4 w-4 shrink-0 text-[#D4A853]" />
                    <span>{activeTour.transport}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Hotel className="mt-0.5 h-4 w-4 shrink-0 text-[#D4A853]" />
                    <span>{activeTour.accommodation}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Group Cost Simulator */}
            <div className="rounded-3xl border border-[#D4A853]/35 bg-[#0F2D23] p-6 shadow-xl">
              <div className="flex items-center gap-2 text-[#D4A853]">
                <Calculator className="h-5 w-5" />
                <h4 className="font-display text-xl font-semibold text-[#F7F4EB]">
                  {toursSection.calculatorTitle}
                </h4>
              </div>

              {/* Traveler Stepper */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-[#F4F1E8]/85">
                    <Users className="h-4 w-4 text-[#D4A853]" />
                    {toursSection.paxLabel}
                  </span>
                  <span className="font-mono text-base font-bold tabular-nums text-[#D4A853]">
                    {paxCount}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease guests"
                    onClick={() => setPaxCount((n) => Math.max(2, n - 1))}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-[#071A14] text-[#F7F4EB] hover:border-[#D4A853]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="range"
                    min={2}
                    max={30}
                    value={paxCount}
                    onChange={(e) => setPaxCount(Number(e.target.value))}
                    aria-label={toursSection.paxLabel}
                    className="h-2 flex-1 cursor-pointer accent-[#D4A853]"
                  />
                  <button
                    type="button"
                    aria-label="Increase guests"
                    onClick={() => setPaxCount((n) => Math.min(30, n + 1))}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-[#071A14] text-[#F7F4EB] hover:border-[#D4A853]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Comfort Tier Selector */}
              <div className="mt-5">
                <span className="block text-xs font-medium text-[#F4F1E8]/85">{toursSection.comfortLabel}</span>
                <div className="mt-2 space-y-2">
                  {toursSection.comfortTiers.map((tier) => {
                    const active = tier.id === tierId;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setTierId(tier.id)}
                        className={`w-full cursor-pointer rounded-xl border p-3 text-left transition ${
                          active
                            ? 'border-[#D4A853] bg-[#071A14] text-[#F7F4EB]'
                            : 'border-white/10 bg-white/5 text-[#F4F1E8]/75 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{tier.label}</span>
                          <span className="font-mono text-[#D4A853]">×{tier.multiplier.toFixed(2)}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#F4F1E8]/65">{tier.note}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Computed Totals */}
              <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#071A14]/85 p-4 sm:grid-cols-2">
                <div>
                  <div className="text-[11px] text-[#F4F1E8]/65">{toursSection.estimatedPerPersonLabel}</div>
                  <div className="mt-1 font-mono text-sm font-bold tabular-nums text-[#F2D28B]">
                    {estPerPaxLabel}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#F4F1E8]/65">
                    {toursSection.estimatedGroupLabel} ({paxCount})
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold tabular-nums text-[#77B99D]">
                    {estGroupLabel}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenPlannerWithTour(activeTour, paxCount, activeTier.label, estGroupLabel)}
                className="mt-5 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4A853] to-[#E6BE6B] px-5 py-3 text-sm font-semibold text-[#071A14] shadow-lg transition hover:brightness-105"
              >
                <Compass className="h-4 w-4" />
                <span>{toursSection.bookTourCta}</span>
              </button>
            </div>
          </div>

          {/* Right: Timeline + Cost Table + Advisories */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            {/* Itinerary Timeline Card */}
            <div className="rounded-3xl border border-white/12 bg-[#0B241B] p-6 sm:p-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h4 className="font-display text-2xl font-semibold text-[#F7F4EB]">
                  {toursSection.itineraryHeading}
                </h4>
                {distinctDays.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDayFilter('all')}
                      className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] transition ${
                        dayFilter === 'all'
                          ? 'bg-[#D4A853] font-semibold text-[#071A14]'
                          : 'bg-white/8 text-[#F4F1E8]/80 hover:bg-white/15'
                      }`}
                    >
                      {ui.all}
                    </button>
                    {distinctDays.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDayFilter(d)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] transition ${
                          dayFilter === d
                            ? 'bg-[#D4A853] font-semibold text-[#071A14]'
                            : 'bg-white/8 text-[#F4F1E8]/80 hover:bg-white/15'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-4">
                {visibleItinerary.map((step, i) => (
                  <div
                    key={`${step.day}-${step.time}-${i}`}
                    className="relative rounded-2xl border border-white/8 bg-[#071A14]/65 p-4 pl-5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#D4A853]/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#F2D28B]">
                        {step.day}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#77B99D]">{step.time}</span>
                    </div>
                    <h5 className="mt-1.5 font-display text-xl font-semibold text-[#F7F4EB]">{step.title}</h5>
                    <p className="mt-1 text-xs leading-relaxed text-[#F4F1E8]/80 sm:text-sm">
                      {step.description}
                    </p>
                    {step.note && (
                      <p className="mt-2 font-mono text-[11px] text-[#D4A853]/90">{step.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Cost Table Card */}
            <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#0B241B] p-5 sm:p-7">
              <h4 className="font-display text-2xl font-semibold text-[#F7F4EB]">
                {toursSection.costHeading}
              </h4>

              {/* Mobile Stacked Budget List (prevents off-screen horizontal clipping) */}
              <div className="mt-4 divide-y divide-white/10 sm:hidden">
                {activeTour.costBreakdown.map((row) => (
                  <div key={row.item} className="py-3.5 first:pt-1 last:pb-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 font-medium text-sm text-[#F7F4EB]">
                        <div>{row.item}</div>
                        {row.notes && <div className="mt-0.5 text-[11px] text-[#77B99D]">{row.notes}</div>}
                      </div>
                      <div className="shrink-0 text-right font-mono text-xs font-semibold tabular-nums text-[#F2D28B]">
                        {row.estimatedTotalVnd}
                      </div>
                    </div>
                    <div className="mt-1 text-xs text-[#F4F1E8]/75">{row.calculation}</div>
                  </div>
                ))}
              </div>

              {/* Desktop / Tablet 3-Column Table */}
              <div className="mt-4 hidden overflow-x-auto sm:block">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-white/15 font-mono text-[11px] uppercase tracking-wider text-[#D4A853]">
                      <th className="py-3 pr-3">{content.lang === 'en' ? 'Expense Item' : 'Hạng mục'}</th>
                      <th className="py-3 px-3">{content.lang === 'en' ? 'Calculation' : 'Quy cách tính'}</th>
                      <th className="py-3 pl-3 text-right">
                        {content.lang === 'en' ? 'Estimated Cost' : 'Chi phí Dự kiến'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {activeTour.costBreakdown.map((row) => (
                      <tr key={row.item}>
                        <td className="py-3 pr-3 font-medium text-[#F7F4EB]">
                          <div>{row.item}</div>
                          {row.notes && <div className="mt-0.5 text-[11px] text-[#77B99D]">{row.notes}</div>}
                        </td>
                        <td className="py-3 px-3 text-[#F4F1E8]/75">{row.calculation}</td>
                        <td className="py-3 pl-3 text-right font-mono font-semibold tabular-nums text-[#F2D28B]">
                          {row.estimatedTotalVnd}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Included / Excluded / Notes */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#2A7B76]/40 bg-[#071A14]/65 p-4">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase text-[#77B99D]">
                    <CheckCircle2 className="h-4 w-4" />
                    {toursSection.includedHeading}
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#F4F1E8]/85">
                    {activeTour.included.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[#D4A853]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#071A14]/65 p-4">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase text-[#D4A853]">
                    <XCircle className="h-4 w-4" />
                    {toursSection.excludedHeading}
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#F4F1E8]/85">
                    {activeTour.excluded.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                  {activeTour.importantNotes.length > 0 && (
                    <div className="mt-3 border-t border-white/10 pt-2.5 text-[11px] text-[#F4F1E8]/70">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#D4A853]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {toursSection.notesHeading}:
                      </span>{' '}
                      {activeTour.importantNotes.join(' ')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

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
    <section
      id="tours"
      className="relative border-t border-line bg-b-alt py-24 text-l1 transition-colors duration-200 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="font-mono-2 text-[11px] uppercase tracking-[0.22em] text-lime-adaptive">
              {toursSection.eyebrow}
            </span>
            <h2 className="mt-3 font-wdth-120 text-4xl font-medium leading-[1.02] text-l1 sm:text-6xl">
              {toursSection.title}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-l2 lg:col-span-5">{toursSection.subtitle}</p>
        </div>

        {/* 4 Tour Selector Architectural Strip (Explora divider style) */}
        <div className="mt-14 grid divide-y border-y border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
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
                className={`group flex cursor-pointer flex-col justify-between border-line p-6 text-left transition-colors duration-200 ${
                  active
                    ? 'bg-card shadow-[inset_0_3px_0_0_#C0FE04]'
                    : 'hover:bg-card/55'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono-2 text-[10px] font-bold uppercase ${
                        active ? 'bg-[#C0FE04] text-[#0F1111]' : 'border border-line text-cyan'
                      }`}
                    >
                      {tour.code}
                    </span>
                    <span className="font-mono-2 text-[10px] uppercase text-cyan">{tour.durationBadge}</span>
                  </div>
                  <h3 className="mt-4 font-wdth-120 text-xl font-medium leading-snug text-l1">
                    {tour.name}
                  </h3>
                </div>
                <div className="mt-5 border-t border-line pt-3">
                  <div className="font-mono text-xs font-semibold tabular-nums text-lime-adaptive">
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
          <div className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-line bg-card">
              <div className="relative h-56">
                <img
                  src={activeTour.heroImage.src}
                  alt={activeTour.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1111]/85 via-black/30 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-[#C0FE04] px-3 py-1 font-mono-2 text-[10px] font-bold uppercase text-[#0F1111]">
                  {activeTour.styleTag}
                </span>
              </div>

              <div className="p-6">
                <h3 className="font-wdth-120 text-2xl font-medium text-l1">{activeTour.name}</h3>
                <p className="mt-1.5 font-mono text-xs text-cyan">{activeTour.route}</p>
                <p className="mt-3 text-sm leading-relaxed text-l2">{activeTour.summary}</p>

                <div className="mt-5 space-y-2.5 border-t border-line pt-4 text-xs text-l2">
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-lime-adaptive" />
                    <span>{activeTour.departure}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Bus className="mt-0.5 h-4 w-4 shrink-0 text-lime-adaptive" />
                    <span>{activeTour.transport}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Hotel className="mt-0.5 h-4 w-4 shrink-0 text-lime-adaptive" />
                    <span>{activeTour.accommodation}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Group Cost Simulator */}
            <div className="rounded-3xl border border-[#C0FE04]/45 bg-card p-6 shadow-xl">
              <div className="flex items-center gap-2 text-lime-adaptive">
                <Calculator className="h-5 w-5" />
                <h4 className="font-wdth-120 text-xl font-medium text-l1">
                  {toursSection.calculatorTitle}
                </h4>
              </div>

              {/* Traveler Stepper */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-l2">
                    <Users className="h-4 w-4 text-lime-adaptive" />
                    {toursSection.paxLabel}
                  </span>
                  <span className="font-mono text-base font-bold tabular-nums text-lime-adaptive">
                    {paxCount}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease guests"
                    onClick={() => setPaxCount((n) => Math.max(2, n - 1))}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface-2 text-l1 hover:border-[#C0FE04]"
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
                    className="h-2 flex-1 cursor-pointer accent-[#009DFF]"
                  />
                  <button
                    type="button"
                    aria-label="Increase guests"
                    onClick={() => setPaxCount((n) => Math.min(30, n + 1))}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface-2 text-l1 hover:border-[#C0FE04]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Comfort Tier Selector */}
              <div className="mt-5">
                <span className="block text-xs font-medium text-l2">{toursSection.comfortLabel}</span>
                <div className="mt-2 space-y-2">
                  {toursSection.comfortTiers.map((tier) => {
                    const active = tier.id === tierId;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setTierId(tier.id)}
                        className={`dotted-hover w-full cursor-pointer rounded-xl border p-3 text-left transition ${
                          active
                            ? 'border-[#C0FE04] bg-[#C0FE04] text-[#0F1111]'
                            : 'border-line bg-surface-2 text-l1 hover:border-[#009DFF]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{tier.label}</span>
                          <span className={`font-mono ${active ? 'text-[#0F1111]' : 'text-cyan'}`}>
                            ×{tier.multiplier.toFixed(2)}
                          </span>
                        </div>
                        <p className={`mt-0.5 text-[11px] ${active ? 'text-[#0F1111]/75' : 'text-l2'}`}>
                          {tier.note}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Computed Totals */}
              <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-line bg-surface-2 p-4 sm:grid-cols-2">
                <div>
                  <div className="text-[11px] text-l2">{toursSection.estimatedPerPersonLabel}</div>
                  <div className="mt-1 font-mono text-sm font-bold tabular-nums text-l1">
                    {estPerPaxLabel}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-l2">
                    {toursSection.estimatedGroupLabel} ({paxCount})
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold tabular-nums text-lime-adaptive">
                    {estGroupLabel}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenPlannerWithTour(activeTour, paxCount, activeTier.label, estGroupLabel)}
                className="dotted-hover mt-5 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C0FE04] px-5 py-3 font-mono-2 text-xs font-bold uppercase tracking-wider text-[#0F1111] shadow-lg transition hover:brightness-105"
              >
                <Compass className="h-4 w-4" />
                <span>{toursSection.bookTourCta}</span>
              </button>
            </div>
          </div>

          {/* Right: Timeline + Cost Table + Advisories */}
          <div className="space-y-6 lg:col-span-7">
            {/* Itinerary Timeline Card */}
            <div className="rounded-3xl border border-line bg-card p-6 sm:p-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h4 className="font-wdth-120 text-2xl font-medium text-l1">
                  {toursSection.itineraryHeading}
                </h4>
                {distinctDays.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDayFilter('all')}
                      className={`cursor-pointer rounded-full px-3 py-1 font-mono-2 text-[10px] uppercase transition ${
                        dayFilter === 'all'
                          ? 'bg-[#C0FE04] font-bold text-[#0F1111]'
                          : 'border border-line bg-surface-2 text-l2 hover:text-l1'
                      }`}
                    >
                      {ui.all}
                    </button>
                    {distinctDays.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDayFilter(d)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-mono-2 text-[10px] uppercase transition ${
                          dayFilter === d
                            ? 'bg-[#C0FE04] font-bold text-[#0F1111]'
                            : 'border border-line bg-surface-2 text-l2 hover:text-l1'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-8 border-l border-line pl-6 space-y-7">
                {visibleItinerary.map((step, i) => (
                  <div
                    key={`${step.day}-${step.time}-${i}`}
                    className="relative border-b border-line pb-6 last:border-b-0 last:pb-0"
                  >
                    <span className="absolute -left-[29.5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#C0FE04] ring-4 ring-[var(--background-elevated)]" />
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-full bg-[#C0FE04] px-2.5 py-0.5 font-mono-2 text-[10px] font-bold uppercase text-[#0F1111]">
                        {step.day}
                      </span>
                      <span className="font-mono text-xs font-semibold text-cyan">{step.time}</span>
                    </div>
                    <h5 className="mt-2 font-wdth-120 text-xl font-medium text-l1">{step.title}</h5>
                    <p className="mt-1.5 text-xs leading-relaxed text-l2 sm:text-sm">
                      {step.description}
                    </p>
                    {step.note && (
                      <p className="mt-2 font-mono text-[11px] text-lime-adaptive">{step.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Cost Table Card */}
            <div className="overflow-hidden rounded-3xl border border-line bg-card p-6 sm:p-7">
              <h4 className="font-wdth-120 text-2xl font-medium text-l1">
                {toursSection.costHeading}
              </h4>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-line font-mono-2 text-[10px] uppercase tracking-wider text-lime-adaptive">
                      <th className="py-3 pr-3">{content.lang === 'en' ? 'Expense Item' : 'Hạng mục'}</th>
                      <th className="py-3 px-3">{content.lang === 'en' ? 'Calculation' : 'Quy cách tính'}</th>
                      <th className="py-3 pl-3 text-right">
                        {content.lang === 'en' ? 'Estimated Cost' : 'Chi phí Dự kiến'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="[&>tr]:border-b [&>tr]:border-line [&>tr:last-child]:border-b-0">
                    {activeTour.costBreakdown.map((row) => (
                      <tr key={row.item}>
                        <td className="py-3 pr-3 font-medium text-l1">
                          <div>{row.item}</div>
                          {row.notes && <div className="mt-0.5 text-[11px] text-cyan">{row.notes}</div>}
                        </td>
                        <td className="py-3 px-3 text-l2">{row.calculation}</td>
                        <td className="py-3 pl-3 text-right font-mono font-semibold tabular-nums text-lime-adaptive">
                          {row.estimatedTotalVnd}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Included / Excluded / Notes */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-surface-2 p-4">
                  <div className="flex items-center gap-1.5 font-mono-2 text-[11px] font-semibold uppercase text-cyan">
                    <CheckCircle2 className="h-4 w-4" />
                    {toursSection.includedHeading}
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-l2">
                    {activeTour.included.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[#009DFF]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-line bg-surface-2 p-4">
                  <div className="flex items-center gap-1.5 font-mono-2 text-[11px] font-semibold uppercase text-lime-adaptive">
                    <XCircle className="h-4 w-4" />
                    {toursSection.excludedHeading}
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-l2">
                    {activeTour.excluded.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                  {activeTour.importantNotes.length > 0 && (
                    <div className="mt-3 border-t border-line pt-2.5 text-[11px] text-l2">
                      <span className="inline-flex items-center gap-1 font-semibold text-lime-adaptive">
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

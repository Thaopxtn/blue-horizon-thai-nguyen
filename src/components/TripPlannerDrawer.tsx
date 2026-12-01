import React, { useEffect, useState } from 'react';
import { Check, Copy, Compass, X } from 'lucide-react';
import type { SiteContent, TourPackage } from '../data';

export interface PlannerDraft {
  tour: TourPackage;
  pax: number;
  tierLabel: string;
  estTotalVnd: string;
}

interface TripPlannerDrawerProps {
  open: boolean;
  content: SiteContent;
  draft: PlannerDraft;
  onClose: () => void;
  onJumpToContact: () => void;
}

export const TripPlannerDrawer: React.FC<TripPlannerDrawerProps> = ({
  open,
  content,
  draft,
  onClose,
  onJumpToContact,
}) => {
  const [departureDate, setDepartureDate] = useState('');
  const [pickupNote, setPickupNote] = useState(
    content.lang === 'en' ? 'Hanoi Center / My Dinh' : 'Trung tâm Hà Nội / Mỹ Đình'
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  if (!open) return null;

  const summaryText =
    content.lang === 'en'
      ? [
          `BLUE HORIZON TRAVEL — TRIP PROPOSAL (${draft.tour.code})`,
          `Itinerary: ${draft.tour.name}`,
          `Route: ${draft.tour.route}`,
          `Duration: ${draft.tour.durationBadge}`,
          `Group Size: ${draft.pax} guests`,
          `Service Tier: ${draft.tierLabel}`,
          `Estimated Total: ${draft.estTotalVnd}`,
          `Preferred Date: ${departureDate || 'To be confirmed'}`,
          `Pickup Area: ${pickupNote}`,
        ].join('\n')
      : [
          `BLUE HORIZON TRAVEL — ĐỀ XUẤT HÀNH TRÌNH (${draft.tour.code})`,
          `Tour: ${draft.tour.name}`,
          `Tuyến điểm: ${draft.tour.route}`,
          `Thời lượng: ${draft.tour.durationBadge}`,
          `Quy mô đoàn: ${draft.pax} khách`,
          `Hạng dịch vụ: ${draft.tierLabel}`,
          `Dự toán tổng: ${draft.estTotalVnd}`,
          `Ngày dự kiến: ${departureDate || 'Thỏa thuận linh hoạt'}`,
          `Điểm đón: ${pickupNote}`,
        ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1050] flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={content.ui.tripPlannerTitle}
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-line bg-card p-6 text-l1 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
            <div>
              <div className="flex items-center gap-2 font-mono-2 text-[11px] uppercase tracking-widest text-lime-adaptive">
                <Compass className="h-4 w-4" />
                <span>{draft.tour.code}</span>
              </div>
              <h3 className="mt-1 font-wdth-120 text-2xl font-medium text-l1">{content.ui.tripPlannerTitle}</h3>
              <p className="mt-1 text-xs text-l2">{content.ui.tripPlannerSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={content.ui.close}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-surface-2 text-l1 hover:border-[#C0FE04]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-2xl border border-[#C0FE04]/40 bg-surface-2 p-4">
            <h4 className="font-wdth-120 text-xl font-medium text-l1">{draft.tour.name}</h4>
            <p className="mt-1 text-xs text-cyan">{draft.tour.durationBadge}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-xs">
              <div>
                <span className="text-l2">{content.lang === 'en' ? 'Group Size' : 'Số khách'}</span>
                <div className="font-mono font-semibold text-l1">{draft.pax}</div>
              </div>
              <div>
                <span className="text-l2">{content.lang === 'en' ? 'Service Tier' : 'Hạng gói'}</span>
                <div className="font-semibold text-l1">{draft.tierLabel}</div>
              </div>
              <div className="col-span-2 pt-1">
                <span className="text-l2">{content.toursSection.estimatedGroupLabel}</span>
                <div className="font-mono text-sm font-bold text-lime-adaptive">{draft.estTotalVnd}</div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block font-mono-2 text-[10px] uppercase tracking-wider text-cyan">
                {content.aboutContact.formLabels.date}
              </label>
              <input
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-sm text-l1"
              />
            </div>

            <div>
              <label className="block font-mono-2 text-[10px] uppercase tracking-wider text-cyan">
                {content.lang === 'en' ? 'Pickup Location (Hanoi)' : 'Điểm đón tại Hà Nội'}
              </label>
              <input
                type="text"
                value={pickupNote}
                onChange={(e) => setPickupNote(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-sm text-l1"
              />
            </div>
          </div>

          <pre className="whitespace-pre-wrap rounded-2xl border border-line bg-surface-2 p-3.5 font-mono text-[11px] leading-relaxed text-l2">
            {summaryText}
          </pre>
        </div>

        <div className="mt-6 space-y-2.5 border-t border-line pt-4">
          <button
            type="button"
            onClick={handleCopy}
            className="dotted-hover flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C0FE04] px-5 py-3 font-mono-2 text-xs font-bold uppercase tracking-wider text-[#0F1111]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? content.ui.copied : content.ui.copyItinerary}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpToContact();
            }}
            className="dotted-hover flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl border border-line bg-surface-2 px-5 py-2.5 font-mono-2 text-[11px] font-semibold uppercase text-l1 hover:border-[#C0FE04]"
          >
            {content.lang === 'en' ? 'Proceed to Inquiry Form' : 'Chuyển xuống Form Gửi Yêu cầu'}
          </button>
        </div>
      </aside>
    </div>
  );
};

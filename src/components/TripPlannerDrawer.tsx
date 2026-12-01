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
      // Clipboard API fallback omitted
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
        className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#D4A853]/30 bg-[#0A221A] p-6 text-[#F7F4EB] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#D4A853]">
                <Compass className="h-4 w-4" />
                <span>{draft.tour.code}</span>
              </div>
              <h3 className="mt-1 font-display text-2xl font-semibold">{content.ui.tripPlannerTitle}</h3>
              <p className="mt-1 text-xs text-[#F4F1E8]/70">{content.ui.tripPlannerSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={content.ui.close}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-2xl border border-[#D4A853]/30 bg-[#071A14]/75 p-4">
            <h4 className="font-display text-xl font-semibold text-[#F2D28B]">{draft.tour.name}</h4>
            <p className="mt-1 text-xs text-[#77B99D]">{draft.tour.durationBadge}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-xs">
              <div>
                <span className="text-[#F4F1E8]/60">{content.lang === 'en' ? 'Group Size' : 'Số khách'}</span>
                <div className="font-mono font-semibold text-[#F7F4EB]">{draft.pax}</div>
              </div>
              <div>
                <span className="text-[#F4F1E8]/60">{content.lang === 'en' ? 'Service Tier' : 'Hạng gói'}</span>
                <div className="font-semibold text-[#F7F4EB]">{draft.tierLabel}</div>
              </div>
              <div className="col-span-2 pt-1">
                <span className="text-[#F4F1E8]/60">{content.toursSection.estimatedGroupLabel}</span>
                <div className="font-mono text-sm font-bold text-[#D4A853]">{draft.estTotalVnd}</div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#F4F1E8]/75">
                {content.aboutContact.formLabels.date}
              </label>
              <input
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071A14] px-3 py-2.5 text-sm text-[#F7F4EB]"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#F4F1E8]/75">
                {content.lang === 'en' ? 'Pickup Location (Hanoi)' : 'Điểm đón tại Hà Nội'}
              </label>
              <input
                type="text"
                value={pickupNote}
                onChange={(e) => setPickupNote(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071A14] px-3 py-2.5 text-sm text-[#F7F4EB]"
              />
            </div>
          </div>

          <pre className="whitespace-pre-wrap rounded-2xl border border-white/10 bg-[#071A14] p-3.5 font-mono text-[11px] leading-relaxed text-[#F4F1E8]/85">
            {summaryText}
          </pre>
        </div>

        <div className="mt-6 space-y-2.5 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={handleCopy}
            className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4A853] to-[#E6BE6B] px-5 py-3 text-sm font-semibold text-[#071A14]"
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
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl border border-white/20 px-5 py-2.5 text-xs font-semibold text-[#F7F4EB] hover:border-[#D4A853]"
          >
            {content.lang === 'en' ? 'Proceed to Inquiry Form' : 'Chuyển xuống Form Gửi Yêu cầu'}
          </button>
        </div>
      </aside>
    </div>
  );
};

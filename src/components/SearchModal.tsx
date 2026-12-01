import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Compass, MapPin, Search, Utensils, X } from 'lucide-react';
import { ADMIN_UNITS, type SiteContent } from '../data';

interface SearchModalProps {
  open: boolean;
  content: SiteContent;
  onClose: () => void;
  onJumpToDestination: (id: string) => void;
  onJumpToTour: (id: string) => void;
  onJumpToSection: (sectionId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  content,
  onClose,
  onJumpToDestination,
  onJumpToTour,
  onJumpToSection,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const destMatches = content.destinationsSection.items
      .filter(
        (d) =>
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.locationLabel.toLowerCase().includes(q) ||
          d.summary.toLowerCase().includes(q)
      )
      .slice(0, q ? 8 : 5);

    const tourMatches = content.toursSection.tours
      .filter((t) => !q || t.name.toLowerCase().includes(q) || t.route.toLowerCase().includes(q))
      .slice(0, 4);

    const festMatches = content.cultureSection.festivals
      .filter((f) => !q || f.name.toLowerCase().includes(q) || f.location.toLowerCase().includes(q))
      .slice(0, 4);

    const dishMatches = content.servicesSection.dishes
      .filter((dish) => !q || dish.name.toLowerCase().includes(q) || dish.description.toLowerCase().includes(q))
      .slice(0, 4);

    const unitMatches = q
      ? ADMIN_UNITS.filter((u) => u.en.toLowerCase().includes(q) || u.vi.toLowerCase().includes(q)).slice(0, 6)
      : [];

    return { destMatches, tourMatches, festMatches, dishMatches, unitMatches };
  }, [query, content]);

  if (!open) return null;

  const hasAny =
    results.destMatches.length +
      results.tourMatches.length +
      results.festMatches.length +
      results.dishMatches.length +
      results.unitMatches.length >
    0;

  return (
    <div
      className="fixed inset-0 z-[1100] flex items-start justify-center bg-black/75 px-4 pt-16 backdrop-blur-md sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label={content.ui.searchTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-line bg-card text-l1 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <Search className="h-5 w-5 text-lime-adaptive" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={content.nav.searchPlaceholder}
            className="w-full bg-transparent text-sm text-l1 placeholder:text-l3 focus:outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={content.ui.close}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-surface-2 text-l1 hover:border-[#C0FE04]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-5 overflow-y-auto p-5">
          {!hasAny && (
            <p className="py-8 text-center text-sm text-l2">{content.ui.noSearchResults}</p>
          )}

          {results.destMatches.length > 0 && (
            <div>
              <div className="mb-2 font-mono-2 text-[10px] font-semibold uppercase tracking-widest text-lime-adaptive">
                {content.lang === 'en' ? 'Destinations' : 'Điểm đến'}
              </div>
              <div className="space-y-1.5">
                {results.destMatches.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      onJumpToDestination(d.id);
                      onClose();
                    }}
                    className="dotted-hover flex w-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-2 p-2.5 text-left transition hover:border-[#C0FE04]"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-lime-adaptive" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-l1">{d.name}</div>
                      <div className="truncate text-xs text-l2">{d.locationLabel}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.tourMatches.length > 0 && (
            <div>
              <div className="mb-2 font-mono-2 text-[10px] font-semibold uppercase tracking-widest text-cyan">
                {content.lang === 'en' ? 'Tour Packages' : 'Gói Tour'}
              </div>
              <div className="space-y-1.5">
                {results.tourMatches.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      onJumpToTour(t.id);
                      onClose();
                    }}
                    className="dotted-hover flex w-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-2 p-2.5 text-left transition hover:border-[#009DFF]"
                  >
                    <Compass className="h-4 w-4 shrink-0 text-cyan" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-l1">{t.name}</div>
                      <div className="truncate font-mono text-xs text-lime-adaptive">{t.pricePerPersonLabel}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.festMatches.length > 0 && (
            <div>
              <div className="mb-2 font-mono-2 text-[10px] font-semibold uppercase tracking-widest text-lime-adaptive">
                {content.lang === 'en' ? 'Festivals' : 'Lễ hội'}
              </div>
              <div className="space-y-1.5">
                {results.festMatches.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      onJumpToSection('culture');
                      onClose();
                    }}
                    className="dotted-hover flex w-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-2 p-2.5 text-left transition hover:border-[#C0FE04]"
                  >
                    <Calendar className="h-4 w-4 shrink-0 text-lime-adaptive" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-l1">{f.name}</div>
                      <div className="truncate text-xs text-l2">{f.dateLabel}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.dishMatches.length > 0 && (
            <div>
              <div className="mb-2 font-mono-2 text-[10px] font-semibold uppercase tracking-widest text-cyan">
                {content.lang === 'en' ? 'Cuisine & Specialties' : 'Ẩm thực & Đặc sản'}
              </div>
              <div className="space-y-1.5">
                {results.dishMatches.map((dish) => (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => {
                      onJumpToSection('services');
                      onClose();
                    }}
                    className="dotted-hover flex w-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-2 p-2.5 text-left transition hover:border-[#009DFF]"
                  >
                    <Utensils className="h-4 w-4 shrink-0 text-cyan" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-l1">{dish.name}</div>
                      <div className="truncate text-xs text-l2">{dish.areaLabel}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.unitMatches.length > 0 && (
            <div>
              <div className="mb-2 font-mono-2 text-[10px] font-semibold uppercase tracking-widest text-lime-adaptive">
                {content.lang === 'en' ? '92 Administrative Units' : '92 Xã & Phường Mới'}
              </div>
              <div className="flex flex-wrap gap-2">
                {results.unitMatches.map((u) => (
                  <button
                    key={u.en}
                    type="button"
                    onClick={() => {
                      onJumpToSection('overview');
                      onClose();
                    }}
                    className="cursor-pointer rounded-full border border-line bg-surface-2 px-3 py-1 text-xs text-l1 hover:border-[#C0FE04]"
                  >
                    {content.lang === 'en' ? u.en : u.vi}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

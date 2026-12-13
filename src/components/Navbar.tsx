import React, { useEffect, useState } from 'react';
import { Compass, Menu, Search, X } from 'lucide-react';
import type { Language, SiteContent } from '../data';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  content: SiteContent;
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onOpenSearch: () => void;
  onOpenPlanner: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  content,
  lang,
  onToggleLang,
  onOpenSearch,
  onOpenPlanner,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, Math.round((y / docHeight) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#071A14]/88 py-2.5 shadow-xl shadow-black/25 backdrop-blur-xl border-b border-white/10'
          : 'bg-gradient-to-b from-[#071A14]/85 via-[#071A14]/45 to-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="group flex min-w-0 shrink cursor-pointer items-center gap-2 rounded-xl focus-visible:outline-none sm:shrink-0 sm:gap-3"
        >
          <BrandLogo size={36} className="shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10" />
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-display text-base font-semibold tracking-wide text-[#F7F4EB] sm:text-xl">
              {content.nav.brandName}
            </span>
            <span className="block truncate font-mono text-[9px] uppercase tracking-[0.12em] text-[#D4A853] sm:text-[10px] sm:tracking-[0.2em]">
              {content.nav.brandTagline}
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary navigation">
          {content.nav.links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => jumpTo(link.id)}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium text-[#F4F1E8]/85 transition-colors hover:bg-white/10 hover:text-[#D4A853]"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={content.nav.searchPlaceholder}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/5 text-xs font-medium text-[#F4F1E8]/85 transition hover:border-[#D4A853]/60 hover:bg-white/10 sm:h-10 sm:w-auto sm:px-3"
          >
            <Search className="h-4 w-4 shrink-0 text-[#D4A853]" />
            <span className="hidden xl:inline">{lang === 'en' ? 'Search' : 'Tìm'}</span>
            <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/65 2xl:inline">
              Ctrl K
            </kbd>
          </button>

          {/* Language Toggle EN / VI */}
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center rounded-full border border-[#D4A853]/35 bg-[#0B241B]/90 p-0.5"
          >
            {(['en', 'vi'] as Language[]).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onToggleLang(code)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-full px-2 py-1 font-mono text-[11px] font-semibold uppercase transition sm:px-2.5 sm:py-1.5 sm:text-xs ${
                    active
                      ? 'bg-[#D4A853] text-[#071A14] shadow-sm'
                      : 'text-[#F4F1E8]/75 hover:text-[#F4F1E8]'
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenPlanner}
            className="hidden shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#D4A853] to-[#E6BE6B] px-4 py-2 text-xs font-semibold text-[#071A14] shadow-md shadow-[#D4A853]/20 transition hover:brightness-105 sm:inline-flex"
          >
            <Compass className="h-4 w-4 shrink-0" />
            <span>{content.nav.planTripCta}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#F4F1E8] sm:h-10 sm:w-10 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Reading Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/5">
        <div
          className="h-full bg-gradient-to-r from-[#2A7B76] via-[#D4A853] to-[#F2D28B] transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Mobile Nav Sheet */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#071A14]/98 px-4 py-5 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1.5">
            {content.nav.links.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => jumpTo(link.id)}
                className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-left text-base font-medium text-[#F4F1E8] transition hover:bg-white/10 hover:text-[#D4A853]"
              >
                <span>{link.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPlanner();
              }}
              className="mt-2 flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D4A853] px-4 py-3 text-sm font-semibold text-[#071A14]"
            >
              <Compass className="h-4 w-4" />
              <span>{content.nav.planTripCta}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

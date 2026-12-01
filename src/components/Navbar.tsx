import React, { useEffect, useState } from 'react';
import { Compass, Menu, Search, X } from 'lucide-react';
import type { Language, SiteContent } from '../data';
import { BrandLogo } from './BrandLogo';
import { TextScramble } from './TextScramble';

export type ThemeMode = 'night' | 'mist';

interface NavbarProps {
  content: SiteContent;
  lang: Language;
  themeMode: ThemeMode;
  soundPlaying: boolean;
  onToggleLang: (lang: Language) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onOpenSearch: () => void;
  onOpenPlanner: () => void;
}

const SOUND_FRAMES = ['-', '/', '|', '\\'];

export const Navbar: React.FC<NavbarProps> = ({
  content,
  lang,
  themeMode,
  soundPlaying,
  onToggleLang,
  onToggleTheme,
  onToggleSound,
  onOpenSearch,
  onOpenPlanner,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [spinIdx, setSpinIdx] = useState(0);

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

  useEffect(() => {
    if (!soundPlaying) return;
    const id = window.setInterval(() => {
      setSpinIdx((i) => (i + 1) % SOUND_FRAMES.length);
    }, 220);
    return () => window.clearInterval(id);
  }, [soundPlaying]);

  const jumpTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#05140F]/90 py-2.5 shadow-xl shadow-black/25 backdrop-blur-xl'
          : 'bg-gradient-to-b from-[#041129]/85 via-[#071A14]/45 to-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="dotted-hover group flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-0.5 focus-visible:outline-none"
        >
          <BrandLogo size={40} className="shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="whitespace-nowrap leading-tight">
            <span className="block font-display text-lg font-semibold tracking-wide text-[#F7F4EB] sm:text-xl">
              <TextScramble text={content.nav.brandName} triggerOnView={false} />
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-[#C0FE04]">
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
              className="dotted-hover shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F4F1E8]/85 transition-colors hover:text-[#C0FE04]"
            >
              <TextScramble text={link.label} triggerOnView={false} />
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* THEME[N|M] Switcher */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Theme mode ${themeMode}`}
            className="dotted-hover hidden h-9 shrink-0 cursor-pointer items-center rounded-lg border border-white/15 bg-white/5 px-2.5 font-mono text-[11px] uppercase text-[#F4F1E8] transition hover:text-[#C0FE04] sm:inline-flex"
          >
            <TextScramble
              key={themeMode}
              text={`THEME[${themeMode === 'night' ? 'N' : 'M'}]`}
              triggerOnView={false}
            />
          </button>

          {/* SOUND[-|·] Web Audio Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundPlaying}
            aria-label={soundPlaying ? 'Sound playing, click to pause' : 'Sound paused, click to play'}
            className="dotted-hover hidden h-9 shrink-0 cursor-pointer items-center rounded-lg border border-white/15 bg-white/5 px-2.5 font-mono text-[11px] uppercase text-[#F4F1E8] transition hover:text-[#C0FE04] md:inline-flex"
          >
            <span>
              SOUND[
              <span className={soundPlaying ? 'text-[#C0FE04]' : 'text-white/50'}>
                {soundPlaying ? SOUND_FRAMES[spinIdx] : '·'}
              </span>
              ]
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={content.nav.searchPlaceholder}
            className="dotted-hover flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-2.5 font-mono text-[11px] text-[#F4F1E8]/85 transition hover:text-[#C0FE04]"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[#C0FE04]" />
            <span className="hidden 2xl:inline">{lang === 'en' ? 'SEARCH' : 'TÌM'}</span>
          </button>

          {/* Language Toggle EN / VI */}
          <div
            role="group"
            aria-label="Language switcher"
            className="flex shrink-0 items-center rounded-full border border-[#C0FE04]/40 bg-[#0B241B]/90 p-0.5"
          >
            {(['en', 'vi'] as Language[]).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onToggleLang(code)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-full px-2 py-1 font-mono text-[11px] font-semibold uppercase transition ${
                    active
                      ? 'bg-[#C0FE04] text-[#071A14] shadow-sm'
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
            className="hidden shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#D4A853] to-[#E6BE6B] px-3.5 py-2 text-xs font-semibold text-[#071A14] shadow-md shadow-[#D4A853]/20 transition hover:brightness-105 sm:inline-flex"
          >
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span>{content.nav.planTripCta}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#F4F1E8] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Reading Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/5">
        <div
          className="h-full bg-gradient-to-r from-[#C0FE04] via-[#D4A853] to-[#38bdf8] transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Mobile Nav Sheet */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#05140F]/98 px-4 py-5 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1.5">
            {content.nav.links.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => jumpTo(link.id)}
                className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-left font-mono text-sm uppercase text-[#F4F1E8] transition hover:bg-white/10 hover:text-[#C0FE04]"
              >
                <span>{link.label}</span>
              </button>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                className="min-h-[42px] cursor-pointer rounded-xl border border-white/15 bg-white/5 font-mono text-xs text-[#F4F1E8]"
              >
                THEME[{themeMode === 'night' ? 'N' : 'M'}]
              </button>
              <button
                type="button"
                onClick={onToggleSound}
                className="min-h-[42px] cursor-pointer rounded-xl border border-white/15 bg-white/5 font-mono text-xs text-[#C0FE04]"
              >
                SOUND[{soundPlaying ? 'ON' : 'OFF'}]
              </button>
            </div>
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

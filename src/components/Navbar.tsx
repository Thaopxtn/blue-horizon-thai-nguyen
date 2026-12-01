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

const SOUND_FRAMES = ['|', '/', '-', '\\'];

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
  const isDark = themeMode === 'night';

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
    }, 120);
    return () => window.clearInterval(id);
  }, [soundPlaying]);

  const jumpTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[900] transition-all duration-300 ${
        scrolled
          ? isDark
            ? 'border-b border-white/10 bg-[#0F1111]/90 py-2.5 shadow-xl shadow-black/40 backdrop-blur-xl'
            : 'border-b border-black/10 bg-[#FBFAF4]/90 py-2.5 shadow-xl shadow-black/10 backdrop-blur-xl'
          : 'bg-transparent py-4'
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
          <BrandLogo size={38} className="shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="whitespace-nowrap leading-tight">
            <span className={`block font-wdth-120 text-base font-medium tracking-tight sm:text-lg ${isDark ? 'text-white' : 'text-[#0F1111]'}`}>
              <TextScramble text={content.nav.brandName} triggerOnView={false} />
            </span>
            <span className={`block font-mono-2 text-[9px] uppercase tracking-[0.2em] ${isDark ? 'text-[#C0FE04]' : 'text-[#0077BC]'}`}>
              {content.nav.brandTagline}
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {content.nav.links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => jumpTo(link.id)}
              className={`dotted-link shrink-0 cursor-pointer whitespace-nowrap px-2.5 py-1.5 font-mono-2 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                isDark ? 'text-white/75 hover:text-[#C0FE04]' : 'text-[#0F1111]/75 hover:text-[#0077BC]'
              }`}
            >
              <TextScramble text={link.label} triggerOnView={false} />
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* THEME[D|L] Switcher */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Theme mode ${isDark ? 'Dark' : 'Light'}`}
            className={`dotted-hover hidden h-8 shrink-0 cursor-pointer items-center rounded-lg border px-2.5 font-mono-2 text-[10px] uppercase tracking-wider transition sm:inline-flex ${
              isDark
                ? 'border-white/15 bg-[#191B1B]/80 text-white hover:border-[#C0FE04] hover:text-[#C0FE04]'
                : 'border-black/15 bg-[#EFEDE7]/90 text-[#0F1111] hover:border-[#009DFF] hover:text-[#0077BC]'
            }`}
          >
            <TextScramble
              key={themeMode}
              text={`THEME[${isDark ? 'D' : 'L'}]`}
              triggerOnView={false}
            />
          </button>

          {/* SOUND[|] Web Audio / BGM Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundPlaying}
            aria-label={soundPlaying ? 'Sound playing, click or press S to pause' : 'Sound paused, click or press S to play'}
            className={`dotted-hover hidden h-8 shrink-0 cursor-pointer items-center rounded-lg border px-2.5 font-mono-2 text-[10px] uppercase tracking-wider transition md:inline-flex ${
              isDark
                ? 'border-white/15 bg-[#191B1B]/80 text-white hover:border-[#C0FE04] hover:text-[#C0FE04]'
                : 'border-black/15 bg-[#EFEDE7]/90 text-[#0F1111] hover:border-[#009DFF] hover:text-[#0077BC]'
            }`}
          >
            <span>
              SOUND[
              <span className={soundPlaying ? 'text-[#C0FE04]' : isDark ? 'text-white/45' : 'text-black/45'}>
                {soundPlaying ? SOUND_FRAMES[spinIdx] : '·'}
              </span>
              ]
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={content.nav.searchPlaceholder}
            className={`dotted-hover flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 font-mono-2 text-[10px] uppercase tracking-wider transition ${
              isDark
                ? 'border-white/15 bg-[#191B1B]/80 text-white/85 hover:border-[#C0FE04] hover:text-[#C0FE04]'
                : 'border-black/15 bg-[#EFEDE7]/90 text-[#0F1111]/85 hover:border-[#009DFF] hover:text-[#0077BC]'
            }`}
          >
            <Search className="h-3 w-3 shrink-0 text-[#C0FE04]" />
            <span className="hidden 2xl:inline">{lang === 'en' ? 'SEARCH' : 'TÌM'}</span>
          </button>

          {/* Language Toggle EN / VI */}
          <div
            role="group"
            aria-label="Language switcher"
            className={`flex shrink-0 items-center rounded-full border p-0.5 ${
              isDark ? 'border-[#C0FE04]/40 bg-[#191B1B]/90' : 'border-black/20 bg-[#EFEDE7]'
            }`}
          >
            {(['en', 'vi'] as Language[]).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onToggleLang(code)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-full px-2 py-0.5 font-mono-2 text-[10px] font-semibold uppercase transition ${
                    active
                      ? 'bg-[#C0FE04] text-[#0F1111] shadow-sm'
                      : isDark
                        ? 'text-white/70 hover:text-white'
                        : 'text-[#0F1111]/70 hover:text-[#0F1111]'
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
            className="hidden shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#C0FE04] px-3.5 py-1.5 font-mono-2 text-[10px] font-bold uppercase tracking-wider text-[#0F1111] shadow-md shadow-[#C0FE04]/15 transition hover:brightness-105 sm:inline-flex"
          >
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span>{content.nav.planTripCta}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border lg:hidden ${
              isDark ? 'border-white/15 bg-white/5 text-white' : 'border-black/15 bg-black/5 text-[#0F1111]'
            }`}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Scroll telemetry bar */}
      <div className={`h-[2px] w-full ${isDark ? 'bg-white/5' : 'bg-black/5'}`}>
        <div
          className="h-full bg-gradient-to-r from-[#009DFF] via-[#64C3FF] to-[#C0FE04] transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className={`border-b px-4 py-4 backdrop-blur-xl lg:hidden ${
            isDark
              ? 'border-white/10 bg-[#0F1111]/95 text-white'
              : 'border-black/10 bg-[#FBFAF4]/95 text-[#0F1111]'
          }`}
        >
          <div className="flex flex-col gap-1.5">
            {content.nav.links.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => jumpTo(link.id)}
                className={`rounded-xl px-4 py-2.5 text-left font-mono-2 text-xs uppercase tracking-wider transition ${
                  isDark ? 'text-white/90 hover:bg-white/5 hover:text-[#C0FE04]' : 'text-[#0F1111]/90 hover:bg-black/5 hover:text-[#0077BC]'
                }`}
              >
                {link.label}
              </button>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                className={`rounded-xl border px-3 py-2 font-mono-2 text-[11px] uppercase ${
                  isDark ? 'border-white/15 bg-white/5' : 'border-black/15 bg-black/5'
                }`}
              >
                THEME[{isDark ? 'D' : 'L'}]
              </button>
              <button
                type="button"
                onClick={onToggleSound}
                className={`rounded-xl border px-3 py-2 font-mono-2 text-[11px] uppercase ${
                  isDark ? 'border-white/15 bg-white/5' : 'border-black/15 bg-black/5'
                }`}
              >
                SOUND[{soundPlaying ? SOUND_FRAMES[spinIdx] : '·'}]
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPlanner();
              }}
              className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#C0FE04] px-4 py-3 font-mono-2 text-xs font-bold uppercase text-[#0F1111]"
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

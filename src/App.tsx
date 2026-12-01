import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { getSiteContent, type Language, type MediaAsset, type TourPackage } from './data';
import { Navbar, type ThemeMode } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SvgRouteSignature } from './components/SvgRouteSignature';
import { OverviewSection } from './components/OverviewSection';
import { DestinationsSection } from './components/DestinationsSection';
import { CultureSection } from './components/CultureSection';
import { WarpTunnelSection } from './components/WarpTunnelSection';
import { ToursSection } from './components/ToursSection';
import { ServicesSection } from './components/ServicesSection';
import { AboutContactSection } from './components/AboutContactSection';
import { Footer } from './components/Footer';
import { PhotoLightbox } from './components/PhotoLightbox';
import { SearchModal } from './components/SearchModal';
import { TripPlannerDrawer, type PlannerDraft } from './components/TripPlannerDrawer';
import { ArchitecturalHud } from './components/ArchitecturalHud';
import { soundEngine } from './utils/soundEngine';

export const App: React.FC = () => {
  const [lang, setLang] = useState<Language>(() => {
    const saved = window.localStorage.getItem('bh-lang');
    return saved === 'vi' ? 'vi' : 'en';
  });

  const [themeMode, setThemeMode] = useState<ThemeMode>('night');
  const [soundPlaying, setSoundPlaying] = useState(false);

  const content = getSiteContent(lang);

  const [selectedDestinationId, setSelectedDestinationId] = useState<string | null>(null);
  const [selectedTourId, setSelectedTourId] = useState<string>('tour-2d1n');
  const [searchOpen, setSearchOpen] = useState(false);

  const [lightboxImages, setLightboxImages] = useState<MediaAsset[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const defaultTour =
    content.toursSection.tours.find((t) => t.id === selectedTourId) ?? content.toursSection.tours[0];

  const [plannerOpen, setPlannerOpen] = useState(false);
  const [plannerDraft, setPlannerDraft] = useState<PlannerDraft>({
    tour: defaultTour,
    pax: 15,
    tierLabel: content.toursSection.comfortTiers[0].label,
    estTotalVnd: defaultTour.pricePerPersonLabel,
  });

  // Lenis buttery smooth scroll setup
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem('bh-lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'night');
    document.documentElement.classList.toggle('light', themeMode === 'mist');
  }, [themeMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)
      ) {
        return;
      }
      if (e.key.toLowerCase() === 's') {
        const next = soundEngine.toggle();
        setSoundPlaying(next);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleTheme = () => {
    setThemeMode((prev) => (prev === 'night' ? 'mist' : 'night'));
  };

  const handleToggleSound = () => {
    const next = soundEngine.toggle();
    setSoundPlaying(next);
  };

  const handleOpenLightbox = (images: MediaAsset[], index: number) => {
    setLightboxImages(images);
    setLightboxIndex(index);
  };

  const handleOpenPlannerWithTour = (
    tour: TourPackage,
    pax: number,
    tierLabel: string,
    estTotalVnd: string
  ) => {
    setPlannerDraft({ tour, pax, tierLabel, estTotalVnd });
    setPlannerOpen(true);
  };

  const handleJumpToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpToDestination = (id: string) => {
    setSelectedDestinationId(id);
    handleJumpToSection('destinations');
  };

  const handleJumpToTour = (id: string) => {
    setSelectedTourId(id);
    handleJumpToSection('tours');
  };

  return (
    <div
      className={`min-h-dvh transition-colors duration-500 ${
        themeMode === 'mist' ? 'bg-[#FBFAF4] text-[#0F1111]' : 'bg-[#0F1111] text-white'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-xl focus:bg-[#C0FE04] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0F1111]"
      >
        {lang === 'en' ? 'Skip to main content' : 'Chuyển tới nội dung chính'}
      </a>

      <ArchitecturalHud lang={lang} themeMode={themeMode} />

      <Navbar
        content={content}
        lang={lang}
        themeMode={themeMode}
        soundPlaying={soundPlaying}
        onToggleLang={setLang}
        onToggleTheme={handleToggleTheme}
        onToggleSound={handleToggleSound}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenPlanner={() => {
          const active =
            content.toursSection.tours.find((t) => t.id === selectedTourId) ??
            content.toursSection.tours[0];
          handleOpenPlannerWithTour(
            active,
            15,
            content.toursSection.comfortTiers[0].label,
            active.pricePerPersonLabel
          );
        }}
      />

      <main id="main-content">
        <HeroSection content={content} themeMode={themeMode} />
        <SvgRouteSignature lang={lang} themeMode={themeMode} />
        <OverviewSection content={content} onOpenLightbox={handleOpenLightbox} />
        <DestinationsSection
          content={content}
          selectedDestinationId={selectedDestinationId}
          onSelectDestination={setSelectedDestinationId}
          onOpenLightbox={handleOpenLightbox}
        />
        <CultureSection content={content} onOpenLightbox={handleOpenLightbox} />
        <WarpTunnelSection lang={lang} />
        <ToursSection
          content={content}
          selectedTourId={selectedTourId}
          onSelectTourId={setSelectedTourId}
          onOpenPlannerWithTour={handleOpenPlannerWithTour}
        />
        <ServicesSection content={content} onOpenLightbox={handleOpenLightbox} />
        <AboutContactSection content={content} />
      </main>

      <Footer content={content} lang={lang} onToggleLang={setLang} />

      <PhotoLightbox
        images={lightboxImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />

      <SearchModal
        open={searchOpen}
        content={content}
        onClose={() => setSearchOpen(false)}
        onJumpToDestination={handleJumpToDestination}
        onJumpToTour={handleJumpToTour}
        onJumpToSection={handleJumpToSection}
      />

      <TripPlannerDrawer
        open={plannerOpen}
        content={content}
        draft={plannerDraft}
        onClose={() => setPlannerOpen(false)}
        onJumpToContact={() => handleJumpToSection('contact')}
      />
    </div>
  );
};

export default App;

import React, { useEffect, useState } from 'react';
import { getSiteContent, type Language, type MediaAsset, type TourPackage } from './data';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { OverviewSection } from './components/OverviewSection';
import { DestinationsSection } from './components/DestinationsSection';
import { CultureSection } from './components/CultureSection';
import { ToursSection } from './components/ToursSection';
import { ServicesSection } from './components/ServicesSection';
import { AboutContactSection } from './components/AboutContactSection';
import { Footer } from './components/Footer';
import { PhotoLightbox } from './components/PhotoLightbox';
import { SearchModal } from './components/SearchModal';
import { TripPlannerDrawer, type PlannerDraft } from './components/TripPlannerDrawer';

export const App: React.FC = () => {
  const [lang, setLang] = useState<Language>(() => {
    const saved = window.localStorage.getItem('bh-lang');
    return saved === 'vi' ? 'vi' : 'en';
  });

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

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem('bh-lang', lang);
  }, [lang]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
    <div className="min-h-dvh bg-[#071A14]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-xl focus:bg-[#D4A853] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#071A14]"
      >
        {lang === 'en' ? 'Skip to main content' : 'Chuyển tới nội dung chính'}
      </a>

      <Navbar
        content={content}
        lang={lang}
        onToggleLang={setLang}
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
        <HeroSection content={content} />
        <OverviewSection content={content} onOpenLightbox={handleOpenLightbox} />
        <DestinationsSection
          content={content}
          selectedDestinationId={selectedDestinationId}
          onSelectDestination={setSelectedDestinationId}
          onOpenLightbox={handleOpenLightbox}
        />
        <CultureSection content={content} onOpenLightbox={handleOpenLightbox} />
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

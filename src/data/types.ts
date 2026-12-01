export type Language = 'en' | 'vi';

export interface MediaAsset {
  src: string;
  caption: string;
  credit?: string;
}

export interface DestinationItem {
  id: string;
  order: number;
  name: string;
  subtitle: string;
  region: 'city' | 'nuicoc-tancuong' | 'dinhhoa' | 'vonhai' | 'babe';
  category: 'nature' | 'tea-culture' | 'spiritual' | 'adventure';
  locationLabel: string;
  distanceNote: string;
  coordinates: [number, number];
  openingHours: string;
  entryFee: string;
  bestTime: string;
  summary: string;
  story: string[];
  highlights: string[];
  tips: string[];
  mapUrl?: string;
  portalUrl?: string;
  heroImage: MediaAsset;
  gallery: MediaAsset[];
}

export interface HistoryEra {
  id: string;
  period: string;
  title: string;
  summary: string;
  image?: MediaAsset;
}

export interface SeasonInfo {
  id: 'spring' | 'summer' | 'autumn' | 'winter';
  name: string;
  months: string;
  tempRange: string;
  mood: string;
  description: string;
  bestFor: string[];
  advice: string;
  image: MediaAsset;
}

export interface FestivalItem {
  id: string;
  name: string;
  dateLabel: string;
  lunarOrSolar: 'lunar' | 'solar';
  location: string;
  heritageStatus?: string;
  featured?: boolean;
  summary: string;
  activities: string[];
  image: MediaAsset;
}

export interface TourActivityRow {
  day: string;
  time: string;
  title: string;
  description: string;
  note?: string;
}

export interface TourCostRow {
  item: string;
  calculation: string;
  estimatedTotalVnd: string;
  minPerPaxVnd?: number;
  maxPerPaxVnd?: number;
  notes?: string;
}

export interface TourPackage {
  id: string;
  code: string;
  durationBadge: string;
  days: number;
  nights: number;
  name: string;
  route: string;
  departure: string;
  groupSizeNote: string;
  transport: string;
  accommodation: string;
  styleTag: string;
  pricePerPersonLabel: string;
  minPerPersonVnd: number;
  maxPerPersonVnd: number;
  heroImage: MediaAsset;
  summary: string;
  highlights: string[];
  itinerary: TourActivityRow[];
  costBreakdown: TourCostRow[];
  included: string[];
  excluded: string[];
  importantNotes: string[];
}

export interface AccommodationItem {
  id: string;
  name: string;
  area: 'city' | 'nuicoc' | 'dinhhoa';
  areaLabel: string;
  rating: string;
  priceRange: string;
  address: string;
  hotline: string;
  summary: string;
  amenities: string[];
  link?: string;
  images: MediaAsset[];
}

export interface RestaurantItem {
  id: string;
  name: string;
  area: 'city' | 'nuicoc' | 'dinhhoa';
  areaLabel: string;
  address: string;
  phone?: string;
  highlights: string;
  link?: string;
  image: MediaAsset;
}

export interface DishItem {
  id: string;
  name: string;
  areaLabel: string;
  description: string;
  servingTip: string;
  image: MediaAsset;
}

export interface TransportOption {
  id: string;
  operator: string;
  type: string;
  routes: string[];
  travelTime: string;
  ticketPrice: string;
  hotline: string;
  link?: string;
  images: MediaAsset[];
}

export interface HealthSecurityZone {
  zone: string;
  hospitalName: string;
  hospitalAddress: string;
  hospitalPhone: string;
  hospitalRate: string;
  hospitalServices: string;
  hospitalLink?: string;
  hospitalImage?: MediaAsset;
  securityAddress: string;
  securityPhone: string;
  securityNotes: string;
  securityImage?: MediaAsset;
}

export interface SouvenirItem {
  id: string;
  name: string;
  category: 'specialty' | 'craft' | 'fengshui';
  priceRange: string;
  description: string;
  whereToBuy: string;
  image: MediaAsset;
}

export interface EntertainmentSpot {
  id: string;
  name: string;
  category: 'urban' | 'trekking';
  address: string;
  fee: string;
  hours: string;
  description: string;
  mapUrl?: string;
  images: MediaAsset[];
}

export interface VisitorRightPillar {
  number: string;
  title: string;
  description: string;
}

export interface SiteContent {
  lang: Language;
  nav: {
    brandName: string;
    brandTagline: string;
    links: { id: string; label: string }[];
    searchPlaceholder: string;
    planTripCta: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    scrollHint: string;
    stats: { value: string; label: string }[];
  };
  overview: {
    eyebrow: string;
    title: string;
    lead: string;
    sublead: string;
    keyMetrics: { value: string; unit: string; label: string; detail: string }[];
    geographyTitle: string;
    geographyDesc: string;
    borders: { direction: string; neighbor: string }[];
    adminUnitsTitle: string;
    adminUnitsDesc: string;
    adminUnitsSearchPlaceholder: string;
    historyTitle: string;
    historySubtitle: string;
    historyEras: HistoryEra[];
    topographyTitle: string;
    topographyItems: { title: string; text: string }[];
    climateTitle: string;
    climateSubtitle: string;
    climateMetrics: { label: string; value: string }[];
    seasons: SeasonInfo[];
    economyTitle: string;
    economyDesc: string;
    economySectors: { label: string; percentage: number; detail: string }[];
    populationTitle: string;
    populationDesc: string;
    ethnicGroups: string[];
  };
  destinationsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    regionFilters: { id: string; label: string }[];
    categoryFilters: { id: string; label: string }[];
    viewDetailsLabel: string;
    mapTitle: string;
    mapHint: string;
    items: DestinationItem[];
  };
  cultureSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    pillars: { id: string; title: string; subtitle: string; body: string; badge?: string; image: MediaAsset }[];
    ethnicDishesTitle: string;
    ethnicDishes: { name: string; desc: string }[];
    festivalsTitle: string;
    festivalsSubtitle: string;
    festivals: FestivalItem[];
  };
  toursSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    calculatorTitle: string;
    paxLabel: string;
    comfortLabel: string;
    comfortTiers: { id: 'standard' | 'boutique' | 'luxury'; label: string; multiplier: number; note: string }[];
    estimatedPerPersonLabel: string;
    estimatedGroupLabel: string;
    bookTourCta: string;
    itineraryHeading: string;
    costHeading: string;
    includedHeading: string;
    excludedHeading: string;
    notesHeading: string;
    tours: TourPackage[];
  };
  servicesSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    tabs: { id: 'stay' | 'dining' | 'transport' | 'entertainment' | 'safety' | 'souvenirs'; label: string }[];
    accommodations: AccommodationItem[];
    restaurants: RestaurantItem[];
    dishes: DishItem[];
    transportOptions: TransportOption[];
    localTransportNote: string;
    entertainmentSpots: EntertainmentSpot[];
    emergencyNumbers: { code: string; label: string }[];
    healthSecurityZones: HealthSecurityZone[];
    souvenirStoreInfo: {
      name: string;
      address: string;
      onlineNote: string;
      extraNote: string;
    };
    souvenirs: SouvenirItem[];
  };
  aboutContact: {
    eyebrow: string;
    title: string;
    manifestoTitle: string;
    manifestoParagraphs: string[];
    values: { title: string; desc: string }[];
    rightsTitle: string;
    rightsSubtitle: string;
    rights: VisitorRightPillar[];
    contactTitle: string;
    contactSubtitle: string;
    officeAddress: string;
    conciergeHours: string;
    conciergePhone: string;
    conciergeEmail: string;
    formLabels: {
      name: string;
      email: string;
      tour: string;
      guests: string;
      date: string;
      notes: string;
      submit: string;
      successTitle: string;
      successBody: string;
    };
    footerTagline: string;
    footerCopyright: string;
  };
  ui: {
    close: string;
    openMap: string;
    officialPortal: string;
    openingHours: string;
    entryFee: string;
    bestTime: string;
    visitorTips: string;
    highlights: string;
    photoGallery: string;
    searchTitle: string;
    noSearchResults: string;
    copyItinerary: string;
    copied: string;
    tripPlannerTitle: string;
    tripPlannerSubtitle: string;
    all: string;
    dayLabel: string;
  };
}

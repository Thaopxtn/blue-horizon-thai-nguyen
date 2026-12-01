import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Camera,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import type { DestinationItem, MediaAsset, SiteContent } from '../data';
import { WorkMeshCanvas, type WorkLayerEntry } from './WorkMeshCanvas';

interface DestinationsSectionProps {
  content: SiteContent;
  selectedDestinationId: string | null;
  onSelectDestination: (id: string | null) => void;
  onOpenLightbox: (images: MediaAsset[], index: number) => void;
}

export const DestinationsSection: React.FC<DestinationsSectionProps> = ({
  content,
  selectedDestinationId,
  onSelectDestination,
  onOpenLightbox,
}) => {
  const { destinationsSection, ui } = content;
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [mapStyle, setMapStyle] = useState<'topo' | 'satellite' | 'street'>('topo');
  const [focusedPinId, setFocusedPinId] = useState<string>(destinationsSection.items[2].id); // Nui Coc or Tan Cuong spotlight

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const gridRef = useRef<HTMLDivElement | null>(null);
  const workLayersRef = useRef<Map<string, WorkLayerEntry>>(new Map());
  const [workVersion, setWorkVersion] = useState(0);

  const filteredDestinations = useMemo(() => {
    return destinationsSection.items.filter((item) => {
      if (regionFilter !== 'all' && item.region !== regionFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [destinationsSection.items, regionFilter, categoryFilter]);

  useEffect(() => {
    setWorkVersion((v) => v + 1);
  }, [filteredDestinations]);

  const activeModalItem: DestinationItem | null = useMemo(() => {
    if (!selectedDestinationId) return null;
    return destinationsSection.items.find((d) => d.id === selectedDestinationId) ?? null;
  }, [selectedDestinationId, destinationsSection.items]);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [21.92, 105.76],
      zoom: 9,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    const group = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = group;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Switch basemap layer cleanly without recreating map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const urlMap = {
      topo: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      street: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    };
    const attrMap = {
      topo: 'Tiles &copy; Esri',
      satellite: 'Imagery &copy; Esri',
      street: '&copy; OpenStreetMap contributors',
    };
    tileLayerRef.current = L.tileLayer(urlMap[mapStyle], {
      attribution: attrMap[mapStyle],
      maxZoom: 18,
    }).addTo(map);
  }, [mapStyle]);

  // Update markers whenever filters or language change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    filteredDestinations.forEach((dest) => {
      const isFocused = dest.id === focusedPinId;
      const icon = L.divIcon({
        className: 'bh-pin-marker',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:${isFocused ? 36 : 30}px;height:${
          isFocused ? 36 : 30
        }px;border-radius:9999px;background:${isFocused ? '#D4A853' : '#0F2D23'};color:${
          isFocused ? '#071A14' : '#F7F4EB'
        };border:2px solid #D4A853;font-family:'JetBrains Mono',monospace;font-weight:700;font-size:12px;box-shadow:0 6px 16px rgba(0,0,0,0.45);cursor:pointer;transition:transform 0.2s;">${dest.order}</div>`,
        iconSize: [isFocused ? 36 : 30, isFocused ? 36 : 30],
        iconAnchor: [isFocused ? 18 : 15, isFocused ? 18 : 15],
      });

      const marker = L.marker(dest.coordinates, { icon });
      marker.on('click', () => {
        setFocusedPinId(dest.id);
      });
      marker.bindPopup(
        `<div style="min-width:190px;padding:4px;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#D4A853;">#${dest.order} · ${dest.locationLabel}</div>
          <div style="font-size:15px;font-weight:600;margin-top:4px;color:#F7F4EB;">${dest.name}</div>
          <div style="font-size:12px;color:rgba(244,241,232,0.8);margin-top:4px;">${dest.entryFee}</div>
        </div>`
      );
      marker.addTo(layer);
    });
  }, [filteredDestinations, focusedPinId]);

  const handleFocusPin = (dest: DestinationItem) => {
    setFocusedPinId(dest.id);
    mapInstanceRef.current?.flyTo(dest.coordinates, 11, { duration: 0.7 });
  };

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedDestinationId) onSelectDestination(null);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [selectedDestinationId, onSelectDestination]);

  const focusedDest =
    filteredDestinations.find((d) => d.id === focusedPinId) ??
    filteredDestinations[0] ??
    destinationsSection.items[0];

  return (
    <section id="destinations" className="topo-surface relative py-20 text-[#F7F4EB] sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A853]">
            {destinationsSection.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-5xl">
            {destinationsSection.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#F4F1E8]/80">{destinationsSection.subtitle}</p>
        </div>

        {/* Region & Category Filter Bar */}
        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#071A14]/70 p-4 backdrop-blur-md">
          <div className="flex flex-wrap gap-2">
            {destinationsSection.regionFilters.map((rf) => {
              const active = regionFilter === rf.id;
              return (
                <button
                  key={rf.id}
                  type="button"
                  onClick={() => setRegionFilter(rf.id)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-[#D4A853] text-[#071A14] font-semibold'
                      : 'bg-white/6 text-[#F4F1E8]/85 hover:bg-white/12'
                  }`}
                >
                  {rf.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
            {destinationsSection.categoryFilters.map((cf) => {
              const active = categoryFilter === cf.id;
              return (
                <button
                  key={cf.id}
                  type="button"
                  onClick={() => setCategoryFilter(cf.id)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition ${
                    active
                      ? 'border border-[#D4A853] bg-[#D4A853]/15 text-[#F2D28B]'
                      : 'border border-white/10 text-[#F4F1E8]/65 hover:border-white/25 hover:text-[#F4F1E8]'
                  }`}
                >
                  {cf.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Split Map & Spotlight Card */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="relative isolate overflow-hidden rounded-3xl border border-[#D4A853]/30 bg-[#0A221A] shadow-2xl lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#071A14]/90 px-5 py-3">
              <div className="flex items-center gap-2">
                <Navigation className="h-4 w-4 text-[#D4A853]" />
                <span className="text-sm font-semibold">{destinationsSection.mapTitle}</span>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 p-0.5">
                {(
                  [
                    { id: 'topo', label: content.lang === 'en' ? 'Topo' : 'Địa hình' },
                    { id: 'satellite', label: content.lang === 'en' ? 'Satellite' : 'Vệ tinh' },
                    { id: 'street', label: content.lang === 'en' ? 'Street' : 'Đường phố' },
                  ] as const
                ).map((layer) => (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setMapStyle(layer.id)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase transition ${
                      mapStyle === layer.id
                        ? 'bg-[#D4A853] text-[#071A14]'
                        : 'text-[#F4F1E8]/75 hover:text-[#F7F4EB]'
                    }`}
                  >
                    {layer.label}
                  </button>
                ))}
              </div>
            </div>
            <div ref={mapContainerRef} className="h-[360px] w-full sm:h-[440px]" />
          </div>

          {focusedDest && (
            <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-white/12 bg-[#0B241B]/95 shadow-xl lg:col-span-5">
              <div>
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={focusedDest.heroImage.src}
                    alt={focusedDest.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B241B] via-black/20 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-[#D4A853] px-3 py-1 font-mono text-xs font-bold text-[#071A14]">
                    #{focusedDest.order.toString().padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(focusedDest.gallery, 0)}
                    className="absolute right-4 top-4 flex cursor-pointer items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs text-white backdrop-blur-md hover:bg-black/80"
                  >
                    <Camera className="h-3.5 w-3.5 text-[#D4A853]" />
                    <span>{focusedDest.gallery.length}</span>
                  </button>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#D4A853]">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{focusedDest.locationLabel}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#F7F4EB]">
                    {focusedDest.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#77B99D]">{focusedDest.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#F4F1E8]/80">{focusedDest.summary}</p>
                </div>
              </div>

              <div className="border-t border-white/10 bg-[#071A14]/60 px-6 py-4">
                <div className="mb-3 flex flex-wrap gap-3 text-xs text-[#F4F1E8]/75">
                  <span className="inline-flex items-center gap-1.5">
                    <Ticket className="h-3.5 w-3.5 text-[#D4A853]" />
                    {focusedDest.entryFee}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDestination(focusedDest.id)}
                  className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#D4A853] to-[#E5BE6A] px-4 py-3 text-sm font-semibold text-[#071A14] transition hover:brightness-105"
                >
                  {destinationsSection.viewDetailsLabel}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Staggered Asymmetric 12-Column Editorial Portfolio Grid + WebGL Halftone Dot Morph */}
        <WorkMeshCanvas
          sectionRef={gridRef}
          layersRef={workLayersRef}
          layersVersion={workVersion}
          paused={Boolean(activeModalItem)}
        />
        <div ref={gridRef} className="relative mt-10 grid grid-cols-12 gap-5">
          {filteredDestinations.map((dest, idx) => {
            const isPinned = dest.id === focusedDest?.id;
            const spanCycle = [
              'col-span-12 md:col-span-7',
              'col-span-12 md:col-span-5',
              'col-span-12 md:col-span-4',
              'col-span-12 md:col-span-4',
              'col-span-12 md:col-span-4',
              'col-span-12 md:col-span-6',
              'col-span-12 md:col-span-6',
              'col-span-12 md:col-span-8',
              'col-span-12 md:col-span-4',
            ];
            const spanClass = spanCycle[idx % spanCycle.length];
            const secondaryImg = dest.gallery[1]?.src ?? dest.heroImage.src;
            const hasSwap = dest.gallery.length > 1;

            return (
              <article
                key={dest.id}
                onMouseEnter={() => {
                  const e = workLayersRef.current.get(dest.id);
                  if (e) e.hovered = true;
                }}
                onMouseLeave={() => {
                  const e = workLayersRef.current.get(dest.id);
                  if (e) e.hovered = false;
                }}
                className={`${spanClass} dotted-hover group flex flex-col justify-between overflow-hidden rounded-2xl border transition-all duration-300 ${
                  isPinned
                    ? 'border-[#C0FE04] bg-[#141717] shadow-lg shadow-[#C0FE04]/10'
                    : 'border-white/10 bg-[#141717]/90 hover:-translate-y-1 hover:border-[#C0FE04]/70'
                }`}
              >
                <div>
                  <button
                    type="button"
                    ref={(el) => {
                      const prev = workLayersRef.current.get(dest.id);
                      if (el) {
                        workLayersRef.current.set(dest.id, {
                          key: dest.id,
                          imageUrl: dest.heroImage.src,
                          hoverImageUrl: secondaryImg,
                          el,
                          hovered: prev?.hovered ?? false,
                        });
                      } else if (prev) {
                        workLayersRef.current.delete(dest.id);
                      }
                    }}
                    onClick={() => handleFocusPin(dest)}
                    className="relative block h-52 w-full cursor-pointer overflow-hidden text-left sm:h-56"
                  >
                    <img
                      src={dest.heroImage.src}
                      alt={dest.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 z-20 rounded bg-[#C0FE04] px-2 py-0.5 font-mono-2 text-[10px] font-bold uppercase tracking-wider text-[#0F1111]">
                      #{dest.order.toString().padStart(2, '0')} · {dest.category.toUpperCase()}
                    </span>
                    <span className="absolute bottom-2.5 right-3 z-20 rounded-full bg-black/70 px-2.5 py-0.5 font-mono-2 text-[10px] text-white/90">
                      {hasSwap
                        ? content.lang === 'en'
                          ? `DOT MORPH · ${dest.gallery.length}`
                          : `ĐỔI ẢNH · ${dest.gallery.length}`
                        : `${dest.gallery.length} ${content.lang === 'en' ? 'photo' : 'ảnh'}`}
                    </span>
                  </button>

                  <div className="relative z-20 p-5">
                    <div className="font-mono-2 text-[10px] uppercase tracking-wider text-[#64C3FF]">
                      {dest.locationLabel}
                    </div>
                    <h3 className="mt-1 font-wdth-120 text-2xl font-medium leading-snug text-white">
                      {dest.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#E6E8E8]/72 sm:text-sm">
                      {dest.summary}
                    </p>
                  </div>
                </div>

                <div className="relative z-20 flex items-center justify-between border-t border-white/10 px-5 py-3">
                  <button
                    type="button"
                    onClick={() => handleFocusPin(dest)}
                    className="cursor-pointer font-mono-2 text-[11px] uppercase tracking-wider text-[#64C3FF] hover:text-[#C0FE04]"
                  >
                    {content.lang === 'en' ? 'Locate on Map' : 'Định vị'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectDestination(dest.id)}
                    className="cursor-pointer rounded-lg bg-white/10 px-3.5 py-1.5 font-mono-2 text-[11px] font-semibold uppercase text-white transition hover:bg-[#C0FE04] hover:text-[#0F1111]"
                  >
                    {content.lang === 'en' ? 'Full Guide ↗' : 'Chi tiết ↗'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Rich Destination Detail Modal */}
      {activeModalItem && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeModalItem.name}
          onClick={() => onSelectDestination(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#D4A853]/35 bg-[#0A221A] text-[#F7F4EB] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Photo Banner */}
            <div className="relative h-64 sm:h-80">
              <img
                src={activeModalItem.heroImage.src}
                alt={activeModalItem.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A221A] via-[#0A221A]/35 to-black/30" />
              <button
                type="button"
                onClick={() => onSelectDestination(null)}
                aria-label={ui.close}
                className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#071A14]/85 text-[#F7F4EB] transition hover:border-[#D4A853] hover:text-[#D4A853]"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-5 left-6 right-6">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853]">
                  #{activeModalItem.order.toString().padStart(2, '0')} · {activeModalItem.locationLabel}
                </span>
                <h3 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
                  {activeModalItem.name}
                </h3>
                <p className="mt-1 text-sm text-[#77B99D]">{activeModalItem.subtitle}</p>
              </div>
            </div>

            <div className="space-y-7 p-6 sm:p-8">
              {/* Key Practical Metadata Grid */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-[#071A14]/80 p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#D4A853]">
                    <Clock className="h-3.5 w-3.5" />
                    {ui.openingHours}
                  </div>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#F4F1E8]">
                    {activeModalItem.openingHours}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#071A14]/80 p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#D4A853]">
                    <Ticket className="h-3.5 w-3.5" />
                    {ui.entryFee}
                  </div>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#F4F1E8]">
                    {activeModalItem.entryFee}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#071A14]/80 p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#D4A853]">
                    <Sparkles className="h-3.5 w-3.5" />
                    {ui.bestTime}
                  </div>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#F4F1E8]">
                    {activeModalItem.bestTime}
                  </p>
                </div>
              </div>

              {/* Narrative Story & Highlights */}
              <div className="grid gap-6 md:grid-cols-12">
                <div className="space-y-3 md:col-span-7">
                  {activeModalItem.story.map((para, i) => (
                    <p key={i} className="text-sm leading-relaxed text-[#F4F1E8]/88">
                      {para}
                    </p>
                  ))}
                  <p className="pt-1 font-mono text-xs text-[#77B99D]">{activeModalItem.distanceNote}</p>
                </div>

                <div className="space-y-4 md:col-span-5">
                  <div className="rounded-2xl border border-[#D4A853]/25 bg-[#071A14]/65 p-4">
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D4A853]">
                      {ui.highlights}
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#F4F1E8]/85">
                      {activeModalItem.highlights.map((hl) => (
                        <li key={hl} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A853]" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#77B99D]">
                      {ui.visitorTips}
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#F4F1E8]/85">
                      {activeModalItem.tips.map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#77B99D]" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Gallery Strip */}
              <div>
                <h4 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#D4A853]">
                  {ui.photoGallery} ({activeModalItem.gallery.length})
                </h4>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {activeModalItem.gallery.map((img, gIdx) => (
                    <button
                      key={img.src + gIdx}
                      type="button"
                      onClick={() => onOpenLightbox(activeModalItem.gallery, gIdx)}
                      className="group relative cursor-pointer overflow-hidden rounded-xl border border-white/10 text-left"
                    >
                      <img
                        src={img.src}
                        alt={img.caption}
                        loading="lazy"
                        className="h-32 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/40 to-transparent" />
                      <span className="absolute bottom-2 left-2.5 right-2.5 line-clamp-2 text-[11px] font-medium leading-tight text-white drop-shadow">
                        {img.caption}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Links */}
              {(activeModalItem.mapUrl || activeModalItem.portalUrl) && (
                <div className="flex flex-wrap gap-3 border-t border-white/10 pt-5">
                  {activeModalItem.mapUrl && (
                    <a
                      href={activeModalItem.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#D4A853] px-5 py-2.5 text-xs font-semibold text-[#071A14] transition hover:brightness-105"
                    >
                      <MapPin className="h-4 w-4" />
                      <span>{ui.openMap}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {activeModalItem.portalUrl && (
                    <a
                      href={activeModalItem.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 px-5 py-2.5 text-xs font-medium text-[#F7F4EB] transition hover:border-[#D4A853]"
                    >
                      <span>{ui.officialPortal}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

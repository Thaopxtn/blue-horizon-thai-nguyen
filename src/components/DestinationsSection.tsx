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
import { ThaiNguyenTerrain3D } from './ThaiNguyenTerrain3D';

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
  const [mapViewMode, setMapViewMode] = useState<'terrain3d' | 'leaflet'>('terrain3d');
  const [mapStyle, setMapStyle] = useState<'topo' | 'satellite' | 'street'>('topo');
  const [focusedPinId, setFocusedPinId] = useState<string>(destinationsSection.items[2].id);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (mapViewMode === 'leaflet' && mapInstanceRef.current) {
      window.setTimeout(() => mapInstanceRef.current?.invalidateSize(), 60);
    }
  }, [mapViewMode]);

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
        }px;border-radius:9999px;background:${isFocused ? '#C0FE04' : '#141717'};color:${
          isFocused ? '#0F1111' : '#FFFFFF'
        };border:2px solid #C0FE04;font-family:'mono',monospace;font-weight:700;font-size:12px;box-shadow:0 6px 16px rgba(0,0,0,0.45);cursor:pointer;transition:transform 0.2s;">${dest.order}</div>`,
        iconSize: [isFocused ? 36 : 30, isFocused ? 36 : 30],
        iconAnchor: [isFocused ? 18 : 15, isFocused ? 18 : 15],
      });

      const marker = L.marker(dest.coordinates, { icon });
      marker.on('click', () => {
        setFocusedPinId(dest.id);
      });
      marker.bindPopup(
        `<div style="min-width:190px;padding:4px;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#C0FE04;">#${dest.order} · ${dest.locationLabel}</div>
          <div style="font-size:15px;font-weight:600;margin-top:4px;color:#FFFFFF;">${dest.name}</div>
          <div style="font-size:12px;color:rgba(230,232,232,0.8);margin-top:4px;">${dest.entryFee}</div>
        </div>`
      );
      marker.addTo(layer);
    });
  }, [filteredDestinations, focusedPinId]);

  const handleFocusPin = (dest: DestinationItem) => {
    setFocusedPinId(dest.id);
    mapInstanceRef.current?.flyTo(dest.coordinates, 11, { duration: 0.7 });
    document.getElementById('destinations-stage')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
    <section id="destinations" className="topo-surface relative py-24 text-l1 transition-colors duration-200 sm:py-36">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="font-mono-2 text-[11px] uppercase tracking-[0.22em] text-lime-adaptive">
              {destinationsSection.eyebrow}
            </span>
            <h2 className="mt-3 font-wdth-120 text-4xl font-medium leading-[1.02] text-l1 sm:text-6xl">
              {destinationsSection.title}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-l2 lg:col-span-5">{destinationsSection.subtitle}</p>
        </div>

        {/* Hairline Editorial Filter Strip (De-boxed Godly style) */}
        <div className="mt-10 flex flex-col gap-4 border-y border-line py-5">
          <div className="flex flex-wrap gap-2">
            {destinationsSection.regionFilters.map((rf) => {
              const active = regionFilter === rf.id;
              return (
                <button
                  key={rf.id}
                  type="button"
                  onClick={() => setRegionFilter(rf.id)}
                  className={`dotted-link cursor-pointer rounded-full px-4 py-1.5 font-mono-2 text-[11px] uppercase transition ${
                    active
                      ? 'bg-[#C0FE04] font-bold text-[#0F1111]'
                      : 'text-l2 hover:text-l1'
                  }`}
                >
                  {rf.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3.5">
            {destinationsSection.categoryFilters.map((cf) => {
              const active = categoryFilter === cf.id;
              return (
                <button
                  key={cf.id}
                  type="button"
                  onClick={() => setCategoryFilter(cf.id)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono-2 text-[10px] uppercase tracking-wider transition ${
                    active
                      ? 'border border-[#C0FE04] bg-[#C0FE04]/15 font-semibold text-lime-adaptive'
                      : 'border border-line text-l2 hover:text-l1'
                  }`}
                >
                  {cf.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive 3D Terrain / 2D Leaflet Split + Spotlight */}
        <div id="destinations-stage" className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="relative isolate overflow-hidden rounded-2xl border border-line bg-card/80 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Navigation className="h-4 w-4 text-lime-adaptive" />
                <span className="font-wdth-120 text-sm font-medium text-l1">
                  {mapViewMode === 'terrain3d'
                    ? content.lang === 'en'
                      ? '3D Topographic Relief · Thai Nguyen & Ba Be'
                      : 'Địa hình Nổi 3D · Thái Nguyên & Ba Bể'
                    : destinationsSection.mapTitle}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1 rounded-full border border-line bg-surface-2 p-0.5">
                <button
                  type="button"
                  onClick={() => setMapViewMode('terrain3d')}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono-2 text-[10px] font-bold uppercase transition ${
                    mapViewMode === 'terrain3d'
                      ? 'bg-[#C0FE04] text-[#0F1111]'
                      : 'text-l2 hover:text-l1'
                  }`}
                >
                  {content.lang === 'en' ? '3D Terrain' : 'Bản đồ 3D'}
                </button>
                {(
                  [
                    { id: 'topo', label: content.lang === 'en' ? '2D Topo' : '2D Địa hình' },
                    { id: 'satellite', label: content.lang === 'en' ? 'Satellite' : 'Vệ tinh' },
                    { id: 'street', label: content.lang === 'en' ? 'Street' : 'Đường phố' },
                  ] as const
                ).map((layer) => (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => {
                      setMapStyle(layer.id);
                      setMapViewMode('leaflet');
                    }}
                    className={`cursor-pointer rounded-full px-2.5 py-1 font-mono-2 text-[10px] font-semibold uppercase transition ${
                      mapViewMode === 'leaflet' && mapStyle === layer.id
                        ? 'bg-[#C0FE04] text-[#0F1111]'
                        : 'text-l2 hover:text-l1'
                    }`}
                  >
                    {layer.label}
                  </button>
                ))}
              </div>
            </div>

            {mapViewMode === 'terrain3d' && (
              <ThaiNguyenTerrain3D
                items={filteredDestinations}
                focusedId={focusedDest?.id ?? focusedPinId}
                lang={content.lang}
                onSelectPin={(dest) => setFocusedPinId(dest.id)}
              />
            )}

            <div
              ref={mapContainerRef}
              className={`h-[380px] w-full sm:h-[460px] ${mapViewMode === 'leaflet' ? 'block' : 'hidden'}`}
            />
          </div>

          {focusedDest && (
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-card/75 lg:col-span-5">
              <div>
                <div className="relative h-60 overflow-hidden">
                  <img
                    src={focusedDest.heroImage.src}
                    alt={focusedDest.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1111]/85 via-black/15 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-[#C0FE04] px-3 py-1 font-mono-2 text-[11px] font-bold text-[#0F1111]">
                    #{focusedDest.order.toString().padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(focusedDest.gallery, 0)}
                    className="dotted-hover absolute right-4 top-4 flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F1111]/80 px-3 py-1.5 font-mono-2 text-xs text-white backdrop-blur-md hover:text-[#C0FE04]"
                  >
                    <Camera className="h-3.5 w-3.5 text-[#C0FE04]" />
                    <span>{focusedDest.gallery.length}</span>
                  </button>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-1.5 font-mono-2 text-[10px] uppercase tracking-wider text-cyan">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{focusedDest.locationLabel}</span>
                  </div>
                  <h3 className="mt-2 font-wdth-120 text-3xl font-medium leading-tight text-l1">
                    {focusedDest.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-cyan">{focusedDest.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-l2">{focusedDest.summary}</p>
                </div>
              </div>

              <div className="border-t border-line px-6 py-4">
                <div className="mb-3 flex flex-wrap gap-3 text-xs text-l2">
                  <span className="inline-flex items-center gap-1.5">
                    <Ticket className="h-3.5 w-3.5 text-lime-adaptive" />
                    {focusedDest.entryFee}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDestination(focusedDest.id)}
                  className="dotted-hover w-full cursor-pointer rounded-full bg-[#C0FE04] px-5 py-3 font-mono-2 text-xs font-bold uppercase tracking-wider text-[#0F1111] transition hover:brightness-105"
                >
                  {destinationsSection.viewDetailsLabel}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* De-boxed Asymmetric 12-Column Editorial Lookbook Grid + WebGL Halftone Dot Morph */}
        <WorkMeshCanvas
          sectionRef={gridRef}
          layersRef={workLayersRef}
          layersVersion={workVersion}
          paused={Boolean(activeModalItem)}
        />
        <div ref={gridRef} className="relative mt-16 grid grid-cols-12 gap-x-6 gap-y-12">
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
                className={`${spanClass} group flex flex-col justify-between border-b pb-6 transition-colors duration-200 ${
                  isPinned ? 'border-[#C0FE04]' : 'border-line hover:border-[#C0FE04]/75'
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
                    className="dotted-hover relative block h-60 w-full cursor-pointer overflow-hidden rounded-xl text-left sm:h-64"
                  >
                    <img
                      src={dest.heroImage.src}
                      alt={dest.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    {hasSwap && (
                      <span className="absolute bottom-3 right-3 z-20 rounded-full bg-[#0F1111]/75 px-2.5 py-0.5 font-mono-2 text-[9px] uppercase tracking-wider text-white/90 backdrop-blur-sm">
                        DOT MORPH · {dest.gallery.length}
                      </span>
                    )}
                  </button>

                  <div className="relative z-20 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-2 text-[10px] uppercase tracking-wider text-cyan">
                        #{dest.order.toString().padStart(2, '0')} · {dest.category.toUpperCase()} · {dest.locationLabel}
                      </span>
                      {isPinned && (
                        <span className="rounded-full bg-[#C0FE04] px-2 py-0.5 font-mono-2 text-[9px] font-bold uppercase text-[#0F1111]">
                          {content.lang === 'en' ? 'PINNED' : 'ĐANG CHỌN'}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-wdth-120 text-2xl font-medium leading-snug text-l1 transition-colors group-hover:text-lime-adaptive">
                      {dest.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-l2 sm:text-sm">
                      {dest.summary}
                    </p>
                  </div>
                </div>

                <div className="relative z-20 mt-4 flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => handleFocusPin(dest)}
                    className="dotted-link cursor-pointer font-mono-2 text-[10px] uppercase tracking-wider text-l2 hover:text-lime-adaptive"
                  >
                    {content.lang === 'en' ? 'Focus on 3D / Map' : 'Định vị 3D / Bản đồ'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectDestination(dest.id)}
                    className="dotted-link cursor-pointer font-mono-2 text-[11px] font-semibold uppercase text-l1 transition hover:text-lime-adaptive"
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
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeModalItem.name}
          onClick={() => onSelectDestination(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-line bg-card text-l1 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Photo Banner */}
            <div className="relative h-64 sm:h-80">
              <img
                src={activeModalItem.heroImage.src}
                alt={activeModalItem.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F1111] via-[#0F1111]/45 to-black/30" />
              <button
                type="button"
                onClick={() => onSelectDestination(null)}
                aria-label={ui.close}
                className="dotted-hover absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0F1111]/85 text-white transition hover:border-[#C0FE04] hover:text-[#C0FE04]"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-5 left-6 right-6 text-white">
                <span className="font-mono-2 text-xs uppercase tracking-[0.2em] text-[#C0FE04]">
                  #{activeModalItem.order.toString().padStart(2, '0')} · {activeModalItem.locationLabel}
                </span>
                <h3 className="mt-1 font-wdth-120 text-3xl font-medium sm:text-4xl">
                  {activeModalItem.name}
                </h3>
                <p className="mt-1 text-sm text-[#64C3FF]">{activeModalItem.subtitle}</p>
              </div>
            </div>

            <div className="space-y-7 p-6 sm:p-8">
              {/* Key Practical Metadata Grid */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-line bg-surface-2 p-4">
                  <div className="flex items-center gap-1.5 font-mono-2 text-[10px] uppercase tracking-wider text-lime-adaptive">
                    <Clock className="h-3.5 w-3.5" />
                    {ui.openingHours}
                  </div>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-l1">
                    {activeModalItem.openingHours}
                  </p>
                </div>
                <div className="rounded-2xl border border-line bg-surface-2 p-4">
                  <div className="flex items-center gap-1.5 font-mono-2 text-[10px] uppercase tracking-wider text-lime-adaptive">
                    <Ticket className="h-3.5 w-3.5" />
                    {ui.entryFee}
                  </div>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-l1">
                    {activeModalItem.entryFee}
                  </p>
                </div>
                <div className="rounded-2xl border border-line bg-surface-2 p-4">
                  <div className="flex items-center gap-1.5 font-mono-2 text-[10px] uppercase tracking-wider text-lime-adaptive">
                    <Sparkles className="h-3.5 w-3.5" />
                    {ui.bestTime}
                  </div>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-l1">
                    {activeModalItem.bestTime}
                  </p>
                </div>
              </div>

              {/* Narrative Story & Highlights */}
              <div className="grid gap-6 md:grid-cols-12">
                <div className="space-y-3 md:col-span-7">
                  {activeModalItem.story.map((para, i) => (
                    <p key={i} className="text-sm leading-relaxed text-l2">
                      {para}
                    </p>
                  ))}
                  <p className="pt-1 font-mono text-xs text-cyan">{activeModalItem.distanceNote}</p>
                </div>

                <div className="space-y-4 md:col-span-5">
                  <div className="rounded-2xl border border-line bg-surface-2 p-4">
                    <h4 className="font-mono-2 text-xs font-semibold uppercase tracking-wider text-lime-adaptive">
                      {ui.highlights}
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-l2">
                      {activeModalItem.highlights.map((hl) => (
                        <li key={hl} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C0FE04]" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-line bg-surface-2 p-4">
                    <h4 className="font-mono-2 text-xs font-semibold uppercase tracking-wider text-cyan">
                      {ui.visitorTips}
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-l2">
                      {activeModalItem.tips.map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#009DFF]" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Gallery Strip */}
              <div>
                <h4 className="mb-3 font-mono-2 text-xs font-semibold uppercase tracking-wider text-lime-adaptive">
                  {ui.photoGallery} ({activeModalItem.gallery.length})
                </h4>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {activeModalItem.gallery.map((img, gIdx) => (
                    <button
                      key={img.src + gIdx}
                      type="button"
                      onClick={() => onOpenLightbox(activeModalItem.gallery, gIdx)}
                      className="dotted-hover group relative cursor-pointer overflow-hidden rounded-xl border border-line text-left"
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
                <div className="flex flex-wrap gap-3 border-t border-line pt-5">
                  {activeModalItem.mapUrl && (
                    <a
                      href={activeModalItem.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dotted-hover inline-flex items-center gap-2 rounded-full bg-[#C0FE04] px-5 py-2.5 font-mono-2 text-xs font-bold uppercase text-[#0F1111] transition hover:brightness-105"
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
                      className="dotted-hover inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-5 py-2.5 font-mono-2 text-xs font-medium uppercase text-l1 transition hover:border-[#C0FE04]"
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

import React, { useState } from 'react';
import {
  Bus,
  Camera,
  ExternalLink,
  Gift,
  Hotel,
  MapPin,
  Phone,
  ShieldAlert,
  Sparkles,
  Star,
  Ticket,
  Utensils,
} from 'lucide-react';
import type { MediaAsset, SiteContent } from '../data';

interface ServicesSectionProps {
  content: SiteContent;
  onOpenLightbox: (images: MediaAsset[], index: number) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ content, onOpenLightbox }) => {
  const { servicesSection } = content;
  const [activeTab, setActiveTab] = useState<
    'stay' | 'dining' | 'transport' | 'entertainment' | 'safety' | 'souvenirs'
  >('stay');

  const tabIcons = {
    stay: Hotel,
    dining: Utensils,
    transport: Bus,
    entertainment: Sparkles,
    safety: ShieldAlert,
    souvenirs: Gift,
  };

  return (
    <section
      id="services"
      className="relative border-t border-line bg-b1 py-24 text-l1 transition-colors duration-200 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="font-mono-2 text-[11px] uppercase tracking-[0.22em] text-lime-adaptive">
              {servicesSection.eyebrow}
            </span>
            <h2 className="mt-3 font-wdth-120 text-4xl font-medium leading-[1.02] text-l1 sm:text-6xl">
              {servicesSection.title}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-l2 lg:col-span-5">{servicesSection.subtitle}</p>
        </div>

        {/* Service Navigation Tabs */}
        <div className="mt-12 flex flex-wrap gap-2 border-y border-line py-4">
          {servicesSection.tabs.map((tab) => {
            const Icon = tabIcons[tab.id];
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`dotted-hover inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-2 font-mono-2 text-xs uppercase transition ${
                  active
                    ? 'border-[#C0FE04] bg-[#C0FE04] font-bold text-[#0F1111] shadow-md'
                    : 'border-line bg-card text-l1 hover:border-[#009DFF]'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#0F1111]' : 'text-cyan'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Accommodation */}
        {activeTab === 'stay' && (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {servicesSection.accommodations.map((hotel) => (
              <article
                key={hotel.id}
                className="dotted-hover flex flex-col justify-between overflow-hidden rounded-3xl border border-line bg-card transition-all duration-200 hover:-translate-y-1 hover:border-[#C0FE04]/70"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(hotel.images, 0)}
                    className="group relative block h-52 w-full cursor-pointer overflow-hidden text-left"
                  >
                    <img
                      src={hotel.images[0].src}
                      alt={hotel.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-[#0F1111]/85 px-3 py-1 font-mono-2 text-[10px] uppercase text-[#C0FE04]">
                      {hotel.areaLabel}
                    </span>
                    <span className="absolute bottom-3 right-3.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 font-mono text-xs text-white">
                      <Camera className="h-3.5 w-3.5 text-[#C0FE04]" />
                      {hotel.images.length}
                    </span>
                    <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 rounded-full bg-[#C0FE04] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F1111]">
                      <Star className="h-3 w-3 fill-current" />
                      {hotel.rating}
                    </span>
                  </button>

                  <div className="p-5">
                    <h3 className="font-wdth-120 text-2xl font-medium text-l1">{hotel.name}</h3>
                    <div className="mt-1 font-mono text-xs font-semibold text-lime-adaptive">{hotel.priceRange}</div>
                    <p className="mt-2.5 text-xs leading-relaxed text-l2">{hotel.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {hotel.amenities.map((am) => (
                        <span key={am} className="rounded-md border border-line bg-surface-2 px-2 py-1 text-[11px] font-medium text-l1">
                          {am}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-line bg-surface-2 px-5 py-3.5 text-xs text-l2">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" />
                    <span>{hotel.address}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-l1">
                      <Phone className="h-3.5 w-3.5 text-lime-adaptive" />
                      {hotel.hotline}
                    </span>
                    {hotel.link && (
                      <a
                        href={hotel.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-cyan hover:underline"
                      >
                        <span>{content.lang === 'en' ? 'Info' : 'Chi tiết'}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Tab 2: Restaurants & Regional Cuisine */}
        {activeTab === 'dining' && (
          <div className="mt-8 space-y-12">
            <div>
              <h3 className="font-wdth-120 text-2xl font-medium text-l1">
                {content.lang === 'en' ? 'Recommended Dining Venues (7)' : 'Nhà hàng Đặc sản Tiêu biểu (7)'}
              </h3>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {servicesSection.restaurants.map((rest) => (
                  <article
                    key={rest.id}
                    className="dotted-hover overflow-hidden rounded-2xl border border-line bg-card shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLightbox([rest.image], 0)}
                      className="group relative block h-44 w-full cursor-pointer overflow-hidden text-left"
                    >
                      <img
                        src={rest.image.src}
                        alt={rest.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-[#0F1111]/85 px-2.5 py-0.5 font-mono-2 text-[10px] text-[#C0FE04]">
                        {rest.areaLabel}
                      </span>
                    </button>
                    <div className="p-4">
                      <h4 className="font-wdth-120 text-xl font-medium text-l1">{rest.name}</h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-l2">{rest.highlights}</p>
                      <div className="mt-3 space-y-1 border-t border-line pt-2.5 text-[11px] text-l2">
                        <div className="flex items-start gap-1.5">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" />
                          <span>{rest.address}</span>
                        </div>
                        {rest.phone && (
                          <div className="flex items-center gap-1.5 font-mono font-semibold text-l1">
                            <Phone className="h-3.5 w-3.5 text-lime-adaptive" />
                            <span>{rest.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-wdth-120 text-2xl font-medium text-l1">
                {content.lang === 'en' ? 'Signature Foods & Drinks (7)' : 'Ẩm thực & Đặc sản Trứ danh (7)'}
              </h3>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {servicesSection.dishes.map((dish) => (
                  <article
                    key={dish.id}
                    className="dotted-hover overflow-hidden rounded-2xl border border-line bg-card shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLightbox([dish.image], 0)}
                      className="group relative block h-44 w-full cursor-pointer overflow-hidden text-left"
                    >
                      <img
                        src={dish.image.src}
                        alt={dish.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#0F1111]/85 px-2.5 py-0.5 font-mono-2 text-[10px] text-[#C0FE04]">
                        {dish.areaLabel}
                      </span>
                    </button>
                    <div className="p-4">
                      <h4 className="font-wdth-120 text-lg font-medium text-l1">{dish.name}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-l2">{dish.description}</p>
                      <p className="mt-2.5 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-[11px] font-medium text-l1">
                        {dish.servingTip}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Transportation */}
        {activeTab === 'transport' && (
          <div className="mt-8 space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {servicesSection.transportOptions.map((op) => (
                <div
                  key={op.id}
                  className="overflow-hidden rounded-3xl border border-line bg-card p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono-2 text-[10px] font-semibold uppercase tracking-wider text-cyan">
                        {op.type}
                      </span>
                      <h3 className="mt-1 font-wdth-120 text-2xl font-medium text-l1">{op.operator}</h3>
                    </div>
                    <span className="rounded-full bg-[#C0FE04] px-3.5 py-1 font-mono text-xs font-bold text-[#0F1111]">
                      {op.hotline}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-line bg-surface-2 p-3.5 text-xs">
                    <div>
                      <span className="block text-l2">
                        {content.lang === 'en' ? 'Travel Time' : 'Thời gian'}
                      </span>
                      <span className="font-semibold text-l1">{op.travelTime}</span>
                    </div>
                    <div>
                      <span className="block text-l2">
                        {content.lang === 'en' ? 'Ticket Fare' : 'Giá vé'}
                      </span>
                      <span className="font-semibold text-lime-adaptive">{op.ticketPrice}</span>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2 text-xs leading-relaxed text-l2">
                    {op.routes.map((rt) => (
                      <li key={rt} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#009DFF]" />
                        <span>{rt}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    {op.images.map((img, i) => (
                      <button
                        key={img.src}
                        type="button"
                        onClick={() => onOpenLightbox(op.images, i)}
                        className="cursor-pointer overflow-hidden rounded-xl border border-line"
                      >
                        <img src={img.src} alt={img.caption} loading="lazy" className="h-24 w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#C0FE04]/35 bg-surface-2 p-5 text-sm text-l1">
              {servicesSection.localTransportNote}
            </div>
          </div>
        )}

        {/* Tab 4: Entertainment & Trekking */}
        {activeTab === 'entertainment' && (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {servicesSection.entertainmentSpots.map((spot) => (
              <article
                key={spot.id}
                className="dotted-hover overflow-hidden rounded-3xl border border-line bg-card shadow-sm"
              >
                <div className="grid grid-cols-2 gap-1">
                  {spot.images.slice(0, 2).map((img, i) => (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => onOpenLightbox(spot.images, i)}
                      className="cursor-pointer overflow-hidden"
                    >
                      <img
                        src={img.src}
                        alt={img.caption}
                        loading="lazy"
                        className="h-44 w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
                <div className="p-6">
                  <h3 className="font-wdth-120 text-2xl font-medium text-l1">{spot.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-l2">{spot.description}</p>
                  <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-xs text-l2">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" />
                      <span>{spot.address}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-l1">
                      <Ticket className="h-3.5 w-3.5 shrink-0 text-lime-adaptive" />
                      <span>
                        {spot.fee} · {spot.hours}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Tab 5: Health & Security */}
        {activeTab === 'safety' && (
          <div className="mt-8 space-y-6">
            {/* Emergency SOS Strip */}
            <div className="grid grid-cols-2 gap-3 rounded-3xl border border-line bg-card p-5 sm:grid-cols-4">
              {servicesSection.emergencyNumbers.map((em) => (
                <div key={em.code} className="rounded-2xl border border-[#C0FE04]/35 bg-surface-2 p-4 text-center">
                  <div className="font-mono text-2xl font-bold text-lime-adaptive">{em.code}</div>
                  <div className="mt-1 text-xs text-l2">{em.label}</div>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {servicesSection.healthSecurityZones.map((zone) => (
                <article
                  key={zone.zone}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-line bg-card"
                >
                  <div>
                    {zone.hospitalImage && (
                      <button
                        type="button"
                        onClick={() => zone.hospitalImage && onOpenLightbox([zone.hospitalImage], 0)}
                        className="block h-44 w-full cursor-pointer overflow-hidden"
                      >
                        <img
                          src={zone.hospitalImage.src}
                          alt={zone.hospitalName}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    )}
                    <div className="p-5">
                      <span className="font-mono-2 text-[10px] font-semibold uppercase tracking-wider text-cyan">
                        {zone.zone}
                      </span>
                      <h3 className="mt-1 font-wdth-120 text-xl font-medium text-l1">
                        {zone.hospitalName}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-l2">{zone.hospitalServices}</p>
                      <div className="mt-3 rounded-xl border border-line bg-surface-2 p-3 text-xs">
                        <div className="font-semibold text-l1">{zone.hospitalRate}</div>
                        <div className="mt-1 text-l2">
                          {zone.hospitalAddress} · <strong className="font-mono text-lime-adaptive">{zone.hospitalPhone}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-line bg-surface-2 p-5 text-xs">
                    <div className="font-mono-2 text-[10px] font-semibold uppercase tracking-wider text-cyan">
                      {content.lang === 'en' ? 'Local Security Desk' : 'Đầu mối An ninh Khu vực'}
                    </div>
                    <div className="mt-1 font-semibold text-l1">{zone.securityPhone}</div>
                    <div className="mt-0.5 text-l2">{zone.securityAddress}</div>
                    <p className="mt-2 text-[11px] text-l2">{zone.securityNotes}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Tab 6: Souvenir Artisans */}
        {activeTab === 'souvenirs' && (
          <div className="mt-8 space-y-6">
            <div className="grid items-center gap-6 overflow-hidden rounded-3xl border border-line bg-card p-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(
                      [{ src: 'media/image110.webp', caption: 'Tra Dao Quan next to Phu Lien Pagoda', credit: 'Google Maps' }],
                      0
                    )
                  }
                  className="block w-full cursor-pointer overflow-hidden rounded-2xl border border-line"
                >
                  <img
                    src="media/image110.webp"
                    alt={servicesSection.souvenirStoreInfo.name}
                    loading="lazy"
                    className="h-56 w-full object-cover"
                  />
                </button>
              </div>
              <div className="space-y-2.5 lg:col-span-7">
                <span className="font-mono-2 text-[11px] uppercase tracking-[0.2em] text-lime-adaptive">
                  {content.lang === 'en' ? 'Verified Tea & Craft Showroom' : 'Cửa hàng Quà tặng Chính gốc'}
                </span>
                <h3 className="font-wdth-120 text-2xl font-medium text-l1 sm:text-3xl">
                  {servicesSection.souvenirStoreInfo.name}
                </h3>
                <p className="text-sm text-l2">{servicesSection.souvenirStoreInfo.address}</p>
                <p className="text-xs leading-relaxed text-cyan">{servicesSection.souvenirStoreInfo.onlineNote}</p>
                <p className="text-xs leading-relaxed text-l2">{servicesSection.souvenirStoreInfo.extraNote}</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {servicesSection.souvenirs.map((item) => (
                <article
                  key={item.id}
                  className="dotted-hover overflow-hidden rounded-2xl border border-line bg-card shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => onOpenLightbox([item.image], 0)}
                    className="group relative block h-44 w-full cursor-pointer overflow-hidden text-left"
                  >
                    <img
                      src={item.image.src}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-[#C0FE04] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F1111]">
                      {item.priceRange}
                    </span>
                  </button>
                  <div className="p-4">
                    <h4 className="font-wdth-120 text-lg font-medium text-l1">{item.name}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-l2">{item.description}</p>
                    <p className="mt-2.5 text-[11px] font-semibold text-cyan">{item.whereToBuy}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

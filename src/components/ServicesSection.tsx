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
    <section id="services" className="relative bg-[#F7F4EB] py-20 text-[#13221C] sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7426]">
            {servicesSection.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-[#0B241B] sm:text-5xl">
            {servicesSection.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#354B41]">{servicesSection.subtitle}</p>
        </div>

        {/* Service Navigation Tabs */}
        <div className="mt-9 flex flex-wrap gap-2">
          {servicesSection.tabs.map((tab) => {
            const Icon = tabIcons[tab.id];
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'border-[#0F2D23] bg-[#0F2D23] text-[#F7F4EB] shadow-md'
                    : 'border-[#13221C]/15 bg-white text-[#13221C] hover:border-[#D4A853]'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#D4A853]' : 'text-[#9E7426]'}`} />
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
                className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#13221C]/10 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#D4A853]"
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
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-[#071A14]/85 px-3 py-1 font-mono text-[10px] font-semibold uppercase text-[#D4A853]">
                      {hotel.areaLabel}
                    </span>
                    <span className="absolute bottom-3 right-3.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white">
                      <Camera className="h-3.5 w-3.5 text-[#D4A853]" />
                      {hotel.images.length}
                    </span>
                    <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 rounded-full bg-[#D4A853] px-2.5 py-0.5 font-mono text-xs font-bold text-[#071A14]">
                      <Star className="h-3 w-3 fill-current" />
                      {hotel.rating}
                    </span>
                  </button>

                  <div className="p-5">
                    <h3 className="font-display text-2xl font-semibold text-[#0B241B]">{hotel.name}</h3>
                    <div className="mt-1 font-mono text-xs font-semibold text-[#9E7426]">{hotel.priceRange}</div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#354B41]">{hotel.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {hotel.amenities.map((am) => (
                        <span key={am} className="rounded-md bg-[#F7F4EB] px-2 py-1 text-[11px] font-medium text-[#13221C]">
                          {am}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-[#13221C]/10 bg-[#F7F4EB]/55 px-5 py-3.5 text-xs text-[#465B52]">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9E7426]" />
                    <span>{hotel.address}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#0F2D23]">
                      <Phone className="h-3.5 w-3.5 text-[#9E7426]" />
                      {hotel.hotline}
                    </span>
                    {hotel.link && (
                      <a
                        href={hotel.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#9E7426] hover:underline"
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
              <h3 className="font-display text-2xl font-semibold text-[#0B241B]">
                {content.lang === 'en' ? 'Recommended Dining Venues (7)' : 'Nhà hàng Đặc sản Tiêu biểu (7)'}
              </h3>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {servicesSection.restaurants.map((rest) => (
                  <article
                    key={rest.id}
                    className="overflow-hidden rounded-2xl border border-[#13221C]/10 bg-white shadow-sm"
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
                      <span className="absolute left-3 top-3 rounded-full bg-[#071A14]/85 px-2.5 py-0.5 font-mono text-[10px] text-[#D4A853]">
                        {rest.areaLabel}
                      </span>
                    </button>
                    <div className="p-4">
                      <h4 className="font-display text-xl font-semibold text-[#0B241B]">{rest.name}</h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#354B41]">{rest.highlights}</p>
                      <div className="mt-3 space-y-1 border-t border-[#13221C]/10 pt-2.5 text-[11px] text-[#465B52]">
                        <div className="flex items-start gap-1.5">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9E7426]" />
                          <span>{rest.address}</span>
                        </div>
                        {rest.phone && (
                          <div className="flex items-center gap-1.5 font-mono font-semibold text-[#0F2D23]">
                            <Phone className="h-3.5 w-3.5 text-[#9E7426]" />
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
              <h3 className="font-display text-2xl font-semibold text-[#0B241B]">
                {content.lang === 'en' ? 'Signature Foods & Drinks (7)' : 'Ẩm thực & Đặc sản Trứ danh (7)'}
              </h3>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {servicesSection.dishes.map((dish) => (
                  <article
                    key={dish.id}
                    className="overflow-hidden rounded-2xl border border-[#13221C]/10 bg-white shadow-sm"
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
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#071A14]/80 px-2.5 py-0.5 font-mono text-[10px] text-[#F2D28B]">
                        {dish.areaLabel}
                      </span>
                    </button>
                    <div className="p-4">
                      <h4 className="font-display text-lg font-semibold text-[#0B241B]">{dish.name}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#354B41]">{dish.description}</p>
                      <p className="mt-2.5 rounded-lg bg-[#F7F4EB] px-2.5 py-1.5 text-[11px] font-medium text-[#0F2D23]">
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
                  className="overflow-hidden rounded-3xl border border-[#13221C]/10 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9E7426]">
                        {op.type}
                      </span>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-[#0B241B]">{op.operator}</h3>
                    </div>
                    <span className="rounded-full bg-[#0F2D23] px-3.5 py-1 font-mono text-xs font-semibold text-[#D4A853]">
                      {op.hotline}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-[#F7F4EB] p-3.5 text-xs">
                    <div>
                      <span className="block text-[#465B52]">
                        {content.lang === 'en' ? 'Travel Time' : 'Thời gian'}
                      </span>
                      <span className="font-semibold text-[#0B241B]">{op.travelTime}</span>
                    </div>
                    <div>
                      <span className="block text-[#465B52]">
                        {content.lang === 'en' ? 'Ticket Fare' : 'Giá vé'}
                      </span>
                      <span className="font-semibold text-[#9E7426]">{op.ticketPrice}</span>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#354B41]">
                    {op.routes.map((rt) => (
                      <li key={rt} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9E7426]" />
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
                        className="cursor-pointer overflow-hidden rounded-xl border border-[#13221C]/10"
                      >
                        <img src={img.src} alt={img.caption} loading="lazy" className="h-24 w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#D4A853]/35 bg-[#EFEAD8] p-5 text-sm text-[#13221C]">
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
                className="overflow-hidden rounded-3xl border border-[#13221C]/10 bg-white shadow-sm"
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
                  <h3 className="font-display text-2xl font-semibold text-[#0B241B]">{spot.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#354B41]">{spot.description}</p>
                  <div className="mt-4 space-y-1.5 border-t border-[#13221C]/10 pt-3 text-xs text-[#465B52]">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9E7426]" />
                      <span>{spot.address}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[#0F2D23]">
                      <Ticket className="h-3.5 w-3.5 shrink-0 text-[#9E7426]" />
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
            <div className="grid grid-cols-2 gap-3 rounded-3xl bg-[#0F2D23] p-5 text-[#F7F4EB] sm:grid-cols-4">
              {servicesSection.emergencyNumbers.map((em) => (
                <div key={em.code} className="rounded-2xl border border-[#D4A853]/30 bg-[#071A14]/70 p-4 text-center">
                  <div className="font-mono text-2xl font-bold text-[#D4A853]">{em.code}</div>
                  <div className="mt-1 text-xs text-[#F4F1E8]/85">{em.label}</div>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {servicesSection.healthSecurityZones.map((zone) => (
                <article
                  key={zone.zone}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#13221C]/10 bg-white shadow-sm"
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
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9E7426]">
                        {zone.zone}
                      </span>
                      <h3 className="mt-1 font-display text-xl font-semibold text-[#0B241B]">
                        {zone.hospitalName}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#354B41]">{zone.hospitalServices}</p>
                      <div className="mt-3 rounded-xl bg-[#F7F4EB] p-3 text-xs">
                        <div className="font-semibold text-[#0F2D23]">{zone.hospitalRate}</div>
                        <div className="mt-1 text-[#465B52]">
                          {zone.hospitalAddress} · <strong className="font-mono">{zone.hospitalPhone}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-[#13221C]/10 bg-[#EFEAD8]/60 p-5 text-xs">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9E7426]">
                      {content.lang === 'en' ? 'Local Security Desk' : 'Đầu mối An ninh Khu vực'}
                    </div>
                    <div className="mt-1 font-semibold text-[#0B241B]">{zone.securityPhone}</div>
                    <div className="mt-0.5 text-[#465B52]">{zone.securityAddress}</div>
                    <p className="mt-2 text-[11px] text-[#354B41]">{zone.securityNotes}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Tab 6: Souvenir Artisans */}
        {activeTab === 'souvenirs' && (
          <div className="mt-8 space-y-6">
            <div className="grid items-center gap-6 overflow-hidden rounded-3xl border border-[#13221C]/10 bg-[#0F2D23] p-6 text-[#F7F4EB] lg:grid-cols-12">
              <div className="lg:col-span-5">
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(
                      [{ src: 'media/image110.webp', caption: 'Tra Dao Quan next to Phu Lien Pagoda', credit: 'Google Maps' }],
                      0
                    )
                  }
                  className="block w-full cursor-pointer overflow-hidden rounded-2xl"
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
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853]">
                  {content.lang === 'en' ? 'Verified Tea & Craft Showroom' : 'Cửa hàng Quà tặng Chính gốc'}
                </span>
                <h3 className="font-display text-2xl font-semibold sm:text-3xl">
                  {servicesSection.souvenirStoreInfo.name}
                </h3>
                <p className="text-sm text-[#F4F1E8]/85">{servicesSection.souvenirStoreInfo.address}</p>
                <p className="text-xs leading-relaxed text-[#77B99D]">{servicesSection.souvenirStoreInfo.onlineNote}</p>
                <p className="text-xs leading-relaxed text-[#F4F1E8]/75">{servicesSection.souvenirStoreInfo.extraNote}</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {servicesSection.souvenirs.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#13221C]/10 bg-white shadow-sm"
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
                    <span className="absolute right-3 top-3 rounded-full bg-[#071A14]/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#D4A853]">
                      {item.priceRange}
                    </span>
                  </button>
                  <div className="p-4">
                    <h4 className="font-display text-lg font-semibold text-[#0B241B]">{item.name}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#354B41]">{item.description}</p>
                    <p className="mt-2.5 text-[11px] font-semibold text-[#9E7426]">{item.whereToBuy}</p>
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

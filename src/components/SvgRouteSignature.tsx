import React, { useEffect, useRef, useState } from 'react';
import type { Language } from '../data';
import type { ThemeMode } from './Navbar';
import { TextScramble } from './TextScramble';

interface SvgRouteSignatureProps {
  lang: Language;
  themeMode: ThemeMode;
}

export const SvgRouteSignature: React.FC<SvgRouteSignatureProps> = ({ lang, themeMode }) => {
  const isMist = themeMode === 'mist';
  const ref = useRef<HTMLElement | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDrawn(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={`relative border-y transition-colors duration-500 py-20 sm:py-28 ${
        isMist
          ? 'border-[#13221C]/12 bg-[#fbfaf4] text-[#13221C]'
          : 'border-white/10 bg-[#081D16] text-[#F7F4EB]'
      }`}
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: Blue Horizon Mascot Medallion + Self-Drawing Route Signature */}
        <div className="relative flex flex-col items-center justify-center lg:col-span-5">
          <div
            className={`relative flex h-64 w-64 items-center justify-center rounded-3xl border p-6 shadow-2xl sm:h-80 sm:w-80 ${
              isMist ? 'border-[#0F2D23]/20 bg-[#EFEAD8]' : 'border-[#C0FE04]/30 bg-[#05140F]'
            }`}
          >
            <img
              src="logo.png"
              alt="Blue Horizon Mascot Medallion"
              className="h-44 w-44 rounded-full object-cover shadow-xl ring-2 ring-[#D4A853]/60 sm:h-52 sm:w-52"
            />
            <svg
              viewBox="0 0 360 120"
              fill="none"
              className={`pointer-events-none absolute -bottom-6 left-2 right-2 w-[94%] ${
                drawn ? 'svg-sign-active' : ''
              }`}
              aria-hidden="true"
            >
              {/* Animated Tam Dao Mountain Ridge + Route Signature */}
              <path
                d="M15 92 C 55 24, 98 20, 140 76 C 175 118, 222 14, 265 62 C 295 95, 326 42, 348 28"
                stroke={isMist ? '#0F2D23' : '#C0FE04'}
                strokeWidth="3.2"
                strokeLinecap="round"
                className="svg-sign-path"
                style={{ '--path-len': 620, '--path-dur': '1.6s', '--path-delay': '0.1s' } as React.CSSProperties}
              />
              <path
                d="M35 104 C 110 88, 230 112, 336 74"
                stroke="#D4A853"
                strokeWidth="2"
                strokeLinecap="round"
                className="svg-sign-path"
                style={{ '--path-len': 420, '--path-dur': '1.2s', '--path-delay': '0.8s' } as React.CSSProperties}
              />
            </svg>
          </div>
          <span
            className={`mt-9 font-mono text-[11px] uppercase tracking-[0.22em] ${
              isMist ? 'text-[#9E7426]' : 'text-[#C0FE04]'
            }`}
          >
            {lang === 'en'
              ? 'HÀ NỘI → ATK ĐỊNH HÓA → HỒ NÚI CỐC → TÂN CƯƠNG → BA BỂ'
              : 'HÀ NỘI → ATK ĐỊNH HÓA → HỒ NÚI CỐC → TÂN CƯƠNG → BA BỂ'}
          </span>
        </div>

        {/* Right: Two-Tone Editorial Engineering/Design Manifesto */}
        <div className="space-y-5 lg:col-span-7">
          <div
            className={`font-mono text-xs uppercase tracking-[0.22em] ${
              isMist ? 'text-[#9E7426]' : 'text-[#C0FE04]'
            }`}
          >
            <TextScramble
              text={lang === 'en' ? 'SYSTEMATIC CURATION · LOCAL HEART' : 'TƯ DUY HÀNH TRÌNH · BẢN SẮC BẢN ĐỊA'}
            />
          </div>
          <h2
            className={`font-display text-3xl font-semibold leading-snug sm:text-5xl ${
              isMist ? 'text-[#0B241B]' : 'text-[#F7F4EB]'
            }`}
          >
            {lang === 'en'
              ? 'Every kilometer is choreographed from morning tea dew to karst lake dusk.'
              : 'Mỗi dặm đường được sắp đặt tinh tế từ giọt sương đồi chè sớm mai đến hoàng hôn hồ núi đá.'}
          </h2>
          <p className={`text-base leading-relaxed sm:text-lg ${isMist ? 'text-[#465B52]' : 'text-[#F4F1E8]/68'}`}>
            {lang === 'en'
              ? 'From the historic 2025 Thai Nguyen–Bac Kan unification across 92 wards and communes, Blue Horizon bridges urban convenience with untouched valleys, living UNESCO heritage, and transparent budgeting.'
              : 'Từ dấu mốc hợp nhất Thái Nguyên – Bắc Kạn qua 92 xã phường, Blue Horizon kết nối nhịp sống đô thị hiện đại với thung lũng nguyên sơ, di sản UNESCO sống động và bảng giá minh bạch.'}
          </p>
        </div>
      </div>
    </section>
  );
};

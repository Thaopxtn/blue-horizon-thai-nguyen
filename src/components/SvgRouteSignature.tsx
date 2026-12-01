import React, { useEffect, useRef, useState } from 'react';
import type { Language } from '../data';
import type { ThemeMode } from './Navbar';
import { TextScramble } from './TextScramble';

interface SvgRouteSignatureProps {
  lang: Language;
  themeMode: ThemeMode;
}

// Exact 4 calligraphy vector paths cloned from SvgSignatureAnimation.js
const SVG_SIGNATURE_PATHS = [
  {
    d: 'M138.27 11.7729C123.15 39.3885 106.223 85.497 102.06 100.029C98.6588 111.899 98.3721 128.792 98.6271 131.165',
    strokeWidth: 4,
    dur: '0.6s',
    delay: '0.1s',
  },
  {
    d: 'M78.2326 42.073C68.2519 91.6846 24.5171 161.888 11.6117 145.082C-3.90668 124.872 84.4229 80.042 149.127 70.3141C129.181 76.883 121.731 89.3385 127.224 93.3199C137.212 100.559 148.931 80.9071 154.826 68.4373C154.826 68.4373 145.919 84.0047 152.863 86.4553C163.666 90.2674 183.35 47.449 193.768 55.6123C200.863 61.1719 187.995 78.0438 180.889 75.6465C176.521 74.173 179.98 64.5401 184.583 59.6902C186.629 62.1747 192.878 65.6969 201.5 59.9093C210.123 54.1218 217.989 47.6358 220.844 45.1163',
    strokeWidth: 4,
    dur: '1.2s',
    delay: '0.5s',
  },
  {
    d: 'M235.554 43.4299C221.979 37.3731 206.4 60.4017 215.719 63.1233C224.115 65.5752 234.431 48.0119 239.203 40.1227C237.612 42.7522 234.822 53.6736 235.156 66.1976C235.574 81.8524 228.174 116.927 217.431 114.674C206.687 112.422 217.712 80.3645 242.778 57.3701C262.83 38.9746 269.549 28.9006 270.402 26.163C266.375 32.0516 260.249 44.2468 267.959 45.919C275.669 47.5912 298.148 19.8335 308.423 5.74565',
    strokeWidth: 4,
    dur: '0.9s',
    delay: '1.4s',
  },
  {
    d: 'M274.89 10.4194L274.409 16.157',
    strokeWidth: 5,
    dur: '0.2s',
    delay: '2.1s',
  },
];

export const SvgRouteSignature: React.FC<SvgRouteSignatureProps> = ({ lang, themeMode }) => {
  const isDark = themeMode === 'night';
  const sectionRef = useRef<HTMLElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [drawing, setDrawing] = useState(false);

  useEffect(() => {
    const svgEl = svgRef.current;
    const secEl = sectionRef.current;
    if (!svgEl || !secEl) return;

    const paths = svgEl.querySelectorAll<SVGPathElement>('.svg-sign__path');
    paths.forEach((path, i) => {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length}`;
      path.style.setProperty('--path-dur', SVG_SIGNATURE_PATHS[i]?.dur || '0.8s');
      path.style.setProperty('--path-delay', SVG_SIGNATURE_PATHS[i]?.delay || '0s');
    });

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDrawing(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(secEl);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id="bio"
      ref={sectionRef}
      className={`relative border-y transition-colors duration-200 py-20 sm:py-28 ${
        isDark
          ? 'border-white/10 bg-[#0F1111] text-white'
          : 'border-black/10 bg-[#FBFAF4] text-[#0F1111]'
      }`}
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: Blue Horizon Mascot Medallion + Cloned 4-stroke Self-Drawing Signature */}
        <div className="relative flex flex-col items-center justify-center lg:col-span-5">
          <div
            className={`relative flex h-64 w-64 items-center justify-center rounded-3xl border p-6 shadow-2xl sm:h-80 sm:w-80 ${
              isDark ? 'border-white/12 bg-[#191B1B]' : 'border-black/10 bg-[#EFEDE7]'
            }`}
          >
            <img
              src="logo.png"
              alt="Blue Horizon Mascot Medallion"
              className="h-40 w-40 rounded-full object-cover shadow-xl ring-2 ring-[#C0FE04]/60 sm:h-48 sm:w-48"
            />
            <svg
              ref={svgRef}
              viewBox="0 0 320 154"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={`svg-sign pointer-events-none absolute -bottom-10 left-4 right-4 w-[90%] drop-shadow-[0_6px_20px_rgba(192,254,4,0.28)] ${
                drawing ? 'is-drawing' : ''
              }`}
              aria-hidden="true"
            >
              {SVG_SIGNATURE_PATHS.map((p, idx) => (
                <path
                  key={idx}
                  d={p.d}
                  stroke="#C0FE04"
                  strokeWidth={p.strokeWidth}
                  className="svg-sign__path"
                />
              ))}
            </svg>
          </div>
          <span
            className={`mt-12 font-mono-2 text-[10px] uppercase tracking-[0.22em] ${
              isDark ? 'text-[#C0FE04]' : 'text-[#0077BC]'
            }`}
          >
            {lang === 'en'
              ? 'HANOI → ATK DINH HOA → NUI COC LAKE → TAN CUONG → BA BE'
              : 'HÀ NỘI → ATK ĐỊNH HÓA → HỒ NÚI CỐC → TÂN CƯƠNG → BA BỂ'}
          </span>
        </div>

        {/* Right: Two-Tone Variable Width TikTokSans Manifesto */}
        <div className="space-y-6 lg:col-span-7">
          <div
            className={`font-mono-2 text-[11px] uppercase tracking-[0.22em] ${
              isDark ? 'text-[#C0FE04]' : 'text-[#0077BC]'
            }`}
          >
            <TextScramble
              text={lang === 'en' ? 'SYSTEMATIC CURATION · LOCAL HEART' : 'TƯ DUY HÀNH TRÌNH · BẢN SẮC BẢN ĐỊA'}
            />
          </div>

          <h2 className="font-wdth-120 text-3xl font-medium leading-[1.12] tracking-tight sm:text-5xl">
            <span className={isDark ? 'text-white' : 'text-[#0F1111]'}>
              {lang === 'en' ? 'Blue Horizon ' : 'Blue Horizon '}
            </span>
            <span className={isDark ? 'text-[#E6E8E8]/55' : 'text-[#363630]/60'}>
              {lang === 'en'
                ? 'is an experiential atelier crafting highland tea trails, karst lake voyages, and living heritage routes across Thai Nguyen.'
                : 'kiến tạo hành trình tinh tuyển qua những đồi chè Tân Cương, hồ núi đá vôi và di sản văn hóa Thái Nguyên.'}
            </span>
          </h2>

          <p
            className={`max-w-2xl text-sm leading-relaxed sm:text-base ${
              isDark ? 'text-[#E6E8E8]/72' : 'text-[#363630]/80'
            }`}
          >
            {lang === 'en'
              ? 'From 180-million-year karst caverns in Vo Nhai and Ba Be emerald lakes to single-origin tea roasting with Tan Cuong artisans, every coordinate is verified across all 92 administrative communes.'
              : 'Từ hang động karst 180 triệu năm ở Võ Nhai, mặt hồ Ba Bể đến nghệ thuật sao chè thủ công cùng nghệ nhân Tân Cương — mọi tọa độ đều được xác thực qua 92 xã/phường.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => document.getElementById('destinations')?.scrollIntoView({ behavior: 'smooth' })}
              className="dotted-hover cursor-pointer rounded-full bg-[#C0FE04] px-5 py-2.5 font-mono-2 text-xs font-bold uppercase tracking-wider text-[#0F1111] transition hover:brightness-105"
            >
              {lang === 'en' ? '16 Mapped Landmarks ↓' : '16 Điểm Đến Bản Đồ ↓'}
            </button>
            <span
              className={`rounded-full border px-4 py-2 font-mono-2 text-[11px] uppercase ${
                isDark
                  ? 'border-white/15 bg-[#191B1B] text-[#E6E8E8]/80'
                  : 'border-black/15 bg-[#EFEDE7] text-[#0F1111]/80'
              }`}
            >
              21.5942° N · 105.8482° E
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

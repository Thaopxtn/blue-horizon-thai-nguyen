import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Compass, MapPin, Sparkles } from 'lucide-react';
import type { SiteContent } from '../data';
import type { ThemeMode } from './Navbar';
import { WebGLStage } from './WebGLStage';
import { TextScramble } from './TextScramble';

interface HeroSectionProps {
  content: SiteContent;
  themeMode: ThemeMode;
}

const HERO_SLIDES = [
  {
    src: 'media/image24.webp',
    labelEn: 'Tan Cuong Tea Hills · Dawn Harvest',
    labelVi: 'Đồi Chè Tân Cương · Bình minh hái chè',
  },
  {
    src: 'media/image80.webp',
    labelEn: 'Ba Be National Park · Karst Mirror',
    labelVi: 'Vườn Quốc gia Ba Bể · Non nước đại ngàn',
  },
  {
    src: 'media/image77.webp',
    labelEn: 'Ban Ten Highland · 1,200 m Terraces',
    labelVi: 'Bản Tèn · Ruộng bậc thang độ cao 1.200 m',
  },
  {
    src: 'media/image14.webp',
    labelEn: 'Emerald Tea Valleys · Thai Nguyen',
    labelVi: 'Thung lũng Trà Xanh · Thái Nguyên',
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ content, themeMode }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const isDark = themeMode === 'night';

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIdx];
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      className={`relative flex min-h-dvh flex-col justify-between overflow-hidden pt-20 pb-8 sm:pt-24 sm:pb-10 transition-colors duration-200 ${
        isDark ? 'bg-[#0b0e10] text-white' : 'bg-[#f2efe6] text-[#0f1111]'
      }`}
    >
      {/* Subtle Scenic Backdrop (keeps center open for 3D Glass "xin chao" + stickers) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.src}
            src={slide.src}
            alt={content.lang === 'en' ? slide.labelEn : slide.labelVi}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1800ms] ease-out ${
              idx === slideIdx
                ? isDark
                  ? 'scale-105 opacity-18'
                  : 'scale-105 opacity-14'
                : 'scale-100 opacity-0'
            }`}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? 'radial-gradient(circle at 50% 42%, rgba(0,157,255,0.16) 0%, rgba(15,17,17,0.82) 65%, #0F1111 100%)'
              : 'radial-gradient(circle at 50% 42%, rgba(0,157,255,0.14) 0%, rgba(251,250,244,0.82) 65%, #FBFAF4 100%)',
          }}
        />
      </div>

      {/* Cloned WebGL Stage: 3D Chromatic Glass "thai nguyen"/"xin chào" + cursor.glb + FluidPush wake + 12 real stickers */}
      <div className="absolute inset-0 z-10">
        <WebGLStage themeMode={themeMode} lang={content.lang} />
      </div>

      {/* Top Subtle Eyebrow & Interactive Hint */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-2 sm:px-6 lg:px-8">
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 backdrop-blur-md ${
            isDark
              ? 'border-[#C0FE04]/45 bg-[#0F1111]/70 text-[#C0FE04]'
              : 'border-[#0F1111]/20 bg-[#FBFAF4]/80 text-[#0F1111]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-[#009DFF]" />
          <span className="font-mono-2 text-[10px] uppercase tracking-[0.2em]">
            <TextScramble text={content.hero.eyebrow} />
          </span>
        </div>

        <div
          className={`hidden items-center gap-3 rounded-full border px-3.5 py-1.5 backdrop-blur-md md:inline-flex ${
            isDark
              ? 'border-white/15 bg-[#0F1111]/65 text-white/80'
              : 'border-black/15 bg-[#FBFAF4]/80 text-black/80'
          }`}
        >
          <span className="font-mono-2 text-[10px] uppercase tracking-[0.16em]">
            {content.lang === 'en' ? 'CLICK FOR STICKER BURST ·' : 'CHẠM ĐỂ TUNG STICKER ·'}{' '}
            {content.lang === 'en' ? currentSlide.labelEn : currentSlide.labelVi}
          </span>
          <div className="flex items-center gap-1.5">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setSlideIdx(i)}
                aria-label={content.lang === 'en' ? s.labelEn : s.labelVi}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  i === slideIdx ? 'w-6 bg-[#C0FE04]' : 'w-2 bg-[#009DFF]/40 hover:bg-[#009DFF]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Open Center Stage — intentionally unobstructed so 3D Glass "xin chào" shines */}
      <div className="pointer-events-none relative z-20 min-h-[38svh] sm:min-h-[42svh]" />

      {/* Bottom Editorial Headline & Telemetry Deck (inspired by lethao hero anchor) */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.66, 0, 0.01, 1] }}
            className="lg:col-span-8"
          >
            <h1 className="font-wdth-120 text-[7.6vw] font-medium leading-[1.04] tracking-tight sm:text-[4vw] lg:text-[2.95vw]">
              <span className="block">{content.hero.titleLine1}</span>
              <span
                className={`mt-1 block ${
                  isDark ? 'text-[#C0FE04]' : 'text-[#0077BC]'
                }`}
              >
                {content.hero.titleLine2}
              </span>
            </h1>

            <p
              className={`mt-4 max-w-2xl text-sm leading-relaxed sm:text-base ${
                isDark ? 'text-[#E6E8E8]/75' : 'text-[#363630]/80'
              }`}
            >
              {content.hero.subtitle}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.14, ease: [0.66, 0, 0.01, 1] }}
            className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end"
          >
            <button
              type="button"
              onClick={() => scrollToSection('destinations')}
              className="dotted-hover group inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#C0FE04] px-6 py-3 font-mono-2 text-xs font-bold uppercase tracking-wider text-[#0F1111] shadow-xl shadow-[#C0FE04]/20 transition hover:brightness-105"
            >
              <MapPin className="h-4 w-4" />
              <span>{content.hero.primaryCta}</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('tours')}
              className={`dotted-hover inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border px-6 py-3 font-mono-2 text-xs font-medium uppercase tracking-wider backdrop-blur-md transition ${
                isDark
                  ? 'border-white/25 bg-[#0F1111]/75 text-white hover:border-[#C0FE04]'
                  : 'border-black/25 bg-[#FBFAF4]/85 text-[#0F1111] hover:border-[#009DFF]'
              }`}
            >
              <Compass className="h-4 w-4 text-[#009DFF]" />
              <span>{content.hero.secondaryCta}</span>
            </button>
          </motion.div>
        </div>

        {/* Telemetry Stats Row */}
        <div
          className={`mt-6 grid grid-cols-2 gap-3 rounded-2xl border p-4 backdrop-blur-xl sm:grid-cols-4 sm:gap-6 sm:p-5 ${
            isDark
              ? 'border-white/10 bg-[#191B1B]/75'
              : 'border-black/10 bg-[#EFEDE7]/85'
          }`}
        >
          {content.hero.stats.map((st) => (
            <div
              key={st.label}
              className={`border-l pl-3.5 first:border-l-0 first:pl-1 ${
                isDark ? 'border-white/15' : 'border-black/15'
              }`}
            >
              <div
                className={`font-wdth-120 text-2xl font-medium sm:text-3xl ${
                  isDark ? 'text-[#C0FE04]' : 'text-[#0077BC]'
                }`}
              >
                <TextScramble text={st.value} />
              </div>
              <div
                className={`mt-0.5 font-mono-2 text-[10px] uppercase tracking-wider sm:text-[11px] ${
                  isDark ? 'text-[#E6E8E8]/70' : 'text-[#363630]/75'
                }`}
              >
                {st.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

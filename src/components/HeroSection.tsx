import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Compass, MapPin, Sparkles } from 'lucide-react';
import type { SiteContent } from '../data';
import { WebGLStage } from './WebGLStage';
import { TextScramble } from './TextScramble';

interface HeroSectionProps {
  content: SiteContent;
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

export const HeroSection: React.FC<HeroSectionProps> = ({ content }) => {
  const [slideIdx, setSlideIdx] = useState(0);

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
      className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-gradient-to-b from-[#031442] via-[#062436] to-[#071A14] pt-24 pb-12"
    >
      {/* Subtle Atmospheric Photography Backdrop */}
      <div className="absolute inset-0 opacity-45">
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.src}
            src={slide.src}
            alt={content.lang === 'en' ? slide.labelEn : slide.labelVi}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1800ms] ease-out ${
              idx === slideIdx ? 'scale-105 opacity-100' : 'scale-100 opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-[#031442]/72 via-[#051F2B]/55 to-[#071A14]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#031442]/80 via-[#051F2B]/35 to-transparent" />
      </div>

      {/* Three.js WebGL 3D Stage (Volumetric Rays, Glass Knot, 3D Blue Horizon Medallion & Stamps) */}
      <div className="absolute inset-0 z-10">
        <WebGLStage />
      </div>

      {/* Main Editorial Hero Content */}
      <div className="relative z-20 mx-auto my-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C0FE04]/45 bg-[#04142E]/75 px-4 py-1.5 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#C0FE04]" />
              <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-[#C0FE04]">
                <TextScramble text={content.hero.eyebrow} />
              </span>
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[1.03] tracking-tight text-[#F7F4EB] sm:text-6xl lg:text-7xl">
              <span className="block">{content.hero.titleLine1}</span>
              <span className="mt-1 block italic text-[#D4A853]">{content.hero.titleLine2}</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F4F1E8]/88 sm:text-lg">
              {content.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('destinations')}
                className="dotted-hover group inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[#C0FE04] px-7 py-3.5 text-sm font-bold text-[#071A14] shadow-xl shadow-[#C0FE04]/25 transition hover:brightness-105"
              >
                <MapPin className="h-4 w-4" />
                <span>{content.hero.primaryCta}</span>
                <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('tours')}
                className="dotted-hover inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full border border-[#F7F4EB]/35 bg-[#04142E]/70 px-7 py-3.5 text-sm font-medium text-[#F7F4EB] backdrop-blur-md transition hover:border-[#C0FE04]"
              >
                <Compass className="h-4 w-4 text-[#D4A853]" />
                <span>{content.hero.secondaryCta}</span>
              </button>
            </div>
          </motion.div>

          {/* Right Caption & Scene Selector Pills */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.18 }}
            className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end"
          >
            <div className="rounded-2xl border border-white/15 bg-[#04142E]/75 p-4 backdrop-blur-md">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C0FE04]">
                {content.lang === 'en' ? '3D WebGL · Featured Panorama' : 'WebGL 3D · Khung cảnh Nổi bật'}
              </p>
              <p className="mt-1 text-sm font-medium text-[#F7F4EB]">
                {content.lang === 'en' ? currentSlide.labelEn : currentSlide.labelVi}
              </p>
              <div className="mt-3 flex items-center gap-2">
                {HERO_SLIDES.map((s, i) => (
                  <button
                    key={s.src}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    aria-label={content.lang === 'en' ? s.labelEn : s.labelVi}
                    className={`h-2 cursor-pointer rounded-full transition-all ${
                      i === slideIdx ? 'w-8 bg-[#C0FE04]' : 'w-2.5 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Stats Glass Bar */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/15 bg-[#051824]/80 p-4 backdrop-blur-xl sm:grid-cols-4 sm:gap-6 sm:p-5">
          {content.hero.stats.map((st) => (
            <div key={st.label} className="border-l border-[#C0FE04]/30 pl-3.5 first:border-l-0 first:pl-1">
              <div className="font-display text-2xl font-semibold text-[#C0FE04] sm:text-3xl">
                <TextScramble text={st.value} />
              </div>
              <div className="mt-0.5 text-xs text-[#F4F1E8]/78 sm:text-sm">{st.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

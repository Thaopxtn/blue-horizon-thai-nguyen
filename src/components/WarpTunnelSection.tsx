import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Language } from '../data';

interface WarpTunnelSectionProps {
  lang: Language;
}

const ScramblePhrase: React.FC<{ text: string; active: boolean }> = ({ text, active }) => {
  const chars = Array.from(text);
  return (
    <span className="inline-flex flex-wrap justify-center">
      {chars.map((ch, idx) => (
        <span
          key={`${text}-${idx}`}
          className={active ? 'hsst-char hsst-char-visible' : 'hsst-char'}
          style={{
            animationDelay: `${((idx * 37) % 14) * 28}ms`,
            minWidth: ch === ' ' ? '0.32em' : undefined,
          }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  );
};

export const WarpTunnelSection: React.FC<WarpTunnelSectionProps> = ({ lang }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / total));
      if (progress < 0.25) setBeat(0);
      else if (progress < 0.52) setBeat(1);
      else if (progress < 0.78) setBeat(2);
      else setBeat(3);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const container = canvasWrapRef.current;
    if (!container) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 120);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    container.appendChild(renderer.domElement);

    const streakCount = 460;
    const positions = new Float32Array(streakCount * 6);
    const colors = new Float32Array(streakCount * 6);
    const palette = [new THREE.Color('#38bdf8'), new THREE.Color('#C0FE04'), new THREE.Color('#D4A853'), new THREE.Color('#58B7AC')];

    for (let i = 0; i < streakCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.6 + Math.random() * 14;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const z = -Math.random() * 80;
      const len = 1.4 + Math.random() * 2.5;
      const c = palette[i % palette.length];

      positions[i * 6] = x;
      positions[i * 6 + 1] = y;
      positions[i * 6 + 2] = z;
      positions[i * 6 + 3] = x;
      positions[i * 6 + 4] = y;
      positions[i * 6 + 5] = z - len;

      colors[i * 6] = c.r;
      colors[i * 6 + 1] = c.g;
      colors[i * 6 + 2] = c.b;
      colors[i * 6 + 3] = c.r * 0.25;
      colors[i * 6 + 4] = c.g * 0.25;
      colors[i * 6 + 5] = c.b * 0.25;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const lines = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.78 })
    );
    scene.add(lines);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const animate = () => {
      const arr = geo.attributes.position.array as Float32Array;
      if (!prefersReduced) {
        for (let i = 0; i < streakCount; i++) {
          arr[i * 6 + 2] += 0.42;
          arr[i * 6 + 5] += 0.42;
          if (arr[i * 6 + 5] > 5) {
            const resetZ = -75 - Math.random() * 10;
            const len = 1.6 + Math.random() * 2.4;
            arr[i * 6 + 2] = resetZ;
            arr[i * 6 + 5] = resetZ - len;
          }
        }
        geo.attributes.position.needsUpdate = true;
      }
      renderer.render(scene, camera);
      if (!prefersReduced) rafId = window.requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const phrases =
    lang === 'en'
      ? {
          p1: 'CRAFTED WITH PASSION',
          p2: 'DEDICATED IN EVERY DETAIL',
          p4: 'EXPLORE A BRIGHTER TOMORROW',
          corners: [
            '92 communes united across mountain and valley.',
            '16 destinations mapped by local stewardship.',
            'Clarity in pricing. Wonder in every mile.',
            '51 ethnic cultures preserved through living tours.',
          ],
        }
      : {
          p1: 'SÁNG TẠO VỚI ĐAM MÊ',
          p2: 'TẬN TÂM TRONG TỪNG HÀNH TRÌNH',
          p4: 'VẠN DẶM BÌNH AN',
          corners: [
            '92 xã phường hội tụ từ đại ngàn đến phố thị.',
            '16 điểm đến được tuyển chọn với tâm huyết bản địa.',
            'Minh bạch chi phí. Trọn vẹn từng trải nghiệm.',
            '51 sắc màu dân tộc gìn giữ qua du lịch xanh.',
          ],
        };

  return (
    <section
      ref={sectionRef}
      className="warp-tunnel-section relative min-h-[2100px] bg-gradient-to-b from-[#041129] via-[#051B2E] to-[#071A14] text-white"
      aria-label="Immersive Journey Transition"
    >
      <div className="sticky top-0 flex h-dvh w-full items-center justify-center overflow-hidden">
        <div ref={canvasWrapRef} className="pointer-events-none absolute inset-0" />

        {/* Persistent Subtle Orbital Ellipses Frame (Full brightness on Beat 2) */}
        <svg
          width="344"
          height="344"
          viewBox="0 0 344 344"
          fill="none"
          className={`pointer-events-none absolute transition-all duration-700 ${
            beat === 2
              ? 'scale-100 opacity-95 drop-shadow-[0_0_24px_rgba(192,254,4,0.4)]'
              : 'scale-110 opacity-20'
          }`}
          aria-hidden="true"
        >
          <circle cx="172" cy="172" r="160" stroke="#C0FE04" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <ellipse cx="172" cy="172" rx="160" ry="62" stroke="#D4A853" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <ellipse
            cx="172"
            cy="172"
            rx="160"
            ry="62"
            transform="rotate(60 172 172)"
            stroke="#C0FE04"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
          <ellipse
            cx="172"
            cy="172"
            rx="160"
            ry="62"
            transform="rotate(120 172 172)"
            stroke="#58B7AC"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Stage Content */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 text-center">
          {beat === 0 && (
            <h3 className="font-display text-3xl font-semibold tracking-wider text-white sm:text-5xl lg:text-6xl">
              <ScramblePhrase text={phrases.p1} active={beat === 0} />
            </h3>
          )}

          {beat === 1 && (
            <h3 className="font-display text-3xl font-semibold tracking-wider text-[#C0FE04] sm:text-5xl lg:text-6xl">
              <ScramblePhrase text={phrases.p2} active={beat === 1} />
            </h3>
          )}

          {beat === 2 && (
            <div className="relative mx-auto flex max-w-4xl flex-col items-center justify-center">
              <div className="h-[220px]" aria-hidden="true" />
              <div className="mt-6 grid w-full gap-4 text-left font-mono text-xs text-white/85 sm:grid-cols-2 lg:grid-cols-4">
                {phrases.corners.map((c, idx) => (
                  <div key={idx} className="rounded-xl border border-white/15 bg-black/50 p-3 backdrop-blur-sm">
                    <span className="block text-[10px] text-[#C0FE04]">0{idx + 1}</span>
                    <span className="mt-1 block leading-relaxed">{c}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {beat === 3 && (
            <h3 className="font-display text-3xl font-semibold tracking-wider text-[#F2D28B] sm:text-5xl lg:text-6xl">
              <ScramblePhrase text={phrases.p4} active={beat === 3} />
            </h3>
          )}

          {/* Subtle progress indicator */}
          <div className="mt-10 flex items-center justify-center gap-2">
            {[0, 1, 2, 3].map((step) => (
              <span
                key={step}
                className={`h-1.5 rounded-full transition-all ${
                  beat === step ? 'w-10 bg-[#C0FE04]' : 'w-2.5 bg-white/30'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

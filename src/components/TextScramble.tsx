import React, { useCallback, useEffect, useRef, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+';

interface TextScrambleProps {
  text: string;
  className?: string;
  triggerOnHover?: boolean;
  triggerOnView?: boolean;
  highlightColorClass?: string;
}

export const TextScramble: React.FC<TextScrambleProps> = ({
  text,
  className = '',
  triggerOnHover = true,
  triggerOnView = true,
  highlightColorClass = 'text-[#C0FE04]',
}) => {
  const [rendered, setRendered] = useState<{ ch: string; scrambled: boolean }[]>(() =>
    Array.from(text).map((ch) => ({ ch, scrambled: false }))
  );
  const elRef = useRef<HTMLSpanElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const runScramble = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRendered(Array.from(text).map((ch) => ({ ch, scrambled: false })));
      return;
    }
    if (timerRef.current) window.clearInterval(timerRef.current);

    const target = Array.from(text);
    let frame = 0;
    const totalFrames = Math.max(12, Math.min(26, target.length + 6));

    timerRef.current = window.setInterval(() => {
      frame += 1;
      const revealLimit = Math.floor((frame / totalFrames) * target.length);
      setRendered(
        target.map((ch, idx) => {
          if (ch === ' ') return { ch: ' ', scrambled: false };
          if (idx < revealLimit) return { ch, scrambled: false };
          return {
            ch: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
            scrambled: true,
          };
        })
      );
      if (frame >= totalFrames) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setRendered(target.map((ch) => ({ ch, scrambled: false })));
      }
    }, 28);
  }, [text]);

  useEffect(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRendered(Array.from(text).map((ch) => ({ ch, scrambled: false })));
  }, [text]);

  useEffect(() => {
    if (!triggerOnView || !elRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          runScramble();
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(elRef.current);
    return () => obs.disconnect();
  }, [triggerOnView, runScramble]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  return (
    <span
      ref={elRef}
      onMouseEnter={triggerOnHover ? runScramble : undefined}
      className={`inline-block ${className}`}
    >
      {rendered.map((item, idx) => (
        <span key={idx} className={item.scrambled ? highlightColorClass : undefined}>
          {item.ch}
        </span>
      ))}
    </span>
  );
};

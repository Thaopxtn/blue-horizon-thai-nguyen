import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  gold: boolean;
}

export const TeaMistCanvas: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0.5;
    let pointerY = 0.4;

    const particles: Particle[] = Array.from({ length: 46 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00028,
      vy: -0.00012 - Math.random() * 0.00025,
      radius: 1.1 + Math.random() * 2.4,
      alpha: 0.16 + Math.random() * 0.38,
      gold: i % 3 !== 0,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!width || !height) return;
      pointerX = e.clientX / width;
      pointerY = e.clientY / height;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let t = 0;
    const drawFrame = () => {
      t += 0.007;
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric tea-mist ribbon waves
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        const baseY = height * (0.58 + layer * 0.13) + (pointerY - 0.5) * (14 * (layer + 1));
        ctx.moveTo(0, height);
        for (let x = 0; x <= width + 32; x += 32) {
          const wave =
            Math.sin(x * 0.0042 + t * (0.8 + layer * 0.25) + layer * 1.4 + (pointerX - 0.5) * 1.6) * (24 + layer * 10) +
            Math.cos(x * 0.0021 - t * 0.5 + layer) * 14;
          ctx.lineTo(x, baseY + wave);
        }
        ctx.lineTo(width, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, baseY - 40, 0, height);
        if (layer === 0) {
          grad.addColorStop(0, 'rgba(42, 123, 118, 0.14)');
          grad.addColorStop(1, 'rgba(7, 26, 20, 0)');
        } else if (layer === 1) {
          grad.addColorStop(0, 'rgba(247, 244, 235, 0.075)');
          grad.addColorStop(1, 'rgba(7, 26, 20, 0)');
        } else {
          grad.addColorStop(0, 'rgba(212, 168, 83, 0.08)');
          grad.addColorStop(1, 'rgba(7, 26, 20, 0)');
        }
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Floating morning tea-dew & golden sun motes
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -0.04) p.y = 1.04;
          if (p.x < -0.04) p.x = 1.04;
          if (p.x > 1.04) p.x = -0.04;
        }
        const px = p.x * width + (pointerX - 0.5) * 18;
        const py = p.y * height + (pointerY - 0.5) * 12;
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(212, 168, 83, ${p.alpha})`
          : `rgba(147, 214, 198, ${p.alpha * 0.85})`;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className={`pointer-events-none block h-full w-full ${className}`} aria-hidden="true" />;
};

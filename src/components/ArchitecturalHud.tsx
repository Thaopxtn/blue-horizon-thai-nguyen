import React, { useEffect, useState } from 'react';
import type { Language } from '../data';
import type { ThemeMode } from './Navbar';

interface ArchitecturalHudProps {
  lang: Language;
  themeMode: ThemeMode;
}

export const ArchitecturalHud: React.FC<ArchitecturalHudProps> = ({ lang, themeMode }) => {
  const [coords, setCoords] = useState({ x: 720, y: 450 });
  const [timeStr, setTimeStr] = useState('12:00');
  const [temp, setTemp] = useState<string>('23°C');
  const isDark = themeMode === 'night';

  useEffect(() => {
    const updateTime = () => {
      try {
        const fmt = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Ho_Chi_Minh',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setTimeStr(fmt);
      } catch {
        // Fallback retained
      }
    };
    updateTime();
    const tId = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(tId);
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setCoords({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=21.5942&longitude=105.8482&current_weather=true'
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.current_weather?.temperature !== undefined) {
          setTemp(`${Math.round(data.current_weather.temperature)}°C`);
        }
      })
      .catch(() => {
        // Offline fallback retained
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pad4 = (n: number) => n.toString().padStart(4, '0');

  return (
    <>
      {/* Fixed Full-Viewport mix-blend-difference 3x3 Crosshair Grid (cloned from lethao HUD) */}
      <svg
        className="pointer-events-none fixed inset-0 z-20 h-full w-full mix-blend-difference opacity-45"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <line x1="33.333%" y1="0" x2="33.333%" y2="100%" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <line x1="66.666%" y1="0" x2="66.666%" y2="100%" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <line x1="0" y1="33.333%" x2="100%" y2="33.333%" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <line x1="0" y1="66.666%" x2="100%" y2="66.666%" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        {[
          ['33.333%', '33.333%'],
          ['66.666%', '33.333%'],
          ['33.333%', '66.666%'],
          ['66.666%', '66.666%'],
        ].map(([cx, cy], idx) => (
          <g key={idx} opacity="0.55">
            <line x1={cx} y1={cy} x2={cx} y2={cy} stroke="#C0FE04" strokeWidth="5" strokeLinecap="square" />
          </g>
        ))}
      </svg>

      {/* Fixed Bottom Telemetry Bar (GMT+7 Weather · Live Coords · SMIL Wireframe Globe) */}
      <div className="pointer-events-none fixed bottom-3 left-0 right-0 z-40 hidden px-4 sm:block sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between font-mono-2 text-[10px] uppercase tracking-wider">
          <div
            className={`pointer-events-auto dotted-hover rounded-full border px-3 py-1 backdrop-blur-md shadow-lg ${
              isDark
                ? 'border-white/15 bg-[#0F1111]/85 text-white'
                : 'border-black/15 bg-[#FBFAF4]/90 text-[#0F1111]'
            }`}
          >
            <span>GMT+7 THÁI NGUYÊN {timeStr}</span>
            <span className={`ml-2 ${isDark ? 'text-[#C0FE04]' : 'text-[#0077BC]'}`}>{temp}</span>
          </div>

          <div
            className={`pointer-events-auto dotted-hover rounded-full border px-3 py-1 tabular-nums backdrop-blur-md shadow-lg ${
              isDark
                ? 'border-white/15 bg-[#0F1111]/85 text-white'
                : 'border-black/15 bg-[#FBFAF4]/90 text-[#0F1111]'
            }`}
          >
            <span>{pad4(coords.x)} X </span>
            <span className={isDark ? 'text-[#C0FE04]' : 'text-[#0077BC]'}>{pad4(coords.y)} Y</span>
          </div>

          <div
            className={`pointer-events-auto flex items-center gap-2 rounded-full border p-1.5 backdrop-blur-md shadow-lg ${
              isDark
                ? 'border-white/15 bg-[#0F1111]/85 text-[#C0FE04]'
                : 'border-black/15 bg-[#FBFAF4]/90 text-[#0077BC]'
            }`}
            title={lang === 'en' ? 'Global Thai Nguyen Horizon' : 'Kết nối Thái Nguyên'}
          >
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1.2" />
              <line x1="3" y1="16" x2="29" y2="16" stroke="currentColor" strokeWidth="0.9" />
              <line x1="16" y1="3" x2="16" y2="29" stroke="currentColor" strokeWidth="0.9" />
              <ellipse cx="16" cy="16" rx="13" ry="5.5" stroke="currentColor" strokeWidth="0.9" />
              <ellipse cx="16" cy="16" rx="6" ry="13" stroke="#C0FE04" strokeWidth="1.1">
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  additive="sum"
                  values="1 1; 0.2 1; 1 1"
                  dur="2.6s"
                  repeatCount="indefinite"
                />
              </ellipse>
            </svg>
          </div>
        </div>
      </div>
    </>
  );
};

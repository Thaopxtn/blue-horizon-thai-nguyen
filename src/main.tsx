import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

async function preloadReferenceFonts() {
  if (typeof FontFace === 'undefined' || !('fonts' in document)) return;
  const base = import.meta.env.BASE_URL || '/';
  const specs: Array<[string, string, FontFaceDescriptors]> = [
    ['tiktok', `${base}fonts/TikTokSans.ttf`, { display: 'block', weight: '100 900' }],
    ['mono', `${base}fonts/GeistMono[wght].ttf`, { display: 'block', weight: '100 900' }],
    ['tronica-mono', `${base}fonts/DepartureMono-Regular.otf`, { display: 'block', weight: '400' }],
  ];
  await Promise.allSettled(
    specs.map(async ([family, url, desc]) => {
      const face = new FontFace(family, `url("${url}")`, desc);
      await face.load();
      document.fonts.add(face);
    })
  );
}

void preloadReferenceFonts();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

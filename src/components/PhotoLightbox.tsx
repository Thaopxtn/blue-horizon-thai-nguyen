import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { MediaAsset } from '../data';

interface PhotoLightboxProps {
  images: MediaAsset[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  images,
  activeIndex,
  onClose,
  onChangeIndex,
}) => {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % images.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, images.length, onClose, onChangeIndex]);

  if (activeIndex === null || !images[activeIndex]) return null;
  const current = images[activeIndex];

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#0F1111]/95 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={current.caption}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close gallery"
        className="dotted-hover absolute right-5 top-5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#141717]/90 text-white transition hover:border-[#C0FE04] hover:text-[#C0FE04]"
      >
        <X className="h-5 w-5" />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((activeIndex - 1 + images.length) % images.length);
            }}
            aria-label="Previous image"
            className="dotted-hover absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#141717]/90 text-white transition hover:border-[#C0FE04] hover:text-[#C0FE04]"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((activeIndex + 1) % images.length);
            }}
            aria-label="Next image"
            className="dotted-hover absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#141717]/90 text-white transition hover:border-[#C0FE04] hover:text-[#C0FE04]"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      <figure
        className="flex max-h-[88vh] max-w-5xl flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={current.src}
          alt={current.caption}
          className="max-h-[75vh] w-auto rounded-2xl border border-white/12 object-contain shadow-2xl"
        />
        <figcaption className="flex flex-wrap items-center justify-center gap-3 text-center">
          <span className="text-sm font-medium text-white sm:text-base">{current.caption}</span>
          {current.credit && (
            <span className="rounded-full bg-[#C0FE04] px-3 py-0.5 font-mono-2 text-[10px] font-bold uppercase text-[#0F1111]">
              {current.credit}
            </span>
          )}
          {images.length > 1 && (
            <span className="font-mono-2 text-xs text-white/60">
              {activeIndex + 1} / {images.length}
            </span>
          )}
        </figcaption>
      </figure>
    </div>
  );
};

import React from 'react';
import type { Language, SiteContent } from '../data';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  content: SiteContent;
  lang: Language;
  onToggleLang: (lang: Language) => void;
}

export const Footer: React.FC<FooterProps> = ({ content, lang, onToggleLang }) => {
  return (
    <footer className="border-t border-white/10 bg-[#05120E] py-12 text-[#F4F1E8]/80">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="flex items-center gap-3.5">
          <BrandLogo size={44} />
          <div>
            <div className="font-display text-xl font-semibold text-[#F7F4EB]">
              {content.nav.brandName} Travel
            </div>
            <p className="text-xs text-[#F4F1E8]/65">{content.aboutContact.footerTagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          {content.nav.links.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              className="transition hover:text-[#D4A853]"
            >
              {l.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => onToggleLang(lang === 'en' ? 'vi' : 'en')}
            className="cursor-pointer rounded-full border border-[#D4A853]/40 px-3 py-1 font-mono text-[11px] text-[#D4A853] hover:bg-[#D4A853] hover:text-[#071A14]"
          >
            {lang === 'en' ? 'Tiếng Việt' : 'English'}
          </button>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-7xl border-t border-white/8 px-4 pt-6 text-center text-xs text-[#F4F1E8]/50 sm:px-6 lg:px-8">
        {content.aboutContact.footerCopyright}
      </div>
    </footer>
  );
};

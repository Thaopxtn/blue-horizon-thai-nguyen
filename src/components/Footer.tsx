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
    <footer className="border-t border-line bg-b-alt py-12 text-l2 transition-colors duration-300">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="flex items-center gap-3.5">
          <BrandLogo size={44} />
          <div>
            <div className="font-wdth-120 text-xl font-medium text-l1">
              {content.nav.brandName} Travel
            </div>
            <p className="text-xs text-l2">{content.aboutContact.footerTagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono-2 text-[11px] uppercase tracking-wider">
          {content.nav.links.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              className="dotted-link text-l2 transition hover:text-l1"
            >
              {l.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => onToggleLang(lang === 'en' ? 'vi' : 'en')}
            className="dotted-hover cursor-pointer rounded-full border border-line bg-surface-2 px-3.5 py-1 font-mono-2 text-[11px] text-lime-adaptive transition hover:bg-[#C0FE04] hover:text-[#0F1111]"
          >
            {lang === 'en' ? 'Tiếng Việt' : 'English'}
          </button>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-7xl border-t border-line px-4 pt-6 text-center font-mono-2 text-[11px] uppercase tracking-wider text-l3 sm:px-6 lg:px-8">
        {content.aboutContact.footerCopyright}
      </div>
    </footer>
  );
};

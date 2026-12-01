import { enContent } from './en';
import { viContent } from './vi';
import type { Language, SiteContent } from './types';

export function getSiteContent(lang: Language): SiteContent {
  return lang === 'vi' ? viContent : enContent;
}

export * from './types';
export { ADMIN_UNITS } from './adminUnits';

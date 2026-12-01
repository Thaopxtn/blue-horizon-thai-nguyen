import React, { useState } from 'react';
import { Check, Clock, Copy, Mail, MapPin, Phone, Send, ShieldCheck } from 'lucide-react';
import type { SiteContent } from '../data';
import { TextScramble } from './TextScramble';
import { FooterCntStage } from './FooterCntStage';

interface AboutContactSectionProps {
  content: SiteContent;
}

export const AboutContactSection: React.FC<AboutContactSectionProps> = ({ content }) => {
  const { aboutContact, toursSection } = content;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [tourName, setTourName] = useState(toursSection.tours[1]?.name ?? '');
  const [guests, setGuests] = useState('4');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [brief, setBrief] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const summary =
      content.lang === 'en'
        ? [
            '=== BLUE HORIZON TRAVEL — CUSTOM TRIP INQUIRY ===',
            `Guest: ${name || 'Valued Traveler'} (${email || 'Contact TBD'})`,
            `Selected Itinerary: ${tourName}`,
            `Group Size: ${guests} travelers`,
            `Target Date: ${date || 'Flexible'}`,
            `Notes: ${notes || 'Standard twin-share & local tea experience'}`,
            `Concierge Desk: ${aboutContact.conciergePhone} | ${aboutContact.conciergeEmail}`,
          ].join('\n')
        : [
            '=== BLUE HORIZON TRAVEL — PHIẾU YÊU CẦU TƯ VẤN TOUR ===',
            `Khách hàng: ${name || 'Quý khách'} (${email || 'Chưa cung cấp'})`,
            `Hành trình: ${tourName}`,
            `Số lượng: ${guests} khách`,
            `Ngày dự kiến: ${date || 'Linh hoạt'}`,
            `Ghi chú riêng: ${notes || 'Tiêu chuẩn đoàn & trải nghiệm trà Tân Cương'}`,
            `Hỗ trợ trực tiếp: ${aboutContact.conciergePhone} | ${aboutContact.conciergeEmail}`,
          ].join('\n');
    setBrief(summary);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!brief) return;
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section id="about" className="relative bg-[#0F1111] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Monumental 3D Glass ("Vạn sự như ý" cnt.gltf) + 3-Row Contact Banner cloned from lethao */}
        <div className="relative mb-16 overflow-hidden rounded-3xl border border-white/12 bg-[#0b0e10] px-6 py-16 text-center shadow-2xl sm:px-14 sm:py-24">
          <div className="pointer-events-none absolute inset-0 z-0 opacity-85">
            <FooterCntStage isDark />
          </div>
          <div className="relative z-10">
            <div className="font-mono-2 text-[11px] uppercase tracking-[0.26em] text-[#C0FE04]">
              <TextScramble
                text={
                  content.lang === 'en'
                    ? 'EXPLORE A BRIGHTER TOMORROW · THÁI NGUYÊN'
                    : 'VẠN SỰ NHƯ Ý · KHÁM PHÁ THÁI NGUYÊN'
                }
              />
            </div>
            <h2 className="mt-6 font-wdth-120 text-[12vw] font-medium uppercase leading-[0.88] tracking-tight text-white sm:text-[8.5vw] lg:text-[6.2vw]">
              <span className="block">
                <TextScramble
                  text={content.lang === 'en' ? "LET'S" : 'CÙNG'}
                  triggerOnHover
                />
              </span>
              <span className="block text-[#64C3FF]">
                <TextScramble
                  text={content.lang === 'en' ? 'EXPLORE' : 'KIẾN TẠO'}
                  triggerOnHover
                />
              </span>
              <span className="block text-[#C0FE04]">
                <TextScramble
                  text={content.lang === 'en' ? 'THAI NGUYEN' : 'THÁI NGUYÊN'}
                  triggerOnHover
                />
              </span>
            </h2>
          </div>
        </div>

        {/* About Blue Horizon Travel Manifesto */}
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A853]">
              {aboutContact.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-5xl">
              {aboutContact.title}
            </h2>
            <h3 className="mt-6 font-display text-2xl font-semibold text-[#F2D28B]">
              {aboutContact.manifestoTitle}
            </h3>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#F4F1E8]/85 sm:text-base">
              {aboutContact.manifestoParagraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6 lg:grid-cols-1">
            {aboutContact.values.map((val) => (
              <div
                key={val.title}
                className="rounded-2xl border border-white/12 bg-[#071A14]/75 p-5"
              >
                <h4 className="font-display text-xl font-semibold text-[#D4A853]">{val.title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#F4F1E8]/80">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Visitor's Rights & Sustainable Charter (6 Pillars) */}
        <div className="mt-20 rounded-3xl border border-[#D4A853]/30 bg-[#071A14]/85 p-6 sm:p-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#77B99D]">
                <ShieldCheck className="h-4 w-4 text-[#D4A853]" />
                <span>{content.lang === 'en' ? 'Visitor Charter' : 'Cam kết Bảo vệ Du khách'}</span>
              </div>
              <h3 className="mt-2 font-display text-3xl font-semibold text-[#F7F4EB]">
                {aboutContact.rightsTitle}
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm text-[#F4F1E8]/75">{aboutContact.rightsSubtitle}</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {aboutContact.rights.map((pillar) => (
              <div
                key={pillar.number}
                className="rounded-2xl border border-white/10 bg-[#0B241B] p-5 transition hover:border-[#D4A853]/55"
              >
                <span className="font-mono text-xs font-bold text-[#D4A853]">{pillar.number}</span>
                <h4 className="mt-2 font-display text-xl font-semibold text-[#F7F4EB]">{pillar.title}</h4>
                <p className="mt-2 text-xs leading-relaxed text-[#F4F1E8]/78 sm:text-sm">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact & Interactive Custom Trip Request */}
        <div id="contact" className="mt-16 grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 rounded-3xl border border-white/12 bg-[#0B241B] p-7 lg:col-span-5">
            <h3 className="font-display text-3xl font-semibold text-[#F7F4EB]">{aboutContact.contactTitle}</h3>
            <p className="text-sm leading-relaxed text-[#F4F1E8]/80">{aboutContact.contactSubtitle}</p>

            <div className="space-y-4 border-t border-white/10 pt-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A853]" />
                <span>{aboutContact.officeAddress}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A853]" />
                <span>{aboutContact.conciergeHours}</span>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A853]" />
                <span className="font-mono">{aboutContact.conciergePhone}</span>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A853]" />
                <span className="font-mono">{aboutContact.conciergeEmail}</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/12 bg-[#F7F4EB] p-6 text-[#13221C] sm:p-8 lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="bh-name" className="block text-xs font-semibold uppercase tracking-wide text-[#0F2D23]">
                    {aboutContact.formLabels.name}
                  </label>
                  <input
                    id="bh-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#13221C]/15 bg-white px-3.5 py-2.5 text-sm text-[#13221C]"
                  />
                </div>
                <div>
                  <label htmlFor="bh-contact" className="block text-xs font-semibold uppercase tracking-wide text-[#0F2D23]">
                    {aboutContact.formLabels.email}
                  </label>
                  <input
                    id="bh-contact"
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#13221C]/15 bg-white px-3.5 py-2.5 text-sm text-[#13221C]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="bh-tour" className="block text-xs font-semibold uppercase tracking-wide text-[#0F2D23]">
                    {aboutContact.formLabels.tour}
                  </label>
                  <select
                    id="bh-tour"
                    value={tourName}
                    onChange={(e) => setTourName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#13221C]/15 bg-white px-3.5 py-2.5 text-sm text-[#13221C]"
                  >
                    {toursSection.tours.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.code} · {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bh-guests" className="block text-xs font-semibold uppercase tracking-wide text-[#0F2D23]">
                    {aboutContact.formLabels.guests}
                  </label>
                  <input
                    id="bh-guests"
                    type="number"
                    min={1}
                    max={100}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#13221C]/15 bg-white px-3.5 py-2.5 text-sm text-[#13221C]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bh-date" className="block text-xs font-semibold uppercase tracking-wide text-[#0F2D23]">
                  {aboutContact.formLabels.date}
                </label>
                <input
                  id="bh-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#13221C]/15 bg-white px-3.5 py-2.5 text-sm text-[#13221C]"
                />
              </div>

              <div>
                <label htmlFor="bh-notes" className="block text-xs font-semibold uppercase tracking-wide text-[#0F2D23]">
                  {aboutContact.formLabels.notes}
                </label>
                <textarea
                  id="bh-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#13221C]/15 bg-white px-3.5 py-2.5 text-sm text-[#13221C]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F2D23] px-6 py-3 text-sm font-semibold text-[#F7F4EB] transition hover:bg-[#164032]"
              >
                <Send className="h-4 w-4 text-[#D4A853]" />
                <span>{aboutContact.formLabels.submit}</span>
              </button>
            </form>

            {brief && (
              <div className="mt-5 rounded-2xl border border-[#0F2D23]/20 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0F2D23]">
                    {aboutContact.formLabels.successTitle}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#D4A853] px-3 py-1.5 text-xs font-semibold text-[#071A14]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? content.ui.copied : content.ui.copyItinerary}</span>
                  </button>
                </div>
                <p className="mt-1 text-xs text-[#465B52]">{aboutContact.formLabels.successBody}</p>
                <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-[#F7F4EB] p-3 font-mono text-xs text-[#13221C]">
                  {brief}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Send,
  Youtube,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SCHOOL_INFO, UI_COPY } from '../data/schoolContent';
import {
  EMAIL_REGEX,
  FIELD_LIMITS,
  sanitizeText,
  type ActivePage,
  type Language,
} from '../types';
import { AccessibleImage } from './AccessibleImage';

interface FooterProps {
  language: Language;
  onNavigate: (page: ActivePage) => void;
  onToggleLanguage: (lang: Language) => void;
}

export const Footer: React.FC<FooterProps> = ({
  language,
  onNavigate,
  onToggleLanguage,
}) => {
  const copy = UI_COPY[language];
  const [quickEmail, setQuickEmail] = useState('');
  const [quickSent, setQuickSent] = useState(false);
  const [quickError, setQuickError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const handleGo = (page: ActivePage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickEmail.trim();
    if (!EMAIL_REGEX.test(cleaned)) {
      setQuickError(
        language === 'en' ? 'Enter a valid email address.' : 'Andika imeyili yemewe.'
      );
      return;
    }

    setSending(true);
    setQuickError(null);
    try {
      await addDoc(collection(db, 'inquiries'), {
        senderName: 'Newsletter & Updates Subscriber',
        email: sanitizeText(cleaned, FIELD_LIMITS.emailMax),
        phone: '',
        topic: 'general',
        message:
          'Subscribed via website footer to receive school announcements and admissions updates.',
        status: 'new',
        staffReplyNote: '',
        senderUid: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setQuickSent(true);
      setQuickEmail('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'inquiries');
      } catch {
        setQuickError(
          'Unable to subscribe right now. Please try the Contact page.'
        );
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <footer className="bg-[#0B2475] text-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Column 1: Brand & Bio (White transparent crest directly on dark blue) */}
          <div className="md:col-span-3 space-y-4">
            <div className="flex items-center gap-3">
              <AccessibleImage
                src="/assets/logo.png"
                alt="Jill Barham TSS School Crest"
                className="h-12 w-auto object-contain"
              />
              <div>
                <p className="font-display text-base font-bold tracking-wide text-white">
                  JILL BARHAM
                </p>
                <p className="text-[11px] uppercase tracking-wider text-[#E0B145]">
                  Technical Secondary School
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-white/80">
              {language === 'en'
                ? 'Nurturing young minds in Cyangugu with strong Christian values, RTB-accredited technical skills, and holistic development since 1994.'
                : 'Ishuri ry’Imyuga n’Ubumenyingiro ryemewe na RTB, ritegura urubyiruko mu bumenyi ngiro n’indangagaciro kuva mu 1994.'}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={`mailto:${SCHOOL_INFO.email}`}
                aria-label="Email Jill Barham TSS"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white/90 hover:border-[#E0B145] hover:text-[#E0B145] transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={`https://instagram.com/${SCHOOL_INFO.instagram}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white/90 hover:border-[#E0B145] hover:text-[#E0B145] transition-colors"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white/90 hover:border-[#E0B145] hover:text-[#E0B145] transition-colors"
              >
                <Youtube className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">
              {language === 'en' ? 'Quick Links' : 'Ibice By’Urubuga'}
            </h2>
            <ul className="space-y-2 text-xs text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => handleGo('home')}
                  className="hover:text-[#E0B145]"
                >
                  {copy.nav.home}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleGo('about')}
                  className="hover:text-[#E0B145]"
                >
                  {copy.nav.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleGo('academics')}
                  className="hover:text-[#E0B145]"
                >
                  {copy.nav.academics}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleGo('admissions')}
                  className="hover:text-[#E0B145]"
                >
                  {language === 'en' ? 'Admissions' : 'Kwiyandikisha'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleGo('gallery')}
                  className="hover:text-[#E0B145]"
                >
                  {copy.nav.gallery}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleGo('contact')}
                  className="hover:text-[#E0B145]"
                >
                  {copy.nav.contact}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Information */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">
              {language === 'en' ? 'Information' : 'Amakuru'}
            </h2>
            <ul className="space-y-2 text-xs text-white/80">
              <li>
                <a
                  href={SCHOOL_INFO.babyeyiPdfUrl}
                  download="jill-barham-babyeyi-circular.pdf"
                  className="hover:text-[#E0B145]"
                >
                  {language === 'en'
                    ? 'Babyeyi Circular (PDF)'
                    : 'Inyandiko ya Babyeyi'}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleGo('events')}
                  className="hover:text-[#E0B145]"
                >
                  {copy.nav.events}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleGo('staff')}
                  className="text-[#E0B145] font-semibold hover:underline"
                >
                  {copy.nav.staffPortal}
                </button>
              </li>
              <li className="pt-2">
                <span className="block mb-1.5 text-[11px] uppercase tracking-wider text-white/60">
                  {language === 'en' ? 'Language' : 'Ururimi'}
                </span>
                <div className="inline-flex gap-1 rounded bg-[#1034A6] p-0.5">
                  <button
                    type="button"
                    onClick={() => onToggleLanguage('en')}
                    className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                      language === 'en'
                        ? 'bg-[#E0B145] text-[#0F172A]'
                        : 'text-white/80'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLanguage('kin')}
                    className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                      language === 'kin'
                        ? 'bg-[#E0B145] text-[#0F172A]'
                        : 'text-white/80'
                    }`}
                  >
                    Kinyarwanda
                  </button>
                </div>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Us */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">
              {language === 'en' ? 'Contact Us' : 'Twandikire'}
            </h2>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E0B145]"
                  aria-hidden="true"
                />
                <span>Cyangugu, Rusizi District, Rwanda</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone
                  className="h-3.5 w-3.5 shrink-0 text-[#E0B145]"
                  aria-hidden="true"
                />
                <a
                  href="tel:+250784931009"
                  className="font-mono-tabular hover:text-[#E0B145]"
                >
                  {SCHOOL_INFO.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail
                  className="h-3.5 w-3.5 shrink-0 text-[#E0B145]"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${SCHOOL_INFO.email}`}
                  className="truncate hover:text-[#E0B145]"
                >
                  {SCHOOL_INFO.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Clock
                  className="h-3.5 w-3.5 shrink-0 text-[#E0B145]"
                  aria-hidden="true"
                />
                <span>Mon – Fri: 7:30 AM – 5:00 PM</span>
              </li>
            </ul>
          </div>

          {/* Column 5: Working Updates / Newsletter Form */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">
              {language === 'en' ? 'School Updates' : 'Amakuru y’Ikigo'}
            </h2>
            <p className="text-xs leading-relaxed text-white/80">
              {language === 'en'
                ? 'Subscribe to receive admissions dates, Babyeyi circulars, and campus news.'
                : 'Iyandikishe kugira ngo ubone amakuru ku iyandikisha n’ibikorwa by’ikigo.'}
            </p>
            {quickSent ? (
              <p
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1034A6] px-3 py-2.5 text-xs font-medium text-[#E0B145]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {language === 'en'
                  ? 'Subscribed! Our office has your email.'
                  : 'Byagenze neza! Imeyili yawe yakiriwe.'}
              </p>
            ) : (
              <form onSubmit={handleQuickSubscribe} className="space-y-2">
                <div className="flex">
                  <label htmlFor="footer-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-email"
                    type="email"
                    value={quickEmail}
                    onChange={(e) => setQuickEmail(e.target.value)}
                    placeholder={
                      language === 'en' ? 'Enter your email' : 'Andika imeyili yawe'
                    }
                    className="min-h-[40px] w-full rounded-l-md border border-white/20 bg-[#1034A6] px-3 text-xs text-white placeholder:text-white/50 focus:border-[#E0B145] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    aria-label="Subscribe to school updates"
                    className="inline-flex min-h-[40px] items-center justify-center rounded-r-md bg-white px-3 text-[#1034A6] hover:bg-[#E0B145] hover:text-[#0F172A] transition-colors disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                {quickError && (
                  <p className="text-[11px] text-[#E0B145]">{quickError}</p>
                )}
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/75 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SCHOOL_INFO.fullName}. All Rights
            Reserved.
          </p>
          <p>
            {language === 'en' ? SCHOOL_INFO.dioceseEn : SCHOOL_INFO.dioceseKin}{' '}
            · RTB Accredited
          </p>
        </div>
      </div>
    </footer>
  );
};

import React, { useEffect, useState } from 'react';
import {
  FileDown,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { SCHOOL_INFO, UI_COPY } from '../data/schoolContent';
import type { ActivePage, Language } from '../types';
import { AccessibleImage } from './AccessibleImage';

interface HeaderProps {
  activePage: ActivePage;
  language: Language;
  onNavigate: (page: ActivePage) => void;
  onToggleLanguage: (lang: Language) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activePage,
  language,
  onNavigate,
  onToggleLanguage,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const copy = UI_COPY[language];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const navItems: { id: ActivePage; label: string }[] = [
    { id: 'home', label: copy.nav.home },
    { id: 'about', label: copy.nav.about },
    { id: 'academics', label: copy.nav.academics },
    {
      id: 'admissions',
      label: language === 'en' ? 'Admissions' : 'Kwiyandikisha',
    },
    { id: 'gallery', label: copy.nav.gallery },
    { id: 'contact', label: copy.nav.contact },
  ];

  const drawerItems: { id: ActivePage; label: string }[] = [
    { id: 'home', label: copy.nav.home },
    { id: 'about', label: copy.nav.about },
    { id: 'academics', label: copy.nav.academics },
    {
      id: 'admissions',
      label: language === 'en' ? 'Admissions' : 'Kwiyandikisha',
    },
    { id: 'events', label: copy.nav.events },
    { id: 'gallery', label: copy.nav.gallery },
    { id: 'contact', label: copy.nav.contact },
  ];

  const handleSelect = (page: ActivePage) => {
    onNavigate(page);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full">
      <a href="#main-content" className="skip-link">
        {copy.skipToMain}
      </a>

      {/* Top Egyptian Blue Utility Bar */}
      <div className="hidden bg-[#1034A6] text-white lg:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs">
          <div className="flex items-center gap-5 py-2 text-white/90">
            <a
              href="tel:+250784931009"
              className="inline-flex items-center gap-1.5 font-mono-tabular hover:text-[#E0B145] transition-colors whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 text-[#E0B145]" aria-hidden="true" />
              {SCHOOL_INFO.phone}
            </a>
            <a
              href={`mailto:${SCHOOL_INFO.email}`}
              className="inline-flex items-center gap-1.5 hover:text-[#E0B145] transition-colors whitespace-nowrap"
            >
              <Mail className="h-3.5 w-3.5 text-[#E0B145]" aria-hidden="true" />
              {SCHOOL_INFO.email}
            </a>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <MapPin className="h-3.5 w-3.5 text-[#E0B145]" aria-hidden="true" />
              Cyangugu, Rusizi, Rwanda
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleSelect('events')}
              className="py-2 text-white/90 hover:text-[#E0B145] transition-colors whitespace-nowrap"
            >
              {copy.nav.events}
            </button>

            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center gap-1 rounded bg-[#0B2475] p-0.5"
            >
              <button
                type="button"
                onClick={() => onToggleLanguage('en')}
                aria-pressed={language === 'en'}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  language === 'en'
                    ? 'bg-[#E0B145] text-[#0F172A]'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onToggleLanguage('kin')}
                aria-pressed={language === 'kin'}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  language === 'kin'
                    ? 'bg-[#E0B145] text-[#0F172A]'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                KIN
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleSelect('staff')}
              className="py-2 text-white/90 hover:text-[#E0B145] transition-colors whitespace-nowrap"
            >
              {copy.nav.staffPortal}
            </button>

            <button
              type="button"
              onClick={() => handleSelect('admissions')}
              className="bg-[#E0B145] px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#0F172A] hover:bg-[#D4A130] transition-colors whitespace-nowrap"
            >
              {copy.nav.applyNow}
            </button>
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Crest (Transparent PNG) + School Lockup */}
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <AccessibleImage
              src="/assets/logo-crest.png"
              alt="Jill Barham TSS Crest"
              className="h-12 w-auto object-contain"
            />
            <span className="flex flex-col leading-tight">
              <span className="font-display text-lg font-bold tracking-tight text-[#1034A6]">
                JILL BARHAM
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                Technical Secondary School
              </span>
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6"
          >
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 min-h-[40px] px-1 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 ${
                    isActive
                      ? 'border-[#1034A6] text-[#1034A6]'
                      : 'border-transparent text-[#475569] hover:text-[#1034A6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelect('events')}
              aria-label={
                language === 'en' ? 'Search events and news' : 'Shakisha ibikorwa'
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#475569] hover:bg-[#EFF3FA] hover:text-[#1034A6] transition-colors"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => handleSelect('admissions')}
              className="rounded-md bg-[#E0B145] px-3 py-2 text-xs font-bold text-[#0F172A] whitespace-nowrap"
            >
              {language === 'en' ? 'Apply' : 'Iyandikishe'}
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={
                language === 'en' ? 'Open side navigation menu' : 'Fungura menu'
              }
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#1034A6] hover:bg-[#EFF3FA]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Mobile Navigation Drawer / Side Menu */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={
            language === 'en' ? 'Mobile navigation menu' : 'Menu y’urubuga'
          }
          id="mobile-navigation-drawer"
        >
          {/* Backdrop Overlay */}
          <button
            type="button"
            aria-label={language === 'en' ? 'Close navigation menu' : 'Funga menu'}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#081B59]/60 backdrop-blur-xs transition-opacity"
          />

          {/* Side Menu Panel */}
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col justify-between overflow-y-auto bg-white shadow-2xl">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#1034A6] px-4 py-4 text-white">
                <div className="flex items-center gap-2.5">
                  <AccessibleImage
                    src="/assets/logo.png"
                    alt="Jill Barham TSS Crest"
                    className="h-10 w-auto object-contain"
                  />
                  <div className="leading-tight">
                    <p className="font-display text-sm font-bold tracking-wide text-white">
                      JILL BARHAM TSS
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-[#E0B145]">
                      Cyangugu · RTB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={language === 'en' ? 'Close menu' : 'Funga'}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/90 hover:bg-white/15"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav aria-label="Mobile side menu" className="p-3 space-y-1">
                {drawerItems.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3.5 text-left text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#1034A6] text-white'
                          : 'text-[#0F172A] hover:bg-[#EFF3FA] hover:text-[#1034A6]'
                      }`}
                    >
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Drawer Quick Actions */}
              <div className="border-t border-[#E2E8F0] px-4 py-4 space-y-3">
                <button
                  type="button"
                  onClick={() => handleSelect('admissions')}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#E0B145] px-4 text-xs font-bold uppercase tracking-wider text-[#0F172A] hover:bg-[#D4A130]"
                >
                  {copy.nav.applyNow}
                </button>

                <a
                  href={SCHOOL_INFO.babyeyiPdfUrl}
                  download="jill-barham-babyeyi-circular.pdf"
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-xs font-semibold text-[#1034A6] hover:border-[#1034A6]"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  {language === 'en'
                    ? 'Babyeyi Circular (PDF)'
                    : 'Inyandiko ya Babyeyi'}
                </a>
              </div>
            </div>

            {/* Drawer Footer: Language & Staff Portal */}
            <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                  {language === 'en' ? 'Language / Ururimi' : 'Ururimi'}
                </p>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#E2E8F0]/70 p-1">
                  <button
                    type="button"
                    onClick={() => onToggleLanguage('en')}
                    className={`min-h-[36px] rounded-md text-xs font-semibold transition-colors ${
                      language === 'en'
                        ? 'bg-white text-[#1034A6] shadow-xs'
                        : 'text-[#475569]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLanguage('kin')}
                    className={`min-h-[36px] rounded-md text-xs font-semibold transition-colors ${
                      language === 'kin'
                        ? 'bg-white text-[#1034A6] shadow-xs'
                        : 'text-[#475569]'
                    }`}
                  >
                    Kinyarwanda
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelect('staff')}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#1034A6]/25 bg-white px-3 text-xs font-semibold text-[#1034A6] hover:bg-[#1034A6] hover:text-white transition-colors"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.nav.staffPortal}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

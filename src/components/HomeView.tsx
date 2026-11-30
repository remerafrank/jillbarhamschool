import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  FileDown,
  GraduationCap,
  HeartHandshake,
  Laptop,
  MapPin,
  TrendingUp,
  Users,
  Utensils,
} from 'lucide-react';
import { GALLERY_ITEMS, SCHOOL_INFO, UI_COPY } from '../data/schoolContent';
import type {
  ActivePage,
  Announcement,
  CampusEvent,
  Language,
  Program,
  TradeOption,
} from '../types';
import { AccessibleImage } from './AccessibleImage';

interface HomeViewProps {
  language: Language;
  programs: Program[];
  announcements: Announcement[];
  events: CampusEvent[];
  onNavigate: (page: ActivePage) => void;
  onApplyTrade: (trade: TradeOption) => void;
}

const HERO_SLIDES = [
  {
    id: 'slide-1',
    imageUrl: '/assets/campus-hero.jpg',
    alt: 'Jill Barham Technical Secondary School campus in Cyangugu, Rwanda',
  },
  {
    id: 'slide-2',
    imageUrl: '/assets/campus-1.jpg',
    alt: 'Jill Barham TSS academic courtyard and classrooms',
  },
  {
    id: 'slide-3',
    imageUrl: '/assets/campus-2.jpg',
    alt: 'Jill Barham TSS student campus grounds',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  language,
  programs,
  announcements,
  events,
  onNavigate,
  onApplyTrade,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const copy = UI_COPY[language];
  const activeSlide = HERO_SLIDES[slideIdx];
  const visibleAnnouncements = announcements.filter((a) => a.active).slice(0, 3);
  const upcomingEvents = events.slice(0, 3);

  const handlePrevSlide = () => {
    setSlideIdx((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const getTradeIcon = (code: string) => {
    if (code.includes('NIT')) return <Cpu className="h-5 w-5" aria-hidden="true" />;
    if (code.includes('TOR')) return <Compass className="h-5 w-5" aria-hidden="true" />;
    if (code.includes('FBO')) return <Utensils className="h-5 w-5" aria-hidden="true" />;
    return <TrendingUp className="h-5 w-5" aria-hidden="true" />;
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. Full-Bleed Campus Hero Carousel */}
      <section
        aria-label="Campus showcase"
        className="relative min-h-[470px] sm:min-h-[540px] overflow-hidden bg-[#0B2475]"
      >
        <AccessibleImage
          src={activeSlide.imageUrl}
          alt={activeSlide.alt}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#081B59]/90 via-[#081B59]/65 to-[#081B59]/25"
        />

        <div className="relative z-10 mx-auto flex min-h-[470px] sm:min-h-[540px] max-w-6xl flex-col justify-center px-12 sm:px-14 lg:px-8 py-16">
          <div className="max-w-xl">
            <h1
              className="font-display font-semibold tracking-tight text-white [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.6rem)', lineHeight: 1.12 }}
            >
              {copy.hero.titlePrefix}
              <br />
              {copy.hero.titleLineTwoStart}{' '}
              <span className="text-[#E0B145]">{copy.hero.titleHighlight}</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-white/90">
              {copy.hero.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#E0B145] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0F172A] hover:bg-[#D4A130] transition-colors whitespace-nowrap"
              >
                {copy.hero.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/60 bg-[#0B2475]/60 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xs hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                {copy.hero.secondaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Prev / Next Controls */}
        <button
          type="button"
          onClick={handlePrevSlide}
          aria-label="Previous campus photo"
          className="absolute left-3 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/30 text-white hover:bg-black/55 transition-colors"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleNextSlide}
          aria-label="Next campus photo"
          className="absolute right-3 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/30 text-white hover:bg-black/55 transition-colors"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Carousel Dots */}
        <div className="absolute bottom-14 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Show campus slide ${idx + 1}`}
              aria-current={slideIdx === idx ? 'true' : undefined}
              className={`h-2.5 rounded-full transition-all ${
                slideIdx === idx ? 'w-6 bg-[#E0B145]' : 'w-2.5 bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Floating 5-Column Feature Strip */}
      <section aria-label="Campus highlights" className="relative z-20 mx-auto -mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white shadow-md sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
          <div className="flex items-center gap-3.5 p-5">
            <Award className="h-7 w-7 shrink-0 text-[#1034A6]" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                {language === 'en' ? 'RTB Accredited' : 'Yemewe na RTB'}
              </p>
              <p className="text-xs text-[#475569]">
                {language === 'en' ? 'National TVET standards' : 'Amashami yemewe'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-5">
            <Laptop className="h-7 w-7 shrink-0 text-[#1034A6]" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                {language === 'en' ? 'Modern Labs' : 'Ibikoresho Ngiro'}
              </p>
              <p className="text-xs text-[#475569]">
                {language === 'en' ? 'Networking & culinary labs' : 'Mudasobwa n’ubutetsi'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-5">
            <Users className="h-7 w-7 shrink-0 text-[#1034A6]" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                {language === 'en' ? '500 Students' : 'Abanyeshuri 500'}
              </p>
              <p className="text-xs text-[#475569]">
                {language === 'en' ? '250 Boys · 250 Girls' : '250 Abahungu · 250 Abakobwa'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-5">
            <HeartHandshake className="h-7 w-7 shrink-0 text-[#1034A6]" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                {language === 'en' ? 'Holistic Growth' : 'Uburere Bwuzuye'}
              </p>
              <p className="text-xs text-[#475569]">
                {language === 'en' ? 'Faith · Skills · Character' : 'Ukwemera · Ubumenyi'}
              </p>
            </div>
          </div>

          <a
            href={SCHOOL_INFO.babyeyiPdfUrl}
            download="jill-barham-babyeyi-circular.pdf"
            className="flex items-center gap-3.5 p-5 hover:bg-[#F8FAFC] transition-colors rounded-b-xl lg:rounded-b-none lg:rounded-r-xl"
          >
            <FileDown className="h-7 w-7 shrink-0 text-[#1034A6]" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#1034A6] underline underline-offset-2">
                {language === 'en' ? 'Babyeyi Circular' : 'Inyandiko ya Babyeyi'}
              </p>
              <p className="text-xs text-[#475569]">
                {language === 'en' ? 'Download parent PDF' : 'Manura PDF y’ababyeyi'}
              </p>
            </div>
          </a>
        </div>
      </section>

      {/* 3. Welcome to Jill Barham TSS (2-Column Split) */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm lg:col-span-6">
            <AccessibleImage
              src="/assets/campus-1.jpg"
              alt="Jill Barham TSS students and academic campus in Cyangugu"
              className="h-72 w-full object-cover sm:h-96"
            />
          </div>

          <div className="space-y-5 lg:col-span-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
                {language === 'en' ? 'Welcome To' : 'Ikaze Muri'}
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#0F172A] sm:text-4xl">
                {SCHOOL_INFO.name}
              </h2>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
              {language === 'en'
                ? 'Founded in 1994 by Rt. Rev. Kenneth Barham and the Anglican Diocese of Cyangugu—and officially opened in 1998—Jill Barham Technical Secondary School empowers young women and men with accredited vocational skills, academic discipline, and community leadership.'
                : 'Yashinzwe mu 1994 na Diyosezi ya Cyangugu mu Itorero Angilikani, Jill Barham TSS itanga uburezi bw’imyuga n’ubumenyingiro bwemewe na RTB kugira ngo urubyiruko rwubake ejo hazaza heza.'}
            </p>

            {/* 4-Column Stat Row */}
            <div className="grid grid-cols-2 gap-4 border-y border-[#E2E8F0] py-5 sm:grid-cols-4">
              <div>
                <p className="font-display text-2xl font-bold text-[#1034A6]">RTB</p>
                <p className="mt-0.5 text-xs text-[#475569]">
                  {language === 'en' ? 'Accreditation' : 'Icyemezo'}
                </p>
              </div>
              <div>
                <p className="font-mono-tabular text-2xl font-bold text-[#0F172A]">500</p>
                <p className="mt-0.5 text-xs text-[#475569]">
                  {language === 'en' ? 'Students' : 'Abanyeshuri'}
                </p>
              </div>
              <div>
                <p className="font-mono-tabular text-2xl font-bold text-[#0F172A]">1994</p>
                <p className="mt-0.5 text-xs text-[#475569]">
                  {language === 'en' ? 'Founded Year' : 'Yashinzwe'}
                </p>
              </div>
              <div>
                <p className="font-mono-tabular text-2xl font-bold text-[#0F172A]">18</p>
                <p className="mt-0.5 text-xs text-[#475569]">
                  {language === 'en' ? 'Faculty & Staff' : 'Abakozi'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1034A6] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1943C2] transition-colors"
            >
              {language === 'en' ? 'Read More About Us' : 'Menya Byinshi Kuri Twe'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Academics Spotlight ("Explore. Learn. Excel." + Circular Growth Photo) */}
      <section className="bg-white py-16 border-y border-[#E2E8F0]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
                  {language === 'en' ? 'Academics' : 'Amasomo'}
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-[#0F172A]">
                  {language === 'en'
                    ? 'Explore. Learn. Excel.'
                    : 'Sobanukirwa. Iga. Tera Imbere.'}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {programs.slice(0, 4).map((prog) => {
                  const title =
                    language === 'kin' && prog.nameKin ? prog.nameKin : prog.name;
                  return (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => onApplyTrade((prog.code as TradeOption) || 'NIT')}
                      className="group flex flex-col items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 text-center transition-all hover:border-[#1034A6] hover:bg-white hover:shadow-sm"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1034A6]/10 text-[#1034A6] group-hover:bg-[#1034A6] group-hover:text-white transition-colors">
                        {getTradeIcon(prog.code)}
                      </div>
                      <h3 className="mt-4 font-display text-base font-semibold text-[#0F172A]">
                        {prog.code}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#1034A6] line-clamp-2">
                        {title}
                      </p>
                      <p className="mt-2 font-mono-tabular text-[11px] text-[#475569]">
                        {prog.levels}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Circular Photo + Overlapping Green Growth Card */}
            <div className="flex flex-col items-center lg:col-span-4">
              <div className="relative flex flex-col items-center">
                <div className="h-56 w-56 overflow-hidden rounded-full border-4 border-white shadow-lg sm:h-64 sm:w-64">
                  <AccessibleImage
                    src="/assets/news-academic.jpg"
                    alt="Students working with ultrasonic sensors at Jill Barham TSS"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="-mt-8 relative z-10 w-64 rounded-xl bg-[#1034A6] px-5 py-4 text-center text-white shadow-md">
                  <p className="font-display text-lg font-semibold">
                    {language === 'en' ? 'Holistic Growth' : 'Uburere Bwuzuye'}
                  </p>
                  <p className="mt-1 text-xs text-[#E0B145]">
                    {language === 'en'
                      ? 'Faith · Technical Skill · Character'
                      : 'Ukwemera · Umwuga · Imyitwarire'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Practical Training & Trades (4 Photo Cards with Overlapping Circular Badges) */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 space-y-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
            {language === 'en' ? 'Facilities & Trades' : 'Amashami n’Ibikorwa Ngiro'}
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#0F172A]">
            {language === 'en'
              ? 'Practical Training Workshops'
              : 'Aho Amasomo Ngiro Atagirwa'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {programs.slice(0, 4).map((prog) => {
            const title =
              language === 'kin' && prog.nameKin ? prog.nameKin : prog.name;
            const summary =
              language === 'kin' && prog.summaryKin
                ? prog.summaryKin
                : prog.summary;

            return (
              <article
                key={prog.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="h-44 overflow-hidden bg-[#EFF3FA]">
                  <AccessibleImage
                    src={prog.imageUrl}
                    alt={`${title} practical lab`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="relative flex flex-1 flex-col justify-between px-5 pb-5 pt-0">
                  <div>
                    <div className="-mt-6 mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#1034A6] text-white ring-4 ring-white shadow-sm">
                      {getTradeIcon(prog.code)}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                      {title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#475569]">
                      {summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onApplyTrade((prog.code as TradeOption) || 'NIT')}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1034A6] hover:underline underline-offset-4 self-start"
                  >
                    {language === 'en'
                      ? `Apply for ${prog.code}`
                      : `Iyandikishe muri ${prog.code}`}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate('academics')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#1034A6] bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1034A6] hover:bg-[#1034A6] hover:text-white transition-colors"
          >
            {language === 'en' ? 'View All Trades & Academics' : 'Reba Amashami Yose'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 6. Student Life 5-Photo Strip + Live Announcements & Events */}
      <section className="bg-white py-16 border-t border-[#E2E8F0]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
                  {language === 'en' ? 'Student Life' : 'Ubuzima ku Kigo'}
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-[#0F172A]">
                  {language === 'en'
                    ? 'Learning Beyond Classrooms'
                    : 'Amasomo Ngiro n’Ubuzima bw’Abanyeshuri'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0F172A] hover:border-[#1034A6] hover:text-[#1034A6]"
              >
                {language === 'en' ? 'View Gallery' : 'Reba Amafoto'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {GALLERY_ITEMS.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="group overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#EFF3FA] text-left"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <AccessibleImage
                      src={item.imageUrl}
                      alt={language === 'en' ? item.captionEn : item.captionKin}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Live Database Announcements & Upcoming Events */}
          <div className="grid grid-cols-1 gap-8 border-t border-[#E2E8F0] pt-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                  {language === 'en' ? 'School Bulletins' : 'Amatangazo y’Ikigo'}
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('events')}
                  className="text-xs font-semibold text-[#1034A6] hover:underline"
                >
                  {language === 'en' ? 'See all' : 'Yose'}
                </button>
              </div>
              <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                {visibleAnnouncements.map((item) => {
                  const title =
                    language === 'kin' && item.titleKin ? item.titleKin : item.title;
                  return (
                    <article key={item.id} className="p-4">
                      <div className="flex items-center gap-2 text-xs text-[#475569]">
                        <span
                          className={`font-semibold ${
                            item.priority === 'urgent'
                              ? 'text-[#B45309]'
                              : 'text-[#1034A6]'
                          }`}
                        >
                          {item.priority === 'urgent' ? 'Urgent Notice' : item.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                      </div>
                      <h4 className="mt-1 font-display text-base font-semibold text-[#0F172A]">
                        {title}
                      </h4>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                  {language === 'en' ? 'Upcoming Campus Calendar' : 'Ibikorwa Biteganyijwe'}
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('events')}
                  className="text-xs font-semibold text-[#1034A6] hover:underline"
                >
                  {language === 'en' ? 'Full calendar' : 'Gahunda zose'}
                </button>
              </div>
              <div className="space-y-3">
                {upcomingEvents.map((evt) => {
                  const title =
                    language === 'kin' && evt.titleKin ? evt.titleKin : evt.title;
                  return (
                    <article
                      key={evt.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                          <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#1034A6]">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            {evt.eventDate}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{evt.timeLabel}</span>
                        </div>
                        <h4 className="font-display text-base font-semibold text-[#0F172A]">
                          {title}
                        </h4>
                        <p className="flex items-center gap-1.5 text-xs text-[#475569]">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          {evt.location}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate('events')}
                        className="inline-flex min-h-[36px] shrink-0 items-center rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#1034A6] hover:border-[#1034A6]"
                      >
                        {language === 'en' ? 'Details' : 'Reba'}
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 7. Deep Forest Green Admissions Callout Banner */}
          <div className="rounded-2xl bg-[#1034A6] px-6 py-8 text-white shadow-sm sm:px-10">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="flex items-center gap-4">
                <GraduationCap
                  className="h-10 w-10 shrink-0 text-[#E0B145]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    {copy.sections.ctaTitle}
                  </h2>
                </div>
              </div>

              <p className="max-w-sm border-white/20 text-sm text-white/85 lg:border-l lg:pl-6">
                {copy.sections.ctaSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('admissions')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#E0B145] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0F172A] hover:bg-[#D4A130] transition-colors whitespace-nowrap"
                >
                  {language === 'en' ? 'Apply Now' : 'Iyandikishe'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  {language === 'en' ? 'Enquire' : 'Baza'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

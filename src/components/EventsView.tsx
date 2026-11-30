import React, { useState } from 'react';
import { Calendar, MapPin, Search, Accessibility } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/schoolContent';
import type {
  Announcement,
  CampusEvent,
  EventCategory,
  Language,
} from '../types';
import { AccessibleImage } from './AccessibleImage';

interface EventsViewProps {
  language: Language;
  events: CampusEvent[];
  announcements: Announcement[];
}

export const EventsView: React.FC<EventsViewProps> = ({
  language,
  events,
  announcements,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | EventCategory>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredEvents = events.filter((evt) => {
    const matchesCat =
      categoryFilter === 'all' || evt.category === categoryFilter;
    const title = (
      language === 'kin' && evt.titleKin ? evt.titleKin : evt.title
    ).toLowerCase();
    const desc = evt.description.toLowerCase();
    const loc = evt.location.toLowerCase();
    const matchesQuery =
      !normalizedQuery ||
      title.includes(normalizedQuery) ||
      desc.includes(normalizedQuery) ||
      loc.includes(normalizedQuery);
    return matchesCat && matchesQuery;
  });

  const activeAnnouncements = announcements.filter((a) => a.active);

  const categories: { id: 'all' | EventCategory; labelEn: string; labelKin: string }[] = [
    { id: 'all', labelEn: 'All Events', labelKin: 'Ibikorwa Byose' },
    { id: 'academic', labelEn: 'Academic', labelKin: 'Amasomo' },
    { id: 'arts', labelEn: 'Arts & Culture', labelKin: 'Umuco n’Impano' },
    { id: 'athletics', labelEn: 'Athletics', labelKin: 'Imikino' },
    { id: 'community', labelEn: 'Community', labelKin: 'Umuryango' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      {/* Header & Filter Bar */}
      <div className="border-b border-[#E2E8F0] pb-8">
        <p className="text-sm font-medium text-[#1034A6]">
          {language === 'en'
            ? 'Campus Life, Bulletins & Calendar'
            : 'Ubuzima bwo ku Kigo, Amatangazo n’Ibikorwa'}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#0F172A] sm:text-4xl [text-wrap:balance]">
          {language === 'en'
            ? 'School Announcements & Upcoming Events'
            : 'Amatangazo y’Ikigo n’Ibikorwa Biteganyijwe'}
        </h1>

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter events by category"
            className="flex flex-wrap items-center gap-1 self-start rounded-lg bg-[#F1F5F9] p-1"
          >
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={categoryFilter === cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`min-h-[38px] rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  categoryFilter === cat.id
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {language === 'en' ? cat.labelEn : cat.labelKin}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <label htmlFor="event-search" className="sr-only">
              {language === 'en' ? 'Search events' : 'Shakisha ibikorwa'}
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]"
              aria-hidden="true"
            />
            <input
              id="event-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'en'
                  ? 'Search events or locations...'
                  : 'Shakisha igikorwa cyangwa aho kibera...'
              }
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-4 text-sm text-[#0F172A] placeholder:text-[#475569]/70"
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Announcements & Filtered Events */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section
          aria-labelledby="bulletins-heading"
          className="space-y-4 lg:col-span-5"
        >
          <h2
            id="bulletins-heading"
            className="font-display text-xl font-semibold text-[#0F172A]"
          >
            {language === 'en'
              ? 'Official School Bulletins'
              : 'Amatangazo Yemewe y’Ikigo'}
          </h2>
          <div className="space-y-4">
            {activeAnnouncements.length === 0 ? (
              <p className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#475569]">
                {language === 'en'
                  ? 'No active school bulletins at this time.'
                  : 'Nta matangazo mashya ahari ubu.'}
              </p>
            ) : (
              activeAnnouncements.map((item) => {
                const title =
                  language === 'kin' && item.titleKin ? item.titleKin : item.title;
                const summary =
                  language === 'kin' && item.summaryKin
                    ? item.summaryKin
                    : item.summary;
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                      <span
                        className={`font-semibold ${
                          item.priority === 'urgent'
                            ? 'text-[#B45309]'
                            : 'text-[#1034A6]'
                        }`}
                      >
                        {item.priority === 'urgent'
                          ? language === 'en'
                            ? 'Urgent Notice'
                            : 'Byihutirwa'
                          : item.priority === 'notice'
                            ? language === 'en'
                              ? 'School Notice'
                              : 'Itangazo'
                            : language === 'en'
                              ? 'Campus News'
                              : 'Amakuru'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-[#0F172A]">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {summary}
                    </p>
                  </article>
                );
              })
            )}
          </div>
        </section>

        <section
          aria-labelledby="calendar-heading"
          className="space-y-4 lg:col-span-7"
        >
          <div className="flex items-center justify-between">
            <h2
              id="calendar-heading"
              className="font-display text-xl font-semibold text-[#0F172A]"
            >
              {language === 'en' ? 'Campus Calendar' : 'Gahunda z’Ikigo'}
            </h2>
            <span className="font-mono-tabular text-xs text-[#475569]">
              {filteredEvents.length}{' '}
              {language === 'en' ? 'scheduled' : 'biteganyijwe'}
            </span>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center">
              <p className="font-display text-lg font-semibold text-[#0F172A]">
                {language === 'en'
                  ? 'No events match your current filter.'
                  : 'Nta bikorwa bihuye n’ibyo washakishije.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#1034A6] px-4 py-2 text-sm font-semibold text-white"
              >
                {language === 'en' ? 'Reset Filters' : 'Subiza Uko Byari Bimeze'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredEvents.map((evt) => {
                const title =
                  language === 'kin' && evt.titleKin ? evt.titleKin : evt.title;
                return (
                  <article
                    key={evt.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-6"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                      <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#1034A6]">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {evt.eventDate}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{evt.timeLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{evt.category}</span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-semibold text-[#0F172A]">
                      {title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {evt.description}
                    </p>

                    <div className="mt-4 flex flex-col gap-2 border-t border-[#E2E8F0] pt-4 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1034A6]" aria-hidden="true" />
                        {evt.location}
                      </span>
                      {evt.accessibilityNotes && (
                        <span className="inline-flex items-center gap-1.5 text-[#1034A6]">
                          <Accessibility className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          {evt.accessibilityNotes}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Campus Photo Archive */}
      <section aria-labelledby="gallery-heading" className="space-y-6 pt-4">
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2
            id="gallery-heading"
            className="font-display text-2xl font-semibold text-[#0F172A]"
          >
            {language === 'en'
              ? 'Campus Life & Student Practicums'
              : 'Ubuzima bw’Abanyeshuri n’Amasomo Ngiro'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {GALLERY_ITEMS.map((item) => (
            <figure
              key={item.id}
              className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
            >
              <AccessibleImage
                src={item.imageUrl}
                alt={language === 'en' ? item.captionEn : item.captionKin}
                className="h-48 w-full object-cover"
              />
              <figcaption className="p-4 text-sm font-medium text-[#0F172A]">
                {language === 'en' ? item.captionEn : item.captionKin}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
};

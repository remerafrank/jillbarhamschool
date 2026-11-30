import React, { useState } from 'react';
import { GALLERY_ITEMS, type GalleryPhoto } from '../data/schoolContent';
import type { Language } from '../types';
import { AccessibleImage } from './AccessibleImage';

interface GalleryViewProps {
  language: Language;
}

export const GalleryView: React.FC<GalleryViewProps> = ({ language }) => {
  const [filter, setFilter] = useState<'all' | GalleryPhoto['category']>('all');

  const categories: {
    id: 'all' | GalleryPhoto['category'];
    labelEn: string;
    labelKin: string;
  }[] = [
    { id: 'all', labelEn: 'All Photos', labelKin: 'Amafoto Yose' },
    { id: 'campus', labelEn: 'Campus', labelKin: 'Ikigo' },
    { id: 'nit', labelEn: 'Networking (NIT)', labelKin: 'Ikoranabuhanga' },
    { id: 'tor', labelEn: 'Tourism (TOR)', labelKin: 'Ubukerarugendo' },
    { id: 'fbo', labelEn: 'Hospitality (FBO)', labelKin: 'Amahoteli' },
    { id: 'student_life', labelEn: 'Student Life', labelKin: 'Ubuzima ku Kigo' },
  ];

  const items =
    filter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === filter);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-col justify-between gap-6 border-b border-[#E2E8F0] pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
            {language === 'en' ? 'Campus Gallery' : 'Amafoto y’Ikigo'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#0F172A] sm:text-4xl">
            {language === 'en'
              ? 'Learning Beyond Classrooms'
              : 'Ubuzima bw’Abanyeshuri n’Amasomo Ngiro'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569]">
            {language === 'en'
              ? 'Real moments from Jill Barham TSS workshops, field study excursions in Kitabi and Nyungwe, and campus cultural celebrations.'
              : 'Amafoto y’ukuri yerekana amasomo ngiro, ingendo shuri, n’ibitaramo by’abanyeshuri muri Jill Barham TSS.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter campus photos"
          className="flex flex-wrap items-center gap-1 self-start rounded-lg bg-[#F1F5F4] p-1"
        >
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={filter === cat.id}
              onClick={() => setFilter(cat.id)}
              className={`min-h-[36px] rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === cat.id
                  ? 'bg-[#1034A6] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {language === 'en' ? cat.labelEn : cat.labelKin}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <figure
            key={item.id}
            className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs"
          >
            <div className="aspect-[4/3] overflow-hidden bg-[#F1F5F4]">
              <AccessibleImage
                src={item.imageUrl}
                alt={language === 'en' ? item.captionEn : item.captionKin}
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </div>
            <figcaption className="p-4 text-sm font-medium text-[#0F172A]">
              {language === 'en' ? item.captionEn : item.captionKin}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};

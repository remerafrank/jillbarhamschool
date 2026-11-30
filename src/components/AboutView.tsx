import React from 'react';
import { FileDown, Mail } from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolContent';
import type { Language, LeadershipMember } from '../types';
import { AccessibleImage } from './AccessibleImage';

interface AboutViewProps {
  language: Language;
  leadership: LeadershipMember[];
}

export const AboutView: React.FC<AboutViewProps> = ({
  language,
  leadership,
}) => {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      {/* Heritage Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-8 lg:col-span-7">
          <div>
            <p className="text-sm font-medium text-[#1034A6]">
              {language === 'en'
                ? 'Our Heritage · Founded 1994'
                : 'Amateka y’Ikigo · Kuva mu 1994'}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[#0F172A] sm:text-4xl [text-wrap:balance]">
              {language === 'en'
                ? 'Built to empower young Rwandans through practical dignity and work.'
                : 'Ikigo cyashinzwe kugira ngo kihe urubyiruko ubumenyingiro n’icyerekezo.'}
            </h1>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#475569]">
              <p>
                {language === 'en'
                  ? 'Jill Barham Technical Secondary School was established in 1994 by the Anglican Diocese of Cyangugu under the vision of former Bishop Rt. Rev. Kenneth Barham. After disruption during the 1994 tragedy, the school reopened in September 1995 with secretarial studies aimed at creating meaningful employment for survivors.'
                  : 'Jill Barham TSS yatangijwe mu 1994 na Diyosezi ya Cyangugu mu Itorero Angilikani ku gitekerezo cy’Umwepisikopi Rt. Rev. Kenneth Barham. Nyuma yo gusubukurwa muri Nzeri 1995, ikigo cyatangiranye ishami ry’ubunyamabanga mu rwego rwo gufasha urubyiruko kubona imirimo.'}
              </p>
              <p>
                {language === 'en'
                  ? 'Named in honor of Jill Barham, the school was officially inaugurated on 19 September 1998 by His Excellency Paul Kagame. Today, accredited by the Rwanda TVET Board (RTB), the campus serves 500 students with balanced enrollment across Networking, Tourism, Food & Beverage Operations, and Accounting.'
                  : 'Ikigo cyahawe izina rya Jill Barham, gifungurwa ku mugaragaro ku wa 19 Nzeri 1998 na Nyakubahwa Perezida Paul Kagame. Ubu kikaba cyakira abanyeshuri 500 mu mashami yemewe na RTB.'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#E2E8F0] pt-6">
            <a
              href={SCHOOL_INFO.babyeyiPdfUrl}
              download="jill-barham-babyeyi-circular.pdf"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1034A6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1943C2]"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              {language === 'en'
                ? 'Download Babyeyi Circular (PDF)'
                : 'Manura Inyandiko ya Babyeyi (PDF)'}
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#EFF3FA] lg:col-span-5">
          <AccessibleImage
            src="/assets/campus-1.jpg"
            alt="Jill Barham TSS campus courtyard and academic buildings"
            className="h-72 w-full object-cover lg:h-full"
          />
        </div>
      </section>

      {/* Dynamic School Leadership & Administration Directory */}
      <section aria-labelledby="leadership-heading" className="space-y-6">
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2
            id="leadership-heading"
            className="font-display text-2xl font-semibold text-[#0F172A] sm:text-3xl"
          >
            {language === 'en'
              ? 'School Leadership & Administration'
              : 'Abayobozi b’Ikigo'}
          </h2>
          <p className="mt-1.5 text-sm text-[#475569]">
            {language === 'en'
              ? 'Dedicated administrators guiding academic rigor, student welfare, and transparent governance.'
              : 'Abayobozi bashinzwe ireme ry’uburezi, imibereho myiza y’abanyeshuri, n’imicungire y’ikigo.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {leadership.map((member) => {
            const roleLabel =
              language === 'kin' && member.roleKin ? member.roleKin : member.roleEn;
            const bioLabel =
              language === 'kin' && member.bioKin
                ? member.bioKin
                : member.bioEn || '';
            return (
              <article
                key={member.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EFF3FA]">
                  <AccessibleImage
                    src={member.imageUrl || '/assets/staff-chance.jpg'}
                    alt={`${member.name}, ${member.roleEn} at Jill Barham TSS`}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold text-[#1034A6]">
                      {roleLabel}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#0F172A]">
                      {member.name}
                    </h3>
                    {bioLabel && (
                      <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                        {bioLabel}
                      </p>
                    )}
                  </div>
                  <a
                    href={`mailto:${member.email}`}
                    className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 border-t border-[#E2E8F0] pt-3 text-xs font-semibold text-[#1034A6] hover:underline underline-offset-4"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{member.email}</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

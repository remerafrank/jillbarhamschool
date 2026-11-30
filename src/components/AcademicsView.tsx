import React, { useState } from 'react';
import { ArrowRight, BookOpen, Users } from 'lucide-react';
import type { Language, Program, ProgramDivision, TradeOption } from '../types';
import { AccessibleImage } from './AccessibleImage';

interface AcademicsViewProps {
  language: Language;
  programs: Program[];
  onApplyTrade: (trade: TradeOption) => void;
}

export const AcademicsView: React.FC<AcademicsViewProps> = ({
  language,
  programs,
  onApplyTrade,
}) => {
  const [divisionFilter, setDivisionFilter] = useState<'all' | ProgramDivision>(
    'all'
  );

  const filteredPrograms =
    divisionFilter === 'all'
      ? programs
      : programs.filter((p) => p.division === divisionFilter);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-col justify-between gap-6 border-b border-[#E2E8F0] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#1034A6]">
            {language === 'en'
              ? 'Rwanda TVET Board (RTB) Accredited Curriculum'
              : 'Integanyanyigisho Zemewe na RTB'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#0F172A] sm:text-4xl [text-wrap:balance]">
            {language === 'en'
              ? 'Academic Trades & Career Pathways'
              : 'Amashami y’Ubumenyingiro n’Imyuga'}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            {language === 'en'
              ? 'Every trade at Jill Barham TSS pairs classroom theory with supervised workshop practice, industry attachments, and national RTB certification.'
              : 'Buri shami muri Jill Barham TSS rihuza amasomo yo mu ishuri n’ibikorwa ngiro kugira ngo abanyeshuri bitegure isoko ry’umurimo.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter academic divisions"
          className="inline-flex items-center gap-1 self-start rounded-lg bg-[#F1F5F9] p-1"
        >
          {(['all', 'TVET Trades', 'Short Courses'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={divisionFilter === tab}
              onClick={() => setDivisionFilter(tab)}
              className={`min-h-[38px] rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                divisionFilter === tab
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {tab === 'all'
                ? language === 'en'
                  ? 'All Programs'
                  : 'Amashami Yose'
                : tab}
            </button>
          ))}
        </div>
      </div>

      {filteredPrograms.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#0F172A]">
            {language === 'en'
              ? 'No programs match this division filter yet.'
              : 'Nta mashami abonetse muri iki cyiciro.'}
          </p>
          <button
            type="button"
            onClick={() => setDivisionFilter('all')}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#1034A6] px-4 py-2 text-sm font-semibold text-white"
          >
            {language === 'en' ? 'Show All Programs' : 'Reba Amashami Yose'}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPrograms.map((program) => {
            const title =
              language === 'kin' && program.nameKin ? program.nameKin : program.name;
            const summary =
              language === 'kin' && program.summaryKin
                ? program.summaryKin
                : program.summary;

            return (
              <article
                key={program.id}
                className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white lg:grid-cols-12"
              >
                <div className="bg-[#F1F5F9] lg:col-span-4">
                  <AccessibleImage
                    src={program.imageUrl}
                    alt={`${title} student workshop`}
                    className="h-56 w-full object-cover lg:h-full"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                      <span className="font-mono-tabular font-semibold text-[#1034A6]">
                        {program.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{program.division}</span>
                      <span aria-hidden="true">·</span>
                      <span>{program.levels}</span>
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-semibold text-[#0F172A]">
                      {title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                      {summary}
                    </p>

                    {program.outcomes && (
                      <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#FAFAF9] p-4">
                        <p className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                          <BookOpen className="h-3.5 w-3.5 text-[#1034A6]" aria-hidden="true" />
                          {language === 'en'
                            ? 'Graduate Career Pathways'
                            : 'Imirimo Iteganyijwe Nyuma yo Kurangiza'}
                        </p>
                        <p className="mt-1 text-sm text-[#475569]">
                          {program.outcomes}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-5">
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569]">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-[#1034A6]" aria-hidden="true" />
                        {program.facultyLead}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{program.ratioLabel}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onApplyTrade(
                          (program.code as TradeOption) || 'NIT'
                        )
                      }
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1034A6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1943C2] whitespace-nowrap"
                    >
                      {language === 'en'
                        ? `Apply for ${program.code}`
                        : `Iyandikishe muri ${program.code}`}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

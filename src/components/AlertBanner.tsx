import React from 'react';
import { AlertCircle, ArrowRight, Bell, X } from 'lucide-react';
import type { ActivePage, Announcement, Language } from '../types';

interface AlertBannerProps {
  announcements: Announcement[];
  language: Language;
  dismissedIds: string[];
  onDismiss: (id: string) => void;
  onNavigate: (page: ActivePage) => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  announcements,
  language,
  dismissedIds,
  onDismiss,
  onNavigate,
}) => {
  const activeAlerts = announcements.filter(
    (item) => item.active && !dismissedIds.includes(item.id)
  );

  const primaryAlert =
    activeAlerts.find((item) => item.priority === 'urgent') || activeAlerts[0];

  if (!primaryAlert) {
    return null;
  }

  const isUrgent = primaryAlert.priority === 'urgent';
  const title =
    language === 'kin' && primaryAlert.titleKin
      ? primaryAlert.titleKin
      : primaryAlert.title;

  return (
    <div
      role="region"
      aria-label={language === 'en' ? 'School announcement' : 'Itangazo ry’ikigo'}
      aria-live="polite"
      className={`border-b ${
        isUrgent
          ? 'border-amber-200 bg-amber-50 text-[#0F172A]'
          : 'border-[#E2E8F0] bg-[#F1F5F9] text-[#0F172A]'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          {isUrgent ? (
            <AlertCircle
              className="h-4 w-4 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
          ) : (
            <Bell
              className="h-4 w-4 shrink-0 text-[#1034A6]"
              aria-hidden="true"
            />
          )}
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
            <span
              className={`font-semibold whitespace-nowrap ${
                isUrgent ? 'text-[#B45309]' : 'text-[#1034A6]'
              }`}
            >
              {isUrgent
                ? language === 'en'
                  ? 'Urgent Notice'
                  : 'Itangazo Ryihutirwa'
                : language === 'en'
                  ? 'Campus Notice'
                  : 'Itangazo'}
            </span>
            <span aria-hidden="true" className="text-[#475569]">
              ·
            </span>
            <span className="truncate font-medium text-[#0F172A]">{title}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('events')}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 text-xs font-semibold text-[#1034A6] hover:bg-white/80 whitespace-nowrap"
          >
            {language === 'en' ? 'View notices' : 'Reba amatangazo'}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDismiss(primaryAlert.id)}
            aria-label={
              language === 'en' ? 'Dismiss announcement' : 'Funga itangazo'
            }
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-[#475569] hover:bg-white/80 hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

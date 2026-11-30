export type Language = 'en' | 'kin';

export type ActivePage =
  | 'home'
  | 'academics'
  | 'events'
  | 'gallery'
  | 'admissions'
  | 'about'
  | 'contact'
  | 'staff';

export type AnnouncementPriority = 'urgent' | 'notice' | 'news';
export type AnnouncementCategory =
  | 'Academics'
  | 'Community'
  | 'Admissions'
  | 'Administration';

export interface Announcement {
  id: string;
  title: string;
  titleKin?: string;
  summary: string;
  summaryKin?: string;
  priority: AnnouncementPriority;
  category: AnnouncementCategory;
  active: boolean;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EventCategory = 'academic' | 'arts' | 'athletics' | 'community';

export interface CampusEvent {
  id: string;
  title: string;
  titleKin?: string;
  category: EventCategory;
  eventDate: string; // YYYY-MM-DD
  timeLabel: string;
  location: string;
  accessibilityNotes?: string;
  description: string;
  featured: boolean;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ProgramDivision = 'TVET Trades' | 'Short Courses';

export interface Program {
  id: string;
  code: string;
  name: string;
  nameKin?: string;
  division: ProgramDivision;
  levels: string;
  summary: string;
  summaryKin?: string;
  outcomes?: string;
  facultyLead: string;
  ratioLabel: string;
  imageUrl?: string;
  updatedAt?: unknown;
}

export type GenderOption = 'Male' | 'Female' | 'Other';
export type TradeOption = 'NIT' | 'TOR' | 'ACC' | 'FBO' | 'Short Course FBO';
export type LevelOption =
  | 'Level 3'
  | 'Level 4'
  | 'Level 5'
  | 'S4'
  | 'S5'
  | 'S6'
  | 'Short Course';
export type AdmissionStatus =
  | 'submitted'
  | 'under_review'
  | 'interview_scheduled'
  | 'accepted'
  | 'waitlisted';

export interface AdmissionApplication {
  id: string;
  studentName: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  gender: GenderOption;
  trade: TradeOption;
  level: LevelOption;
  fatherName: string;
  motherName: string;
  district: string;
  sector: string;
  cell: string;
  village: string;
  statement: string;
  status: AdmissionStatus;
  staffNote: string;
  applicantUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type InquiryTopic =
  | 'admissions'
  | 'general'
  | 'financial_aid'
  | 'campus_tour';
export type InquiryStatus = 'new' | 'in_progress' | 'resolved';

export interface Inquiry {
  id: string;
  senderName: string;
  email: string;
  phone: string;
  topic: InquiryTopic;
  message: string;
  status: InquiryStatus;
  staffReplyNote: string;
  senderUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeadershipMember {
  id: string;
  name: string;
  roleEn: string;
  roleKin?: string;
  email: string;
  imageUrl?: string;
  bioEn?: string;
  bioKin?: string;
  displayOrder: number;
  updatedAt?: unknown;
}

/**
 * Validation constants synchronized verbatim with firebase-blueprint.json and firestore.rules
 */
export const FIELD_LIMITS = {
  titleMax: 140,
  summaryMax: 1200,
  locationMax: 120,
  timeLabelMax: 40,
  accessibilityNotesMax: 240,
  studentNameMax: 120,
  emailMax: 160,
  phoneMax: 32,
  adminAreaMax: 80,
  statementMax: 1500,
  staffNoteMax: 800,
  inquiryMessageMin: 10,
  inquiryMessageMax: 2000,
  staffReplyMax: 1000,
  roleMax: 120,
  bioMax: 600,
} as const;

export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

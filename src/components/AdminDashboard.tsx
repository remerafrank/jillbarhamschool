import React, { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { type User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Database,
  Edit3,
  Eye,
  EyeOff,
  ExternalLink,
  GraduationCap,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  Shield,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_EVENTS,
  DEFAULT_PROGRAMS,
  LEADERSHIP_STAFF,
  SCHOOL_INFO,
} from '../data/schoolContent';
import {
  EMAIL_REGEX,
  FIELD_LIMITS,
  sanitizeText,
  type AdmissionApplication,
  type AdmissionStatus,
  type Announcement,
  type AnnouncementCategory,
  type AnnouncementPriority,
  type CampusEvent,
  type EventCategory,
  type Inquiry,
  type InquiryStatus,
  type LeadershipMember,
  type Program,
  type ProgramDivision,
} from '../types';
import { AccessibleImage } from './AccessibleImage';

interface AdminDashboardProps {
  currentUser: User | null;
  authReady: boolean;
  liveCounts: {
    announcementsCount: number;
    eventsCount: number;
    programsCount: number;
    leadershipCount: number;
  };
  announcements: Announcement[];
  events: CampusEvent[];
  programs: Program[];
  leadership: LeadershipMember[];
  onBackToPublic: () => void;
}

type AdminTab =
  | 'overview'
  | 'announcements'
  | 'events'
  | 'programs'
  | 'leadership'
  | 'admissions'
  | 'inquiries'
  | 'security';

type AuthGateMode = 'login' | 'setup' | 'forgot' | 'reset';

interface StaffSecurityStatus {
  isConfigured: boolean;
  hasSmtp: boolean;
  hasRecoveryEmail: boolean;
  maskedRecoveryEmail: string;
  envOverrideActive: boolean;
}

interface StaffSecurityDetails {
  username: string;
  recoveryEmail: string;
  hasSmtp: boolean;
  envOverrideActive: boolean;
  updatedAt: string | null;
}

const BOOTSTRAP_ADMIN_EMAIL = 'remerafrank@gmail.com';

const STAFF_PHOTO_PRESETS = [
  { label: 'Chance Kyokwijuka (Head Mistress)', url: '/assets/staff-chance.jpg' },
  { label: 'Oscar Uzayisenga (Dean of Studies)', url: '/assets/staff-oscar.jpg' },
  { label: 'Apouline (School Bursar)', url: '/assets/staff-apouline.jpg' },
  { label: 'Phenias (Dean of Discipline)', url: '/assets/staff-phenias.jpg' },
  { label: 'Campus Portrait Fallback', url: '/assets/campus-1.jpg' },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  authReady,
  liveCounts,
  announcements,
  events,
  programs,
  leadership,
  onBackToPublic,
}) => {
  // Server-backed Staff Portal Session (Bearer token stored strictly in React memory)
  const [staffToken, setStaffToken] = useState<string | null>(null);
  const [staffUsername, setStaffUsername] = useState<string>('');
  const [portalStatus, setPortalStatus] = useState<StaffSecurityStatus | null>(null);
  const [loadingPortalStatus, setLoadingPortalStatus] = useState(true);
  const [gateMode, setGateMode] = useState<AuthGateMode>('login');
  const [gateError, setGateError] = useState<string | null>(null);
  const [gateSuccess, setGateSuccess] = useState<string | null>(null);
  const [submittingAuth, setSubmittingAuth] = useState(false);

  // Login Form
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // First-Run Setup Form
  const [setupUser, setSetupUser] = useState('admin');
  const [setupPass, setSetupPass] = useState('');
  const [setupPassConfirm, setSetupPassConfirm] = useState('');
  const [setupEmail, setSetupEmail] = useState('');

  // Forgot / Reset Password Form
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetNewPassConfirm, setResetNewPassConfirm] = useState('');

  // Security Tab State
  const [securityDetails, setSecurityDetails] = useState<StaffSecurityDetails | null>(null);
  const [secRecoveryEmail, setSecRecoveryEmail] = useState('');
  const [secCurrentPass, setSecCurrentPass] = useState('');
  const [secNewUser, setSecNewUser] = useState('');
  const [secNewPass, setSecNewPass] = useState('');
  const [savingSecurity, setSavingSecurity] = useState(false);
  const [securityError, setSecurityError] = useState<string | null>(null);

  // Firebase Admin State
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [admissions, setAdmissions] = useState<AdmissionApplication[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [adminAnnouncements, setAdminAnnouncements] = useState<Announcement[] | null>(null);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Filters
  const [admissionFilter, setAdmissionFilter] = useState<'all' | AdmissionStatus>('all');
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryStatus>('all');
  const [admissionNotes, setAdmissionNotes] = useState<Record<string, string>>({});
  const [inquiryNotes, setInquiryNotes] = useState<Record<string, string>>({});

  // Create Announcement Form
  const [annTitle, setAnnTitle] = useState('');
  const [annTitleKin, setAnnTitleKin] = useState('');
  const [annSummary, setAnnSummary] = useState('');
  const [annPriority, setAnnPriority] = useState<AnnouncementPriority>('notice');
  const [annCategory, setAnnCategory] = useState<AnnouncementCategory>('Community');
  const [savingAnn, setSavingAnn] = useState(false);

  // Create Event Form
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState<EventCategory>('academic');
  const [evtDate, setEvtDate] = useState('2026-12-20');
  const [evtTime, setEvtTime] = useState('09:00 – 12:00 CAT');
  const [evtLocation, setEvtLocation] = useState('Jill Barham TSS Main Campus');
  const [evtAccess, setEvtAccess] = useState('Step-free ground access available.');
  const [evtDesc, setEvtDesc] = useState('');
  const [savingEvt, setSavingEvt] = useState(false);

  // Create/Edit Program Form
  const [progCode, setProgCode] = useState('');
  const [progName, setProgName] = useState('');
  const [progDivision, setProgDivision] = useState<ProgramDivision>('TVET Trades');
  const [progLevels, setProgLevels] = useState('Level 3 · Level 4 · Level 5');
  const [progSummary, setProgSummary] = useState('');
  const [progOutcomes, setProgOutcomes] = useState('');
  const [progLead, setProgLead] = useState('Oscar Uzayisenga');
  const [progRatio, setProgRatio] = useState('1:20 Lab Ratio');
  const [savingProg, setSavingProg] = useState(false);

  // Leadership & Administration Form (Create / Edit)
  const [editingLeaderId, setEditingLeaderId] = useState<string | null>(null);
  const [ldrName, setLdrName] = useState('');
  const [ldrRoleEn, setLdrRoleEn] = useState('');
  const [ldrRoleKin, setLdrRoleKin] = useState('');
  const [ldrEmail, setLdrEmail] = useState('');
  const [ldrImageUrl, setLdrImageUrl] = useState('/assets/staff-chance.jpg');
  const [ldrBioEn, setLdrBioEn] = useState('');
  const [ldrBioKin, setLdrBioKin] = useState('');
  const [ldrOrder, setLdrOrder] = useState<number>(leadership.length + 1);
  const [savingLeader, setSavingLeader] = useState(false);

  const showToast = (msg: string) => {
    setStatusFeedback(msg);
    setTimeout(() => setStatusFeedback(null), 4500);
  };

  const fetchPortalStatus = useCallback(async () => {
    setLoadingPortalStatus(true);
    try {
      const res = await fetch('/api/staff/status');
      const data = (await res.json()) as StaffSecurityStatus;
      setPortalStatus(data);
      setGateMode(data.isConfigured ? 'login' : 'setup');
    } catch {
      setGateError('Unable to reach staff authentication service.');
    } finally {
      setLoadingPortalStatus(false);
    }
  }, []);

  useEffect(() => {
    void fetchPortalStatus();
  }, [fetchPortalStatus]);

  const fetchSecurityDetails = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/staff/security', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setStaffToken(null);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as StaffSecurityDetails;
        setSecurityDetails(data);
        setSecRecoveryEmail(data.recoveryEmail);
        setSecNewUser(data.username);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  useEffect(() => {
    if (staffToken) {
      void fetchSecurityDetails(staffToken);
    } else {
      setSecurityDetails(null);
    }
  }, [staffToken, fetchSecurityDetails]);

  useEffect(() => {
    let cancelled = false;
    async function verifyRole() {
      if (!authReady) return;
      if (!currentUser || !currentUser.emailVerified) {
        if (!cancelled) {
          setIsAdmin(false);
          setCheckingRole(false);
        }
        return;
      }

      if (currentUser.email === BOOTSTRAP_ADMIN_EMAIL) {
        if (!cancelled) {
          setIsAdmin(true);
          setCheckingRole(false);
        }
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'admins', currentUser.uid));
        if (!cancelled) {
          setIsAdmin(snap.exists());
          setCheckingRole(false);
        }
      } catch {
        if (!cancelled) {
          setIsAdmin(false);
          setCheckingRole(false);
        }
      }
    }
    void verifyRole();
    return () => {
      cancelled = true;
    };
  }, [authReady, currentUser]);

  useEffect(() => {
    if (!staffToken || !authReady || !currentUser || !isAdmin) {
      setAdmissions([]);
      setInquiries([]);
      setAdminAnnouncements(null);
      return;
    }

    setLoadingSubmissions(true);

    const admQ = query(collection(db, 'admissions'), orderBy('createdAt', 'desc'));
    const inqQ = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));

    const unsubAdm = onSnapshot(
      admQ,
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdmissionApplication, 'id'>),
        }));
        setAdmissions(rows);
        setLoadingSubmissions(false);
      },
      (err) => {
        setLoadingSubmissions(false);
        handleFirestoreError(err, OperationType.LIST, 'admissions');
      }
    );

    const unsubInq = onSnapshot(
      inqQ,
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Inquiry, 'id'>),
        }));
        setInquiries(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'inquiries');
      }
    );

    let unsubAllAnn = () => {};
    if (currentUser.email === BOOTSTRAP_ADMIN_EMAIL) {
      unsubAllAnn = onSnapshot(
        collection(db, 'announcements'),
        (snap) => {
          const rows = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Announcement, 'id'>),
          }));
          if (rows.length > 0) {
            setAdminAnnouncements(rows);
          } else {
            setAdminAnnouncements(null);
          }
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, 'announcements');
        }
      );
    }

    return () => {
      unsubAdm();
      unsubInq();
      unsubAllAnn();
    };
  }, [staffToken, authReady, currentUser, isAdmin]);

  // --- Staff Portal Username/Password Handlers ---
  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError(null);
    setGateSuccess(null);

    if (setupPass !== setupPassConfirm) {
      setGateError('Passwords do not match.');
      return;
    }
    if (!EMAIL_REGEX.test(setupEmail.trim())) {
      setGateError('Please enter a valid password recovery email address.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/staff/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: setupUser.trim(),
          password: setupPass,
          recoveryEmail: setupEmail.trim(),
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        username?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setGateError(data.error || 'Setup failed.');
        return;
      }
      setStaffToken(data.token);
      setStaffUsername(data.username || setupUser.trim());
      setSetupPass('');
      setSetupPassConfirm('');
      void fetchPortalStatus();
    } catch {
      setGateError('Network error while saving staff credentials.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError(null);
    setGateSuccess(null);
    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginUser.trim(),
          password: loginPass,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        username?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setGateError(data.error || 'Invalid username or password.');
        return;
      }
      setStaffToken(data.token);
      setStaffUsername(data.username || loginUser.trim());
      setLoginPass('');
    } catch {
      setGateError('Network error during sign-in.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleRequestResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError(null);
    setGateSuccess(null);
    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/staff/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: resetIdentifier.trim() }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        emailDispatched?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setGateError(data.error || 'Unable to send recovery email.');
        return;
      }
      setGateSuccess(
        data.message ||
          'Check your registered recovery email for your 6-digit password reset code.'
      );
      setGateMode('reset');
    } catch {
      setGateError('Network error while requesting password reset.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError(null);
    setGateSuccess(null);

    if (resetNewPass !== resetNewPassConfirm) {
      setGateError('New passwords do not match.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/staff/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: resetIdentifier.trim(),
          code: resetCode.trim(),
          newPassword: resetNewPass,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setGateError(data.error || 'Reset failed.');
        return;
      }
      setGateSuccess(data.message || 'Password updated. Sign in below.');
      setResetCode('');
      setResetNewPass('');
      setResetNewPassConfirm('');
      setGateMode('login');
    } catch {
      setGateError('Network error while resetting password.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleStaffLogout = () => {
    setStaffToken(null);
    setStaffUsername('');
    setActiveTab('overview');
  };

  // --- Security Settings Handlers ---
  const handleUpdateRecoveryEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setSecurityError(null);
    if (!EMAIL_REGEX.test(secRecoveryEmail.trim())) {
      setSecurityError('Enter a valid email address.');
      return;
    }
    setSavingSecurity(true);
    try {
      const res = await fetch('/api/staff/security/recovery-email', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({ recoveryEmail: secRecoveryEmail.trim() }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        recoveryEmail?: string;
        error?: string;
      };
      if (!res.ok) {
        setSecurityError(data.error || 'Could not update recovery email.');
        return;
      }
      showToast(`Recovery email updated to ${data.recoveryEmail}.`);
      void fetchSecurityDetails(staffToken);
      void fetchPortalStatus();
    } catch {
      setSecurityError('Network error while updating recovery email.');
    } finally {
      setSavingSecurity(false);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setSecurityError(null);
    setSavingSecurity(true);
    try {
      const res = await fetch('/api/staff/security/credentials', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({
          currentPassword: secCurrentPass,
          newUsername: secNewUser.trim(),
          newPassword: secNewPass,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        username?: string;
        token?: string;
        error?: string;
      };
      if (!res.ok) {
        setSecurityError(data.error || 'Could not update credentials.');
        return;
      }
      if (data.token) setStaffToken(data.token);
      if (data.username) setStaffUsername(data.username);
      setSecCurrentPass('');
      setSecNewPass('');
      showToast('Staff username & password updated.');
      if (data.token) void fetchSecurityDetails(data.token);
    } catch {
      setSecurityError('Network error while updating credentials.');
    } finally {
      setSavingSecurity(false);
    }
  };

  // --- Firebase CMS Handlers ---
  const handleSignInGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In failed.'
      );
    }
  };

  const handleSeedCatalog = async () => {
    if (!currentUser) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      for (const prog of DEFAULT_PROGRAMS) {
        batch.set(doc(db, 'programs', prog.id), {
          code: prog.code,
          name: prog.name,
          nameKin: prog.nameKin || '',
          division: prog.division,
          levels: prog.levels,
          summary: prog.summary,
          summaryKin: prog.summaryKin || '',
          outcomes: prog.outcomes || '',
          facultyLead: prog.facultyLead,
          ratioLabel: prog.ratioLabel,
          imageUrl: prog.imageUrl || '',
          updatedAt: serverTimestamp(),
        });
      }
      for (const ann of DEFAULT_ANNOUNCEMENTS) {
        batch.set(doc(db, 'announcements', ann.id), {
          title: ann.title,
          titleKin: ann.titleKin || '',
          summary: ann.summary,
          summaryKin: ann.summaryKin || '',
          priority: ann.priority,
          category: ann.category,
          active: ann.active,
          authorUid: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const evt of DEFAULT_EVENTS) {
        batch.set(doc(db, 'events', evt.id), {
          title: evt.title,
          titleKin: evt.titleKin || '',
          category: evt.category,
          eventDate: evt.eventDate,
          timeLabel: evt.timeLabel,
          location: evt.location,
          accessibilityNotes: evt.accessibilityNotes || '',
          description: evt.description,
          featured: evt.featured,
          authorUid: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const member of LEADERSHIP_STAFF) {
        batch.set(doc(db, 'leadership', member.id), {
          name: member.name,
          roleEn: member.roleEn,
          roleKin: member.roleKin || '',
          email: member.email,
          imageUrl: member.imageUrl || '/assets/staff-chance.jpg',
          bioEn: member.bioEn || '',
          bioKin: member.bioKin || '',
          displayOrder: member.displayOrder,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      showToast(
        'Published starter catalog (programs, announcements, events, and leadership directory) to Firestore.'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'catalog-seed');
    } finally {
      setSeeding(false);
    }
  };

  const handleSeedLeadershipOnly = async () => {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      for (const member of LEADERSHIP_STAFF) {
        batch.set(doc(db, 'leadership', member.id), {
          name: member.name,
          roleEn: member.roleEn,
          roleKin: member.roleKin || '',
          email: member.email,
          imageUrl: member.imageUrl || '/assets/staff-chance.jpg',
          bioEn: member.bioEn || '',
          bioKin: member.bioKin || '',
          displayOrder: member.displayOrder,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      showToast('Published School Leadership & Administration directory to Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'leadership');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveLeader = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      ldrName.trim().length < 2 ||
      ldrRoleEn.trim().length < 2 ||
      !EMAIL_REGEX.test(ldrEmail.trim())
    ) {
      return;
    }
    setSavingLeader(true);
    const cleanId =
      editingLeaderId ||
      `ldr-${ldrName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}-${Date.now().toString(36).slice(-4)}`;
    try {
      // If saving the very first edit while leadership is still displaying local defaults,
      // sync any other starter members so the public directory keeps all members together.
      if (liveCounts.leadershipCount === 0) {
        const batch = writeBatch(db);
        for (const starter of LEADERSHIP_STAFF) {
          if (starter.id !== cleanId) {
            batch.set(doc(db, 'leadership', starter.id), {
              name: starter.name,
              roleEn: starter.roleEn,
              roleKin: starter.roleKin || '',
              email: starter.email,
              imageUrl: starter.imageUrl || '/assets/staff-chance.jpg',
              bioEn: starter.bioEn || '',
              bioKin: starter.bioKin || '',
              displayOrder: starter.displayOrder,
              updatedAt: serverTimestamp(),
            });
          }
        }
        batch.set(doc(db, 'leadership', cleanId), {
          name: sanitizeText(ldrName, FIELD_LIMITS.studentNameMax),
          roleEn: sanitizeText(ldrRoleEn, FIELD_LIMITS.roleMax),
          roleKin: sanitizeText(ldrRoleKin, FIELD_LIMITS.roleMax),
          email: sanitizeText(ldrEmail, FIELD_LIMITS.emailMax),
          imageUrl: sanitizeText(
            ldrImageUrl || '/assets/staff-chance.jpg',
            240
          ),
          bioEn: sanitizeText(ldrBioEn, FIELD_LIMITS.bioMax),
          bioKin: sanitizeText(ldrBioKin, FIELD_LIMITS.bioMax),
          displayOrder: Math.max(0, Math.min(1000, Math.round(Number(ldrOrder) || 1))),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } else {
        await setDoc(doc(db, 'leadership', cleanId), {
          name: sanitizeText(ldrName, FIELD_LIMITS.studentNameMax),
          roleEn: sanitizeText(ldrRoleEn, FIELD_LIMITS.roleMax),
          roleKin: sanitizeText(ldrRoleKin, FIELD_LIMITS.roleMax),
          email: sanitizeText(ldrEmail, FIELD_LIMITS.emailMax),
          imageUrl: sanitizeText(
            ldrImageUrl || '/assets/staff-chance.jpg',
            240
          ),
          bioEn: sanitizeText(ldrBioEn, FIELD_LIMITS.bioMax),
          bioKin: sanitizeText(ldrBioKin, FIELD_LIMITS.bioMax),
          displayOrder: Math.max(0, Math.min(1000, Math.round(Number(ldrOrder) || 1))),
          updatedAt: serverTimestamp(),
        });
      }

      resetLeaderForm();
      showToast('Leadership & Administration profile saved across website.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `leadership/${cleanId}`);
    } finally {
      setSavingLeader(false);
    }
  };

  const resetLeaderForm = () => {
    setEditingLeaderId(null);
    setLdrName('');
    setLdrRoleEn('');
    setLdrRoleKin('');
    setLdrEmail('');
    setLdrImageUrl('/assets/staff-chance.jpg');
    setLdrBioEn('');
    setLdrBioKin('');
    setLdrOrder(leadership.length + 1);
  };

  const startEditLeader = (member: LeadershipMember) => {
    setEditingLeaderId(member.id);
    setLdrName(member.name);
    setLdrRoleEn(member.roleEn);
    setLdrRoleKin(member.roleKin || '');
    setLdrEmail(member.email);
    setLdrImageUrl(member.imageUrl || '/assets/staff-chance.jpg');
    setLdrBioEn(member.bioEn || '');
    setLdrBioKin(member.bioKin || '');
    setLdrOrder(member.displayOrder ?? 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteLeader = async (id: string, name: string) => {
    try {
      await deleteDoc(doc(db, 'leadership', id));
      if (editingLeaderId === id) {
        resetLeaderForm();
      }
      showToast(`Removed ${name} from School Leadership.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `leadership/${id}`);
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || annTitle.trim().length < 3 || annSummary.trim().length < 5) {
      return;
    }
    setSavingAnn(true);
    try {
      await addDoc(collection(db, 'announcements'), {
        title: sanitizeText(annTitle, FIELD_LIMITS.titleMax),
        titleKin: sanitizeText(annTitleKin, FIELD_LIMITS.titleMax),
        summary: sanitizeText(annSummary, FIELD_LIMITS.summaryMax),
        priority: annPriority,
        category: annCategory,
        active: true,
        authorUid: currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAnnTitle('');
      setAnnTitleKin('');
      setAnnSummary('');
      showToast('Announcement published.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'announcements');
    } finally {
      setSavingAnn(false);
    }
  };

  const handleToggleAnnouncement = async (item: Announcement) => {
    try {
      await updateDoc(doc(db, 'announcements', item.id), {
        active: !item.active,
        updatedAt: serverTimestamp(),
      });
      showToast(item.active ? 'Announcement archived.' : 'Announcement activated.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `announcements/${item.id}`);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'announcements', id));
      showToast('Announcement removed.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `announcements/${id}`);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || evtTitle.trim().length < 3 || evtDesc.trim().length < 10) {
      return;
    }
    setSavingEvt(true);
    try {
      await addDoc(collection(db, 'events'), {
        title: sanitizeText(evtTitle, FIELD_LIMITS.titleMax),
        category: evtCategory,
        eventDate: evtDate,
        timeLabel: sanitizeText(evtTime, FIELD_LIMITS.timeLabelMax),
        location: sanitizeText(evtLocation, FIELD_LIMITS.locationMax),
        accessibilityNotes: sanitizeText(
          evtAccess,
          FIELD_LIMITS.accessibilityNotesMax
        ),
        description: sanitizeText(evtDesc, FIELD_LIMITS.summaryMax),
        featured: true,
        authorUid: currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setEvtTitle('');
      setEvtDesc('');
      showToast('Campus event added.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'events');
    } finally {
      setSavingEvt(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'events', id));
      showToast('Event deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
    }
  };

  const handleCreateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      progCode.trim().length < 2 ||
      progName.trim().length < 3 ||
      progSummary.trim().length < 10
    ) {
      return;
    }
    setSavingProg(true);
    const slug = `prog-${progCode
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '')}`;
    try {
      await setDoc(doc(db, 'programs', slug), {
        code: sanitizeText(progCode.toUpperCase(), 24),
        name: sanitizeText(progName, 120),
        division: progDivision,
        levels: sanitizeText(progLevels, 80),
        summary: sanitizeText(progSummary, FIELD_LIMITS.summaryMax),
        outcomes: sanitizeText(progOutcomes, 500),
        facultyLead: sanitizeText(progLead, 100),
        ratioLabel: sanitizeText(progRatio, 40),
        imageUrl: '/assets/campus-2.jpg',
        updatedAt: serverTimestamp(),
      });
      setProgCode('');
      setProgName('');
      setProgSummary('');
      setProgOutcomes('');
      showToast('Academic program saved.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `programs/${slug}`);
    } finally {
      setSavingProg(false);
    }
  };

  const handleUpdateAdmission = async (
    app: AdmissionApplication,
    nextStatus: AdmissionStatus
  ) => {
    const note = sanitizeText(
      admissionNotes[app.id] ?? app.staffNote,
      FIELD_LIMITS.staffNoteMax
    );
    try {
      await updateDoc(doc(db, 'admissions', app.id), {
        status: nextStatus,
        staffNote: note,
        updatedAt: serverTimestamp(),
      });
      showToast(`Updated ${app.studentName} to ${nextStatus.replace('_', ' ')}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `admissions/${app.id}`);
    }
  };

  const handleUpdateInquiry = async (inq: Inquiry, nextStatus: InquiryStatus) => {
    const note = sanitizeText(
      inquiryNotes[inq.id] ?? inq.staffReplyNote,
      FIELD_LIMITS.staffReplyMax
    );
    try {
      await updateDoc(doc(db, 'inquiries', inq.id), {
        status: nextStatus,
        staffReplyNote: note,
        updatedAt: serverTimestamp(),
      });
      showToast(
        `Inquiry from ${inq.senderName} marked ${nextStatus.replace('_', ' ')}.`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `inquiries/${inq.id}`);
    }
  };

  // --- Standalone Staff Portal Chrome (Top Bar) ---
  const renderStandaloneHeader = (showLogout = false) => (
    <header className="border-b border-white/15 bg-[#0B2475] text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <AccessibleImage
            src="/assets/logo.png"
            alt="Jill Barham TSS Crest"
            className="h-9 w-auto object-contain"
          />
          <div className="leading-tight">
            <p className="font-display text-sm sm:text-base font-bold tracking-wide text-white">
              {SCHOOL_INFO.name} — Staff Administration Portal
            </p>
            <p className="text-[11px] text-[#E0B145]">
              Private Staff Console · Cyangugu, Rwanda
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToPublic}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Public Website
          </button>
          {showLogout && (
            <button
              type="button"
              onClick={handleStaffLogout}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#E0B145] px-3 py-1.5 text-xs font-bold text-[#0F172A] hover:bg-[#D4A130] transition-colors whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Lock Portal
            </button>
          )}
        </div>
      </div>
    </header>
  );

  // --- Unauthenticated Standalone Gate (/staff login, first-run setup, forgot/reset password) ---
  if (loadingPortalStatus) {
    return (
      <div className="min-h-screen bg-[#EFF3FA]">
        {renderStandaloneHeader(false)}
        <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#1034A6]" aria-hidden="true" />
          <p className="mt-3 text-sm text-[#475569]">
            Loading staff security portal...
          </p>
        </div>
      </div>
    );
  }

  if (!staffToken) {
    return (
      <div className="min-h-screen bg-[#EFF3FA] flex flex-col">
        {renderStandaloneHeader(false)}

        <div className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3.5 border-b border-[#E2E8F0] pb-5">
              <AccessibleImage
                src="/assets/logo-crest.png"
                alt="Jill Barham TSS Crest"
                className="h-14 w-auto object-contain"
              />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1034A6]">
                  Restricted Access
                </p>
                <h1 className="font-display text-2xl font-semibold text-[#0F172A]">
                  {gateMode === 'setup'
                    ? 'Initialize Staff Account'
                    : gateMode === 'forgot'
                      ? 'Forgot Your Password'
                      : gateMode === 'reset'
                        ? 'Enter Reset Code'
                        : 'Staff Dashboard Sign In'}
                </h1>
              </div>
            </div>

            {gateError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{gateError}</span>
              </div>
            )}

            {gateSuccess && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-[#1034A6]/25 bg-[#EFF3FA] p-3.5 text-xs text-[#1034A6]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{gateSuccess}</span>
              </div>
            )}

            {gateMode === 'setup' && (
              <form onSubmit={handleFirstRunSetup} className="space-y-4">
                <p className="text-xs leading-relaxed text-[#475569]">
                  Create your school’s primary staff dashboard username, password, and
                  password recovery email. You can update all of these later inside{' '}
                  <strong className="text-[#0F172A]">Staff Dashboard &gt; Security</strong>.
                </p>
                <div>
                  <label
                    htmlFor="setup-user"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Staff Username *
                  </label>
                  <input
                    id="setup-user"
                    required
                    minLength={3}
                    maxLength={60}
                    value={setupUser}
                    onChange={(e) => setSetupUser(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="setup-email"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Password Recovery Email *
                  </label>
                  <input
                    id="setup-email"
                    type="email"
                    required
                    placeholder="admin@jillbarhamtss.rw"
                    value={setupEmail}
                    onChange={(e) => setSetupEmail(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="setup-pass"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Password (min 8 characters) *
                  </label>
                  <input
                    id="setup-pass"
                    type="password"
                    required
                    minLength={8}
                    value={setupPass}
                    onChange={(e) => setSetupPass(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="setup-pass-confirm"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Confirm Password *
                  </label>
                  <input
                    id="setup-pass-confirm"
                    type="password"
                    required
                    minLength={8}
                    value={setupPassConfirm}
                    onChange={(e) => setSetupPassConfirm(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1034A6] px-5 text-sm font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60"
                >
                  {submittingAuth ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  )}
                  Create Staff Account &amp; Enter Dashboard
                </button>
              </form>
            )}

            {gateMode === 'login' && (
              <form onSubmit={handleStaffLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="staff-login-user"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Username
                  </label>
                  <input
                    id="staff-login-user"
                    type="text"
                    required
                    autoComplete="username"
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] px-3.5 text-sm"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="staff-login-pass"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setGateError(null);
                        setGateSuccess(null);
                        setGateMode('forgot');
                      }}
                      className="text-[11px] font-bold uppercase tracking-wide text-[#1034A6] hover:underline"
                    >
                      Forgot your password?
                    </button>
                  </div>
                  <div className="relative mt-1">
                    <input
                      id="staff-login-pass"
                      type={showLoginPass ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] pl-3.5 pr-11 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPass((v) => !v)}
                      aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md text-[#475569] hover:text-[#1034A6]"
                    >
                      {showLoginPass ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1034A6] px-5 text-sm font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60"
                >
                  {submittingAuth ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  )}
                  Sign In to Staff Dashboard
                </button>
              </form>
            )}

            {gateMode === 'forgot' && (
              <form onSubmit={handleRequestResetCode} className="space-y-4">
                <p className="text-xs leading-relaxed text-[#475569]">
                  Enter your staff username or registered recovery email. We will send
                  a 6-digit verification code to the recovery email configured in{' '}
                  <strong className="text-[#0F172A]">Staff Dashboard &gt; Security</strong>.
                  {portalStatus?.maskedRecoveryEmail && (
                    <span className="mt-1 block font-mono-tabular text-[#1034A6]">
                      Current recovery target: {portalStatus.maskedRecoveryEmail}
                    </span>
                  )}
                </p>

                <div>
                  <label
                    htmlFor="forgot-identifier"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Username or Recovery Email *
                  </label>
                  <input
                    id="forgot-identifier"
                    type="text"
                    required
                    value={resetIdentifier}
                    onChange={(e) => setResetIdentifier(e.target.value)}
                    placeholder="admin or recovery@email.com"
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] px-3.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1034A6] px-5 text-sm font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60"
                >
                  {submittingAuth ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  )}
                  Send Reset Code to Recovery Email
                </button>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setGateError(null);
                      setGateMode('login');
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#475569] hover:text-[#1034A6]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Back to Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGateError(null);
                      setGateMode('reset');
                    }}
                    className="font-semibold text-[#1034A6] hover:underline"
                  >
                    Already have a code?
                  </button>
                </div>
              </form>
            )}

            {gateMode === 'reset' && (
              <form onSubmit={handleConfirmResetPassword} className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-identifier"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Username or Recovery Email *
                  </label>
                  <input
                    id="reset-identifier"
                    required
                    value={resetIdentifier}
                    onChange={(e) => setResetIdentifier(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reset-code"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    6-Digit Email Code *
                  </label>
                  <input
                    id="reset-code"
                    required
                    maxLength={10}
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reset-new-pass"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    New Password (min 8 chars) *
                  </label>
                  <input
                    id="reset-new-pass"
                    type="password"
                    required
                    minLength={8}
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reset-confirm-pass"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Confirm New Password *
                  </label>
                  <input
                    id="reset-confirm-pass"
                    type="password"
                    required
                    minLength={8}
                    value={resetNewPassConfirm}
                    onChange={(e) => setResetNewPassConfirm(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1034A6] px-5 text-sm font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60"
                >
                  {submittingAuth ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                  )}
                  Update Password
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGateError(null);
                    setGateMode('login');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] hover:text-[#1034A6]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Return to Sign In
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- Authenticated Standalone Staff Dashboard ---
  const displayedAnnouncements = adminAnnouncements ?? announcements;

  const sidebarItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'leadership',
      label: 'Leadership & Admin',
      icon: <UserCheck className="h-4 w-4" aria-hidden="true" />,
      count: leadership.length,
    },
    {
      id: 'announcements',
      label: 'Announcements',
      icon: <Bell className="h-4 w-4" aria-hidden="true" />,
      count: displayedAnnouncements.length,
    },
    {
      id: 'events',
      label: 'Events Calendar',
      icon: <Calendar className="h-4 w-4" aria-hidden="true" />,
      count: events.length,
    },
    {
      id: 'programs',
      label: 'Trades & Programs',
      icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
      count: programs.length,
    },
    {
      id: 'admissions',
      label: 'Admissions',
      icon: <GraduationCap className="h-4 w-4" aria-hidden="true" />,
      count: admissions.length,
    },
    {
      id: 'inquiries',
      label: 'Inquiries Inbox',
      icon: <Inbox className="h-4 w-4" aria-hidden="true" />,
      count: inquiries.length,
    },
    {
      id: 'security',
      label: 'Security',
      icon: <Shield className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  const openInquiriesCount = inquiries.filter((i) => i.status === 'new').length;
  const pendingAdmissionsCount = admissions.filter(
    (a) => a.status === 'submitted' || a.status === 'under_review'
  ).length;
  const isCatalogUnseeded =
    liveCounts.announcementsCount === 0 &&
    liveCounts.eventsCount === 0 &&
    liveCounts.programsCount === 0 &&
    liveCounts.leadershipCount === 0;

  const filteredAdmissions =
    admissionFilter === 'all'
      ? admissions
      : admissions.filter((a) => a.status === admissionFilter);

  const filteredInquiries =
    inquiryFilter === 'all'
      ? inquiries
      : inquiries.filter((i) => i.status === inquiryFilter);

  const needsGoogleFirestoreAuth = activeTab !== 'security' && (!currentUser || !isAdmin);

  const renderFirestoreGateBanner = () => (
    <div className="rounded-2xl border border-[#1034A6]/25 bg-white p-6 space-y-4">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-[#EFF3FA] p-2.5 text-[#1034A6]">
          <Database className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="font-display text-lg font-semibold text-[#0F172A]">
            {!currentUser
              ? 'Connect Authorized Google Account for Live Database Sync'
              : 'Google Account Not Authorized for Database Writes'}
          </h2>
          <p className="text-sm leading-relaxed text-[#475569]">
            {!currentUser
              ? 'Your Staff Portal session is unlocked (Security settings are ready). To read student applications/inquiries and publish live updates to Firestore, connect your verified administrator Google account.'
              : `Signed in with Google as ${currentUser.email}, which is not in the Firestore staff admin list. Switch to an authorized Google account to sync live school data.`}
          </p>
        </div>
      </div>

      {authError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900"
        >
          {authError}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {!currentUser ? (
          <button
            type="button"
            onClick={() => void handleSignInGoogle()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1034A6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1943C2]"
          >
            Connect Google Admin Account
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex min-h-[42px] items-center rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A]"
          >
            Switch Google Account
          </button>
        )}
        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#1034A6]"
        >
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          Open Staff Security Settings
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#EFF3FA]">
      {renderStandaloneHeader(true)}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-4 shadow-xs">
              <div className="border-b border-[#E2E8F0] pb-3">
                <p className="text-xs font-semibold text-[#1034A6]">
                  Authenticated Staff
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-[#0F172A]">
                  {staffUsername || currentUser?.displayName || 'Staff Admin'}
                </p>
                {currentUser && isAdmin && (
                  <p className="mt-0.5 truncate text-[11px] text-[#475569]">
                    DB Sync: {currentUser.email}
                  </p>
                )}
              </div>

              <nav aria-label="Staff dashboard navigation" className="space-y-1">
                {sidebarItems.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`flex min-h-[42px] w-full items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[#1034A6] text-white'
                          : 'text-[#475569] hover:bg-[#EFF3FA] hover:text-[#1034A6]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {item.icon}
                        {item.label}
                      </span>
                      {typeof item.count === 'number' && (
                        <span
                          className={`font-mono-tabular text-xs ${
                            active ? 'text-white/90' : 'text-[#475569]'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="border-t border-[#E2E8F0] pt-3 space-y-1">
                {currentUser && (
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="flex min-h-[38px] w-full items-center gap-2 rounded-lg px-3 text-xs font-medium text-[#475569] hover:bg-[#EFF3FA] hover:text-[#0F172A]"
                  >
                    <Database className="h-3.5 w-3.5" aria-hidden="true" />
                    Disconnect Google DB
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleStaffLogout}
                  className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 text-xs font-semibold text-[#475569] hover:bg-[#EFF3FA] hover:text-[#1034A6]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out of Staff Portal
                </button>
              </div>
            </div>
          </aside>

          {/* Main Workspace Content */}
          <div className="lg:col-span-9 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="text-xs text-[#475569]">
                  Staff Dashboard &gt;{' '}
                  <span className="font-semibold capitalize text-[#1034A6]">
                    {sidebarItems.find((i) => i.id === activeTab)?.label}
                  </span>
                </p>
                <h1 className="font-display text-2xl font-semibold text-[#0F172A]">
                  {sidebarItems.find((i) => i.id === activeTab)?.label}
                </h1>
              </div>

              {statusFeedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1034A6]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#1034A6] shadow-xs"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {statusFeedback}
                </div>
              )}
            </div>

            {needsGoogleFirestoreAuth &&
              (!authReady || checkingRole ? (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
                  Checking database permissions...
                </div>
              ) : (
                renderFirestoreGateBanner()
              ))}

            {/* TAB: SECURITY (Staff Dashboard > Security) */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                {securityError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{securityError}</span>
                  </div>
                )}

                {/* Recovery Email Card */}
                <form
                  onSubmit={handleUpdateRecoveryEmail}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                        Password Recovery Email
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                        Used by the &ldquo;FORGOT YOUR PASSWORD&rdquo; reset flow on the
                        staff sign-in screen. Update this email whenever school
                        administration changes.
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                        securityDetails?.hasSmtp
                          ? 'bg-[#EFF3FA] text-[#1034A6]'
                          : 'bg-amber-50 text-[#B45309]'
                      }`}
                    >
                      {securityDetails?.hasSmtp
                        ? 'SMTP Active'
                        : 'SMTP Env Needed for Email Send'}
                    </span>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <label
                        htmlFor="sec-recovery-email"
                        className="block text-xs font-semibold text-[#0F172A]"
                      >
                        Recovery Email Address *
                      </label>
                      <input
                        id="sec-recovery-email"
                        type="email"
                        required
                        value={secRecoveryEmail}
                        onChange={(e) => setSecRecoveryEmail(e.target.value)}
                        placeholder="principal@jillbarhamtss.rw"
                        className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingSecurity}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#1034A6] px-5 text-xs font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60 whitespace-nowrap"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Save Recovery Email
                    </button>
                  </div>

                  {!securityDetails?.hasSmtp && (
                    <p className="rounded-lg bg-[#F8FAFC] p-3 text-xs text-[#475569]">
                      To deliver reset emails automatically, configure{' '}
                      <code className="font-mono-tabular text-[#1034A6]">
                        SMTP_HOST
                      </code>
                      ,{' '}
                      <code className="font-mono-tabular text-[#1034A6]">
                        SMTP_PORT
                      </code>
                      ,{' '}
                      <code className="font-mono-tabular text-[#1034A6]">
                        SMTP_USER
                      </code>
                      , and{' '}
                      <code className="font-mono-tabular text-[#1034A6]">
                        SMTP_PASS
                      </code>{' '}
                      in your server environment variables.
                    </p>
                  )}
                </form>

                {/* Update Username & Password */}
                <form
                  onSubmit={handleUpdateCredentials}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4"
                >
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                      Staff Login Username &amp; Password
                    </h2>
                    <p className="mt-1 text-xs text-[#475569]">
                      Change the dashboard username or set a new password (stored with
                      salted scrypt cryptographic hashing).
                    </p>
                  </div>

                  {securityDetails?.envOverrideActive ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                      Login credentials are currently overridden by the{' '}
                      <code>STAFF_ADMIN_PASSWORD</code> environment secret. Remove that
                      secret if you prefer managing login credentials directly here.
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="sec-username"
                            className="block text-xs font-semibold text-[#0F172A]"
                          >
                            Staff Username *
                          </label>
                          <input
                            id="sec-username"
                            required
                            minLength={3}
                            maxLength={60}
                            value={secNewUser}
                            onChange={(e) => setSecNewUser(e.target.value)}
                            className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="sec-curr-pass"
                            className="block text-xs font-semibold text-[#0F172A]"
                          >
                            Current Password *
                          </label>
                          <input
                            id="sec-curr-pass"
                            type="password"
                            required
                            value={secCurrentPass}
                            onChange={(e) => setSecCurrentPass(e.target.value)}
                            className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="sec-new-pass"
                            className="block text-xs font-semibold text-[#0F172A]"
                          >
                            New Password (leave blank to keep current password)
                          </label>
                          <input
                            id="sec-new-pass"
                            type="password"
                            minLength={8}
                            value={secNewPass}
                            onChange={(e) => setSecNewPass(e.target.value)}
                            placeholder="Minimum 8 characters"
                            className="mt-1 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={savingSecurity}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1034A6] px-5 text-xs font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60"
                      >
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        Update Username &amp; Password
                      </button>
                    </>
                  )}
                </form>
              </div>
            )}

            {/* TAB: OVERVIEW */}
            {activeTab === 'overview' && isAdmin && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <p className="text-xs text-[#475569]">New Inquiries</p>
                    <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#B45309]">
                      {openInquiriesCount}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <p className="text-xs text-[#475569]">Pending Applications</p>
                    <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#1034A6]">
                      {pendingAdmissionsCount}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <p className="text-xs text-[#475569]">Active Bulletins</p>
                    <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F172A]">
                      {displayedAnnouncements.filter((a) => a.active).length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <p className="text-xs text-[#475569]">Leadership Profiles</p>
                    <p className="mt-1 font-mono-tabular text-3xl font-semibold text-[#0F172A]">
                      {leadership.length}
                    </p>
                  </div>
                </div>

                {isCatalogUnseeded && (
                  <div className="rounded-2xl border border-[#1034A6]/30 bg-white p-6 space-y-3">
                    <div className="flex items-start gap-3">
                      <Database className="mt-0.5 h-5 w-5 text-[#1034A6]" aria-hidden="true" />
                      <div>
                        <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                          Initialize Live Firestore Campus Catalog
                        </h2>
                        <p className="mt-1 text-sm text-[#475569]">
                          Currently displaying starter catalog defaults locally. Click
                          below to save the 4 RTB trades, campus announcements,
                          upcoming events, and School Leadership directory into
                          Firestore so staff can edit them anytime.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeedCatalog()}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1034A6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60"
                    >
                      {seeding && (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      )}
                      Publish Starter Catalog to Firestore
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB: LEADERSHIP & ADMINISTRATION */}
            {activeTab === 'leadership' && isAdmin && (
              <div className="space-y-6">
                {liveCounts.leadershipCount === 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1034A6]/25 bg-white p-5">
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        Showing starter leadership directory locally
                      </p>
                      <p className="text-xs text-[#475569]">
                        Publish the starter profiles to Firestore or click Edit on any
                        leader below to update the website live.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeedLeadershipOnly()}
                      className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#1034A6] px-4 text-xs font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60"
                    >
                      Sync Starter Leadership to Firestore
                    </button>
                  </div>
                )}

                <form
                  onSubmit={handleSaveLeader}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                      {editingLeaderId
                        ? `Edit Leadership Member: ${ldrName}`
                        : 'Add School Leadership & Administration Member'}
                    </h2>
                    {editingLeaderId && (
                      <button
                        type="button"
                        onClick={resetLeaderForm}
                        className="text-xs font-semibold text-[#1034A6] hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="ldr-name"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="ldr-name"
                        required
                        maxLength={FIELD_LIMITS.studentNameMax}
                        value={ldrName}
                        onChange={(e) => setLdrName(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ldr-email"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Official Email *
                      </label>
                      <input
                        id="ldr-email"
                        type="email"
                        required
                        maxLength={FIELD_LIMITS.emailMax}
                        value={ldrEmail}
                        onChange={(e) => setLdrEmail(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ldr-role-en"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Title / Role (English) *
                      </label>
                      <input
                        id="ldr-role-en"
                        required
                        maxLength={FIELD_LIMITS.roleMax}
                        placeholder="e.g. Head Mistress, Dean of Studies"
                        value={ldrRoleEn}
                        onChange={(e) => setLdrRoleEn(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ldr-role-kin"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Title / Role (Kinyarwanda)
                      </label>
                      <input
                        id="ldr-role-kin"
                        maxLength={FIELD_LIMITS.roleMax}
                        placeholder="e.g. Umuyobozi w’Ikigo"
                        value={ldrRoleKin}
                        onChange={(e) => setLdrRoleKin(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ldr-photo-preset"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Campus Photo Preset or Custom URL
                      </label>
                      <select
                        id="ldr-photo-preset"
                        value={
                          STAFF_PHOTO_PRESETS.some((p) => p.url === ldrImageUrl)
                            ? ldrImageUrl
                            : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) setLdrImageUrl(e.target.value);
                        }}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm"
                      >
                        <option value="">Custom photo URL below...</option>
                        {STAFF_PHOTO_PRESETS.map((p) => (
                          <option key={p.url} value={p.url}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="ldr-photo-url"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Photo Path / URL
                      </label>
                      <input
                        id="ldr-photo-url"
                        maxLength={240}
                        value={ldrImageUrl}
                        onChange={(e) => setLdrImageUrl(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ldr-order"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Display Order (1 = First)
                      </label>
                      <input
                        id="ldr-order"
                        type="number"
                        min={0}
                        max={1000}
                        value={ldrOrder}
                        onChange={(e) => setLdrOrder(Number(e.target.value))}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm font-mono-tabular"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="ldr-bio-en"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Responsibility Summary (English)
                      </label>
                      <textarea
                        id="ldr-bio-en"
                        rows={3}
                        maxLength={FIELD_LIMITS.bioMax}
                        value={ldrBioEn}
                        onChange={(e) => setLdrBioEn(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ldr-bio-kin"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Responsibility Summary (Kinyarwanda)
                      </label>
                      <textarea
                        id="ldr-bio-kin"
                        rows={3}
                        maxLength={FIELD_LIMITS.bioMax}
                        value={ldrBioKin}
                        onChange={(e) => setLdrBioKin(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] p-3 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingLeader}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1034A6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60"
                  >
                    <Users className="h-4 w-4" aria-hidden="true" />
                    {savingLeader
                      ? 'Saving...'
                      : editingLeaderId
                        ? 'Update Leadership Profile'
                        : 'Add Leadership Member'}
                  </button>
                </form>

                {/* Current Leadership Cards */}
                <div className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white">
                  {leadership.map((member) => (
                    <div
                      key={member.id}
                      className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-4">
                        <AccessibleImage
                          src={member.imageUrl || '/assets/staff-chance.jpg'}
                          alt={member.name}
                          className="h-14 w-14 shrink-0 rounded-xl object-cover object-top border border-[#E2E8F0]"
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#1034A6]">
                            #{member.displayOrder} · {member.roleEn}
                            {member.roleKin ? ` (${member.roleKin})` : ''}
                          </p>
                          <p className="font-display text-base font-semibold text-[#0F172A]">
                            {member.name}
                          </p>
                          <p className="text-xs text-[#475569]">{member.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditLeader(member)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 text-xs font-semibold text-[#1034A6] hover:bg-[#EFF3FA]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        {liveCounts.leadershipCount > 0 && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteLeader(member.id, member.name)}
                            aria-label={`Delete ${member.name}`}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: ANNOUNCEMENTS */}
            {activeTab === 'announcements' && isAdmin && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateAnnouncement}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4"
                >
                  <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                    Publish New Announcement or Alert
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cms-ann-title"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Headline (English) *
                      </label>
                      <input
                        id="cms-ann-title"
                        required
                        maxLength={FIELD_LIMITS.titleMax}
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-ann-kin"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Headline (Kinyarwanda, Optional)
                      </label>
                      <input
                        id="cms-ann-kin"
                        maxLength={FIELD_LIMITS.titleMax}
                        value={annTitleKin}
                        onChange={(e) => setAnnTitleKin(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-ann-pri"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Priority
                      </label>
                      <select
                        id="cms-ann-pri"
                        value={annPriority}
                        onChange={(e) =>
                          setAnnPriority(e.target.value as AnnouncementPriority)
                        }
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm bg-white"
                      >
                        <option value="notice">Notice</option>
                        <option value="urgent">Urgent Alert (Top Banner)</option>
                        <option value="news">Campus News</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="cms-ann-cat"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Category
                      </label>
                      <select
                        id="cms-ann-cat"
                        value={annCategory}
                        onChange={(e) =>
                          setAnnCategory(e.target.value as AnnouncementCategory)
                        }
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm bg-white"
                      >
                        <option value="Community">Community</option>
                        <option value="Academics">Academics</option>
                        <option value="Admissions">Admissions</option>
                        <option value="Administration">Administration</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="cms-ann-sum"
                      className="block text-xs font-medium text-[#0F172A]"
                    >
                      Summary *
                    </label>
                    <textarea
                      id="cms-ann-sum"
                      required
                      rows={3}
                      maxLength={FIELD_LIMITS.summaryMax}
                      value={annSummary}
                      onChange={(e) => setAnnSummary(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E2E8F0] p-3 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingAnn}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1034A6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1943C2]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {savingAnn ? 'Publishing...' : 'Publish Announcement'}
                  </button>
                </form>

                <div className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white">
                  {displayedAnnouncements.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#475569]">
                          <span className="font-semibold capitalize text-[#1034A6]">
                            {item.priority}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.active ? 'Visible' : 'Archived'}</span>
                        </div>
                        <p className="mt-1 font-semibold text-[#0F172A]">
                          {item.title}
                        </p>
                      </div>
                      {(adminAnnouncements !== null ||
                        liveCounts.announcementsCount > 0) && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleToggleAnnouncement(item)}
                            className="min-h-[36px] rounded-lg border border-[#E2E8F0] px-3 text-xs font-semibold text-[#0F172A] hover:bg-[#EFF3FA]"
                          >
                            {item.active ? 'Archive' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteAnnouncement(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: EVENTS */}
            {activeTab === 'events' && isAdmin && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateEvent}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4"
                >
                  <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                    Add Campus Event
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cms-evt-title"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Event Title *
                      </label>
                      <input
                        id="cms-evt-title"
                        required
                        maxLength={FIELD_LIMITS.titleMax}
                        value={evtTitle}
                        onChange={(e) => setEvtTitle(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-evt-cat"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Category
                      </label>
                      <select
                        id="cms-evt-cat"
                        value={evtCategory}
                        onChange={(e) =>
                          setEvtCategory(e.target.value as EventCategory)
                        }
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm bg-white"
                      >
                        <option value="academic">Academic</option>
                        <option value="arts">Arts &amp; Culture</option>
                        <option value="athletics">Athletics</option>
                        <option value="community">Community</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="cms-evt-date"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Date *
                      </label>
                      <input
                        id="cms-evt-date"
                        type="date"
                        required
                        value={evtDate}
                        onChange={(e) => setEvtDate(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-evt-time"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Time Label *
                      </label>
                      <input
                        id="cms-evt-time"
                        required
                        maxLength={FIELD_LIMITS.timeLabelMax}
                        value={evtTime}
                        onChange={(e) => setEvtTime(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-evt-loc"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Location *
                      </label>
                      <input
                        id="cms-evt-loc"
                        required
                        maxLength={FIELD_LIMITS.locationMax}
                        value={evtLocation}
                        onChange={(e) => setEvtLocation(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-evt-acc"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Accessibility Notes
                      </label>
                      <input
                        id="cms-evt-acc"
                        maxLength={FIELD_LIMITS.accessibilityNotesMax}
                        value={evtAccess}
                        onChange={(e) => setEvtAccess(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="cms-evt-desc"
                      className="block text-xs font-medium text-[#0F172A]"
                    >
                      Description (min 10 chars) *
                    </label>
                    <textarea
                      id="cms-evt-desc"
                      required
                      rows={3}
                      maxLength={FIELD_LIMITS.summaryMax}
                      value={evtDesc}
                      onChange={(e) => setEvtDesc(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E2E8F0] p-3 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingEvt}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1034A6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1943C2]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {savingEvt ? 'Saving...' : 'Add Event'}
                  </button>
                </form>

                <div className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white">
                  {events.map((evt) => (
                    <div
                      key={evt.id}
                      className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-mono-tabular text-xs text-[#1034A6]">
                          {evt.eventDate} · {evt.timeLabel} · {evt.category}
                        </p>
                        <p className="mt-1 font-semibold text-[#0F172A]">
                          {evt.title}
                        </p>
                        <p className="text-xs text-[#475569]">{evt.location}</p>
                      </div>
                      {liveCounts.eventsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteEvent(evt.id)}
                          aria-label={`Delete ${evt.title}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-red-700 self-start sm:self-center"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: PROGRAMS */}
            {activeTab === 'programs' && isAdmin && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateProgram}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4"
                >
                  <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                    Add or Update TVET Program
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cms-prog-code"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Trade Code (e.g. NIT) *
                      </label>
                      <input
                        id="cms-prog-code"
                        required
                        maxLength={24}
                        value={progCode}
                        onChange={(e) => setProgCode(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-prog-name"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Program Name *
                      </label>
                      <input
                        id="cms-prog-name"
                        required
                        maxLength={120}
                        value={progName}
                        onChange={(e) => setProgName(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-prog-div"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Division
                      </label>
                      <select
                        id="cms-prog-div"
                        value={progDivision}
                        onChange={(e) =>
                          setProgDivision(e.target.value as ProgramDivision)
                        }
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm bg-white"
                      >
                        <option value="TVET Trades">TVET Trades</option>
                        <option value="Short Courses">Short Courses</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="cms-prog-levels"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Levels *
                      </label>
                      <input
                        id="cms-prog-levels"
                        required
                        maxLength={80}
                        value={progLevels}
                        onChange={(e) => setProgLevels(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-prog-lead"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Faculty Lead *
                      </label>
                      <input
                        id="cms-prog-lead"
                        required
                        maxLength={100}
                        value={progLead}
                        onChange={(e) => setProgLead(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-prog-ratio"
                        className="block text-xs font-medium text-[#0F172A]"
                      >
                        Class / Lab Ratio *
                      </label>
                      <input
                        id="cms-prog-ratio"
                        required
                        maxLength={40}
                        value={progRatio}
                        onChange={(e) => setProgRatio(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="cms-prog-sum"
                      className="block text-xs font-medium text-[#0F172A]"
                    >
                      Program Overview *
                    </label>
                    <textarea
                      id="cms-prog-sum"
                      required
                      rows={3}
                      maxLength={FIELD_LIMITS.summaryMax}
                      value={progSummary}
                      onChange={(e) => setProgSummary(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E2E8F0] p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cms-prog-out"
                      className="block text-xs font-medium text-[#0F172A]"
                    >
                      Career Outcomes
                    </label>
                    <input
                      id="cms-prog-out"
                      maxLength={500}
                      value={progOutcomes}
                      onChange={(e) => setProgOutcomes(e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProg}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1034A6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1943C2]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {savingProg ? 'Saving...' : 'Save Program'}
                  </button>
                </form>

                <div className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white">
                  {programs.map((prog) => (
                    <div key={prog.id} className="p-5">
                      <p className="font-mono-tabular text-xs font-semibold text-[#1034A6]">
                        {prog.code} · {prog.division} · {prog.levels}
                      </p>
                      <p className="mt-1 font-semibold text-[#0F172A]">{prog.name}</p>
                      <p className="mt-1 text-xs text-[#475569]">{prog.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: ADMISSIONS */}
            {activeTab === 'admissions' && isAdmin && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-white p-1 border border-[#E2E8F0] self-start">
                  {(
                    [
                      'all',
                      'submitted',
                      'under_review',
                      'interview_scheduled',
                      'accepted',
                      'waitlisted',
                    ] as const
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAdmissionFilter(st)}
                      className={`min-h-[36px] rounded-md px-3 text-xs font-semibold capitalize whitespace-nowrap ${
                        admissionFilter === st
                          ? 'bg-[#1034A6] text-white'
                          : 'text-[#475569]'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>

                {loadingSubmissions ? (
                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
                    Loading applications...
                  </div>
                ) : filteredAdmissions.length === 0 ? (
                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
                    No admissions applications found in this status filter.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredAdmissions.map((app) => (
                      <article
                        key={app.id}
                        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="font-mono-tabular text-xs text-[#1034A6]">
                              {app.trade} · {app.level} · ID: {app.id}
                            </p>
                            <h3 className="mt-1 font-display text-lg font-semibold text-[#0F172A]">
                              {app.studentName}
                            </h3>
                            <p className="text-xs text-[#475569]">
                              DOB:{' '}
                              <span className="font-mono-tabular">
                                {app.dateOfBirth}
                              </span>{' '}
                              · {app.gender} · {app.email} ·{' '}
                              <span className="font-mono-tabular">{app.phone}</span>
                            </p>
                          </div>
                          <span className="font-mono-tabular rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold capitalize text-[#0F172A]">
                            {app.status.replace('_', ' ')}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-2 rounded-xl bg-[#F8FAFC] p-4 text-xs text-[#475569] sm:grid-cols-2">
                          <p>
                            <strong className="text-[#0F172A]">Parents:</strong>{' '}
                            {app.fatherName} &amp; {app.motherName}
                          </p>
                          <p>
                            <strong className="text-[#0F172A]">Location:</strong>{' '}
                            {app.village}, {app.cell}, {app.sector}, {app.district}
                          </p>
                          {app.statement && (
                            <p className="sm:col-span-2">
                              <strong className="text-[#0F172A]">Notes:</strong>{' '}
                              {app.statement}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-3 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:items-center">
                          <input
                            type="text"
                            aria-label={`Staff review note for ${app.studentName}`}
                            placeholder="Add internal admissions review note..."
                            value={admissionNotes[app.id] ?? app.staffNote}
                            onChange={(e) =>
                              setAdmissionNotes((prev) => ({
                                ...prev,
                                [app.id]: e.target.value,
                              }))
                            }
                            className="min-h-[40px] flex-1 rounded-lg border border-[#E2E8F0] px-3 text-xs"
                          />
                          <select
                            aria-label={`Update status for ${app.studentName}`}
                            value={app.status}
                            onChange={(e) =>
                              void handleUpdateAdmission(
                                app,
                                e.target.value as AdmissionStatus
                              )
                            }
                            className="min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold"
                          >
                            <option value="submitted">Submitted</option>
                            <option value="under_review">Under Review</option>
                            <option value="interview_scheduled">
                              Interview Scheduled
                            </option>
                            <option value="accepted">Accepted</option>
                            <option value="waitlisted">Waitlisted</option>
                          </select>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: INQUIRIES */}
            {activeTab === 'inquiries' && isAdmin && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-white p-1 border border-[#E2E8F0] self-start">
                  {(['all', 'new', 'in_progress', 'resolved'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setInquiryFilter(st)}
                        className={`min-h-[36px] rounded-md px-3 text-xs font-semibold capitalize whitespace-nowrap ${
                          inquiryFilter === st
                            ? 'bg-[#1034A6] text-white'
                            : 'text-[#475569]'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    )
                  )}
                </div>

                {filteredInquiries.length === 0 ? (
                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
                    No inquiries match this filter.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredInquiries.map((inq) => (
                      <article
                        key={inq.id}
                        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold capitalize text-[#1034A6]">
                              Topic: {inq.topic.replace('_', ' ')}
                            </p>
                            <h3 className="mt-1 font-display text-lg font-semibold text-[#0F172A]">
                              {inq.senderName}
                            </h3>
                            <p className="text-xs text-[#475569]">
                              {inq.email}
                              {inq.phone ? ` · ${inq.phone}` : ''}
                            </p>
                          </div>
                          <span className="font-mono-tabular rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold capitalize text-[#0F172A]">
                            {inq.status.replace('_', ' ')}
                          </span>
                        </div>

                        <p className="rounded-xl bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#0F172A]">
                          {inq.message}
                        </p>

                        <div className="flex flex-col gap-3 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:items-center">
                          <input
                            type="text"
                            aria-label={`Staff note for inquiry from ${inq.senderName}`}
                            placeholder="Log response or follow-up action note..."
                            value={inquiryNotes[inq.id] ?? inq.staffReplyNote}
                            onChange={(e) =>
                              setInquiryNotes((prev) => ({
                                ...prev,
                                [inq.id]: e.target.value,
                              }))
                            }
                            className="min-h-[40px] flex-1 rounded-lg border border-[#E2E8F0] px-3 text-xs"
                          />
                          <select
                            aria-label={`Update status for inquiry from ${inq.senderName}`}
                            value={inq.status}
                            onChange={(e) =>
                              void handleUpdateInquiry(
                                inq,
                                e.target.value as InquiryStatus
                              )
                            }
                            className="min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold"
                          >
                            <option value="new">New</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

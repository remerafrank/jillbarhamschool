import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { type User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileDown,
  Loader2,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import { SCHOOL_INFO } from '../data/schoolContent';
import {
  DATE_REGEX,
  EMAIL_REGEX,
  FIELD_LIMITS,
  sanitizeText,
  type AdmissionApplication,
  type GenderOption,
  type Language,
  type LevelOption,
  type TradeOption,
} from '../types';

interface AdmissionsViewProps {
  language: Language;
  initialTrade?: TradeOption;
  currentUser: User | null;
}

const TRADES: TradeOption[] = ['NIT', 'TOR', 'ACC', 'FBO', 'Short Course FBO'];
const LEVELS: LevelOption[] = [
  'Level 3',
  'Level 4',
  'Level 5',
  'S4',
  'S5',
  'S6',
  'Short Course',
];
const GENDERS: GenderOption[] = ['Female', 'Male', 'Other'];

export const AdmissionsView: React.FC<AdmissionsViewProps> = ({
  language,
  initialTrade,
  currentUser,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [studentName, setStudentName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+250 ');
  const [gender, setGender] = useState<GenderOption>('Female');

  const [trade, setTrade] = useState<TradeOption>(initialTrade || 'NIT');
  const [level, setLevel] = useState<LevelOption>('Level 3');
  const [statement, setStatement] = useState('');

  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [district, setDistrict] = useState('Rusizi');
  const [sector, setSector] = useState('');
  const [cell, setCell] = useState('');
  const [village, setVillage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receiptId, setReceiptId] = useState<string | null>(null);

  const [myApps, setMyApps] = useState<AdmissionApplication[]>([]);

  useEffect(() => {
    if (initialTrade) {
      setTrade(initialTrade);
    }
  }, [initialTrade]);

  useEffect(() => {
    if (!currentUser || !currentUser.emailVerified) {
      setMyApps([]);
      return;
    }

    const q = query(
      collection(db, 'admissions'),
      where('applicantUid', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<AdmissionApplication, 'id'>),
        }));
        setMyApps(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'admissions');
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const validateStep = (targetStep: 1 | 2 | 3): boolean => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 1) {
      if (studentName.trim().length < 2) {
        nextErrors.studentName =
          language === 'en'
            ? 'Please enter the student’s full name (at least 2 characters).'
            : 'Andika amazina yose y’umunyeshuri.';
      }
      if (!DATE_REGEX.test(dateOfBirth)) {
        nextErrors.dateOfBirth =
          language === 'en'
            ? 'Select a valid date of birth (YYYY-MM-DD).'
            : 'Hitamo itariki y’amavuko yemewe.';
      }
      if (!EMAIL_REGEX.test(email.trim())) {
        nextErrors.email =
          language === 'en'
            ? 'Enter a valid guardian or student email address.'
            : 'Andika imeyili yemewe.';
      }
      if (phone.trim().length < 7) {
        nextErrors.phone =
          language === 'en'
            ? 'Enter a reachable phone number (e.g. +250 788 000 000).'
            : 'Andika nimero ya telefoni ikora.';
      }
    }

    if (targetStep === 2) {
      if (!trade) {
        nextErrors.trade = 'Select an academic trade.';
      }
      if (!level) {
        nextErrors.level = 'Select a target level.';
      }
    }

    if (targetStep === 3) {
      if (fatherName.trim().length < 2) {
        nextErrors.fatherName =
          language === 'en'
            ? 'Enter father or guardian name.'
            : 'Andika izina rya se cyangwa umubyeyi.';
      }
      if (motherName.trim().length < 2) {
        nextErrors.motherName =
          language === 'en'
            ? 'Enter mother or guardian name.'
            : 'Andika izina rya nyina cyangwa umubyeyi.';
      }
      if (district.trim().length < 2) nextErrors.district = 'Enter district.';
      if (sector.trim().length < 2) nextErrors.sector = 'Enter sector.';
      if (cell.trim().length < 2) nextErrors.cell = 'Enter cell.';
      if (village.trim().length < 2) nextErrors.village = 'Enter village.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep(1)) setStep(2);
    else if (step === 2 && validateStep(2)) setStep(3);
    else if (step === 3 && validateStep(3)) setStep(4);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const payload = {
      studentName: sanitizeText(studentName, FIELD_LIMITS.studentNameMax),
      dateOfBirth: dateOfBirth.trim(),
      email: sanitizeText(email, FIELD_LIMITS.emailMax),
      phone: sanitizeText(phone, FIELD_LIMITS.phoneMax),
      gender,
      trade,
      level,
      fatherName: sanitizeText(fatherName, FIELD_LIMITS.studentNameMax),
      motherName: sanitizeText(motherName, FIELD_LIMITS.studentNameMax),
      district: sanitizeText(district, FIELD_LIMITS.adminAreaMax),
      sector: sanitizeText(sector, FIELD_LIMITS.adminAreaMax),
      cell: sanitizeText(cell, FIELD_LIMITS.adminAreaMax),
      village: sanitizeText(village, FIELD_LIMITS.adminAreaMax),
      statement: sanitizeText(statement, FIELD_LIMITS.statementMax),
      status: 'submitted' as const,
      staffNote: '',
      applicantUid:
        currentUser && currentUser.emailVerified ? currentUser.uid : '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, 'admissions'), payload);
      setReceiptId(docRef.id);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'admissions');
      } catch (wrapped) {
        setSubmitError(
          wrapped instanceof Error
            ? 'Unable to submit application right now. Please verify all fields and try again.'
            : 'Submission failed.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setReceiptId(null);
    setStep(1);
    setStudentName('');
    setDateOfBirth('');
    setEmail('');
    setPhone('+250 ');
    setStatement('');
    setFatherName('');
    setMotherName('');
    setSector('');
    setCell('');
    setVillage('');
    setErrors({});
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-[#1034A6]">
            {language === 'en'
              ? 'Online Admissions Portal'
              : 'Kwiyandikisha Kuri Murandasi'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#0F172A] sm:text-4xl">
            {language === 'en'
              ? 'Student Registration Application'
              : 'Urupapuro Rwo Kwiyandikisha'}
          </h1>
        </div>
        <a
          href={SCHOOL_INFO.babyeyiPdfUrl}
          download="jill-barham-babyeyi-circular.pdf"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#1034A6] hover:text-[#1034A6] whitespace-nowrap self-start"
        >
          <FileDown className="h-4 w-4 text-[#1034A6]" aria-hidden="true" />
          {language === 'en' ? 'Babyeyi Circular (PDF)' : 'Inyandiko ya Babyeyi'}
        </a>
      </div>

      {/* Confirmation Receipt */}
      {receiptId ? (
        <section
          aria-live="polite"
          className="rounded-2xl border border-[#1034A6]/30 bg-white p-8 space-y-5"
        >
          <div className="flex items-start gap-4">
            <CheckCircle2
              className="mt-0.5 h-7 w-7 shrink-0 text-[#1034A6]"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
                {language === 'en'
                  ? 'Application Submitted Successfully'
                  : 'Kwiyandikisha Byagenze Neza'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {language === 'en'
                  ? 'Your registration has been recorded in the Jill Barham TSS admissions database. Please save your reference ID below.'
                  : 'Amakuru yo kwiyandikisha yoherejwe mu biro by’ikigo. Bika nimero ya dosiye yawe hasi.'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#FAFAF9] p-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[#475569]">Reference ID</p>
              <p className="mt-1 font-mono-tabular text-sm font-semibold text-[#0F172A]">
                {receiptId}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#475569]">Applicant</p>
              <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                {studentName}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#475569]">Selected Trade & Level</p>
              <p className="mt-1 text-sm font-semibold text-[#1034A6]">
                {trade} · {level}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetForm}
            className="inline-flex min-h-[44px] items-center rounded-lg bg-[#1034A6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1943C2]"
          >
            {language === 'en'
              ? 'Submit Another Application'
              : 'Iyandikishe Undi Munyeshuri'}
          </button>
        </section>
      ) : (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 space-y-8">
          {/* Accessible Step Indicator */}
          <nav aria-label="Application steps">
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { num: 1, en: 'Student Info', kin: 'Umunyeshuri' },
                { num: 2, en: 'Trade & Level', kin: 'Ishami' },
                { num: 3, en: 'Parents & Location', kin: 'Ababyeyi n’Aho Atuye' },
                { num: 4, en: 'Review & Submit', kin: 'Emeza' },
              ].map((s) => {
                const isCurrent = step === s.num;
                const isDone = step > s.num;
                return (
                  <li
                    key={s.num}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
                      isCurrent
                        ? 'border-[#1034A6] bg-[#1034A6]/5 text-[#1034A6]'
                        : isDone
                          ? 'border-[#E2E8F0] bg-[#F1F5F9] text-[#0F172A]'
                          : 'border-[#E2E8F0] bg-white text-[#475569]'
                    }`}
                  >
                    <span className="font-mono-tabular">0{s.num}. </span>
                    {language === 'en' ? s.en : s.kin}
                  </li>
                );
              })}
            </ol>
          </nav>

          {Object.keys(errors).length > 0 && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-[#0F172A]"
            >
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-[#B45309]">
                  {language === 'en'
                    ? 'Please correct the highlighted fields below:'
                    : 'Kosora ibibazo biri mu bisubizo hasi:'}
                </p>
                <ul className="mt-1 list-disc pl-5 text-xs text-[#475569]">
                  {Object.values(errors).map((msg, idx) => (
                    <li key={idx}>{msg}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
            >
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {step === 1 && (
              <fieldset className="space-y-5">
                <legend className="font-display text-xl font-semibold text-[#0F172A]">
                  {language === 'en'
                    ? '1. Student Personal Details'
                    : '1. Umwirondoro w’Umunyeshuri'}
                </legend>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="adm-name"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Student Full Name *' : 'Amazina Yose *'}
                    </label>
                    <input
                      id="adm-name"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.studentNameMax}
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      aria-invalid={Boolean(errors.studentName)}
                      aria-describedby={errors.studentName ? 'err-name' : undefined}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    />
                    {errors.studentName && (
                      <p id="err-name" className="mt-1 text-xs text-[#B45309]">
                        {errors.studentName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="adm-dob"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Date of Birth *' : 'Itariki y’Amavuko *'}
                    </label>
                    <input
                      id="adm-dob"
                      type="date"
                      required
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      aria-invalid={Boolean(errors.dateOfBirth)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    />
                    {errors.dateOfBirth && (
                      <p className="mt-1 text-xs text-[#B45309]">
                        {errors.dateOfBirth}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="adm-email"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Contact Email *' : 'Imeyili *'}
                    </label>
                    <input
                      id="adm-email"
                      type="email"
                      required
                      maxLength={FIELD_LIMITS.emailMax}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      placeholder="parent@example.com"
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-[#B45309]">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="adm-phone"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en'
                        ? 'Mobile Number *'
                        : 'Nimero ya Telefoni *'}
                    </label>
                    <input
                      id="adm-phone"
                      type="tel"
                      required
                      maxLength={FIELD_LIMITS.phoneMax}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm font-mono-tabular text-[#0F172A]"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-[#B45309]">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="adm-gender"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Gender *' : 'Igitsina *'}
                    </label>
                    <select
                      id="adm-gender"
                      value={gender}
                      onChange={(e) => setGender(e.target.value as GenderOption)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    >
                      {GENDERS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </fieldset>
            )}

            {step === 2 && (
              <fieldset className="space-y-5">
                <legend className="font-display text-xl font-semibold text-[#0F172A]">
                  {language === 'en'
                    ? '2. Trade & Academic Level Selection'
                    : '2. Hitamo Ishami n’Icyiciro'}
                </legend>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="adm-trade"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Preferred Trade *' : 'Ishami *'}
                    </label>
                    <select
                      id="adm-trade"
                      value={trade}
                      onChange={(e) => setTrade(e.target.value as TradeOption)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    >
                      {TRADES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="adm-level"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Entry Level *' : 'Icyiciro *'}
                    </label>
                    <select
                      id="adm-level"
                      value={level}
                      onChange={(e) => setLevel(e.target.value as LevelOption)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    >
                      {LEVELS.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="adm-statement"
                    className="block text-sm font-medium text-[#0F172A]"
                  >
                    {language === 'en'
                      ? 'Student Interests or Previous School Notes (Optional)'
                      : 'Icyo wifuza kwiga cyangwa ishuri wizeho (Si itegeko)'}
                  </label>
                  <textarea
                    id="adm-statement"
                    rows={4}
                    maxLength={FIELD_LIMITS.statementMax}
                    value={statement}
                    onChange={(e) => setStatement(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white p-3.5 text-sm text-[#0F172A]"
                  />
                </div>
              </fieldset>
            )}

            {step === 3 && (
              <fieldset className="space-y-5">
                <legend className="font-display text-xl font-semibold text-[#0F172A]">
                  {language === 'en'
                    ? '3. Parents & Residence Details'
                    : '3. Ababyeyi n’Aho Mutuye'}
                </legend>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="adm-father"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Father / Guardian Name *' : 'Amazina ya Se *'}
                    </label>
                    <input
                      id="adm-father"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.studentNameMax}
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="adm-mother"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Mother / Guardian Name *' : 'Amazina ya Nyina *'}
                    </label>
                    <input
                      id="adm-mother"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.studentNameMax}
                      value={motherName}
                      onChange={(e) => setMotherName(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="adm-district"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'District *' : 'Akarere *'}
                    </label>
                    <input
                      id="adm-district"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.adminAreaMax}
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="adm-sector"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Sector *' : 'Umurenge *'}
                    </label>
                    <input
                      id="adm-sector"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.adminAreaMax}
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="adm-cell"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Cell *' : 'Akagari *'}
                    </label>
                    <input
                      id="adm-cell"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.adminAreaMax}
                      value={cell}
                      onChange={(e) => setCell(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="adm-village"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {language === 'en' ? 'Village *' : 'Umudugudu *'}
                    </label>
                    <input
                      id="adm-village"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.adminAreaMax}
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                    />
                  </div>
                </div>
              </fieldset>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                  {language === 'en'
                    ? '4. Review Application Summary'
                    : '4. Genzura Amakuru Yawe'}
                </h2>
                <dl className="grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#FAFAF9] p-5 sm:grid-cols-2 text-sm">
                  <div>
                    <dt className="text-xs text-[#475569]">Student Name</dt>
                    <dd className="font-semibold text-[#0F172A]">{studentName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#475569]">Date of Birth · Gender</dt>
                    <dd className="font-semibold text-[#0F172A]">
                      <span className="font-mono-tabular">{dateOfBirth}</span> · {gender}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#475569]">Trade & Level</dt>
                    <dd className="font-semibold text-[#1034A6]">
                      {trade} · {level}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#475569]">Contact</dt>
                    <dd className="font-semibold text-[#0F172A]">
                      {email} · <span className="font-mono-tabular">{phone}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#475569]">Parents</dt>
                    <dd className="font-semibold text-[#0F172A]">
                      {fatherName} & {motherName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#475569]">Residence</dt>
                    <dd className="font-semibold text-[#0F172A]">
                      {village}, {cell}, {sector}, {district}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-6">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-[#F1F5F9]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {language === 'en' ? 'Back' : 'Subira Inyuma'}
                </button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1034A6] px-6 py-2 text-sm font-semibold text-white hover:bg-[#1943C2]"
                >
                  {language === 'en' ? 'Continue' : 'Komeza'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1034A6] px-6 py-2 text-sm font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  {submitting
                    ? language === 'en'
                      ? 'Submitting...'
                      : 'Kohereza...'
                    : language === 'en'
                      ? 'Submit Application'
                      : 'Ohereza Dosiye'}
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Applicant Status Tracking */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0F172A]">
              {language === 'en'
                ? 'Track Your Submitted Applications'
                : 'Kurikirana Aho Dosiye Yawe Igeze'}
            </h2>
            <p className="text-xs text-[#475569]">
              {currentUser
                ? `Signed in as ${currentUser.email}`
                : language === 'en'
                  ? 'Sign in with Google before submitting to track your application status live.'
                  : 'Injira ukoresheje Google kugira ngo ubashe gukurikirana dosiye yawe.'}
            </p>
          </div>
          {!currentUser && (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-[#E2E8F0] bg-[#FAFAF9] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#1034A6]"
            >
              {language === 'en' ? 'Sign in with Google' : 'Injira na Google'}
            </button>
          )}
        </div>

        {currentUser && myApps.length > 0 && (
          <div className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
            {myApps.map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    {app.studentName} · {app.trade} ({app.level})
                  </p>
                  <p className="font-mono-tabular text-xs text-[#475569]">
                    ID: {app.id}
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-semibold capitalize text-[#1034A6]">
                  Status: {app.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

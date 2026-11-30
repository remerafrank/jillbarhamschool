import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { type User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SCHOOL_INFO } from '../data/schoolContent';
import {
  EMAIL_REGEX,
  FIELD_LIMITS,
  sanitizeText,
  type InquiryTopic,
  type Language,
} from '../types';

interface ContactViewProps {
  language: Language;
  currentUser: User | null;
}

export const ContactView: React.FC<ContactViewProps> = ({
  language,
  currentUser,
}) => {
  const [senderName, setSenderName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>('admissions');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmationId, setConfirmationId] = useState<string | null>(null);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (senderName.trim().length < 2) {
      nextErrors.senderName =
        language === 'en'
          ? 'Please enter your name.'
          : 'Andika amazina yawe.';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email =
        language === 'en'
          ? 'Please enter a valid email address.'
          : 'Andika imeyili yemewe.';
    }
    if (message.trim().length < FIELD_LIMITS.inquiryMessageMin) {
      nextErrors.message =
        language === 'en'
          ? 'Please enter a message of at least 10 characters.'
          : 'Andika ubutumwa bufite nibura inyuguti 10.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError(null);

    const payload = {
      senderName: sanitizeText(senderName, FIELD_LIMITS.studentNameMax),
      email: sanitizeText(email, FIELD_LIMITS.emailMax),
      phone: sanitizeText(phone, FIELD_LIMITS.phoneMax),
      topic,
      message: sanitizeText(message, FIELD_LIMITS.inquiryMessageMax),
      status: 'new' as const,
      staffReplyNote: '',
      senderUid:
        currentUser && currentUser.emailVerified ? currentUser.uid : '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, 'inquiries'), payload);
      setConfirmationId(docRef.id);
      setSenderName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setErrors({});
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'inquiries');
      } catch {
        setSubmitError(
          language === 'en'
            ? 'Could not deliver your inquiry right now. Please try again.'
            : 'Ubutumwa ntibwashoboye koherezwa ubu. Ongera ugerageze.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* School Contact Directory */}
        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-sm font-medium text-[#1034A6]">
              {language === 'en'
                ? 'Campus Office & Admissions Desk'
                : 'Ibiro by’Ikigo n’Ubujyanama'}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[#0F172A] sm:text-4xl [text-wrap:balance]">
              {language === 'en'
                ? 'Contact Jill Barham TSS'
                : 'Twandikire Cyangwa Utubaze'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#475569]">
              {language === 'en'
                ? 'Have questions about RTB trades, boarding life, tuition, or campus visits? Messages sent here go straight to our administration inbox.'
                : 'Ufite ikibazo ku mashami yigishwa, ubuzima bw’ikigo, cyangwa gusura ikigo? Ubutumwa bwawe buhita bugera ku bayobozi b’ikigo.'}
            </p>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1034A6]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#0F172A]">Campus Location</p>
                <p className="text-[#475569]">
                  {language === 'en'
                    ? SCHOOL_INFO.locationEn
                    : SCHOOL_INFO.locationKin}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[#E2E8F0] pt-4">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#1034A6]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#0F172A]">Telephone</p>
                <a
                  href="tel:+250784931009"
                  className="font-mono-tabular text-[#1034A6] hover:underline"
                >
                  {SCHOOL_INFO.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[#E2E8F0] pt-4">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#1034A6]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#0F172A]">Official Email</p>
                <a
                  href={`mailto:${SCHOOL_INFO.email}`}
                  className="text-[#1034A6] hover:underline"
                >
                  {SCHOOL_INFO.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Validated Inquiry Form */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 lg:col-span-7">
          {confirmationId && (
            <div
              role="status"
              aria-live="polite"
              className="mb-6 flex items-start gap-3 rounded-xl border border-[#1034A6]/30 bg-[#1034A6]/5 p-4 text-sm text-[#0F172A]"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#1034A6]"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-[#1034A6]">
                  {language === 'en'
                    ? 'Inquiry Sent to School Administration'
                    : 'Ubutumwa Bwawe Bwoherejwe'}
                </p>
                <p className="mt-1 text-xs text-[#475569]">
                  Reference ID:{' '}
                  <span className="font-mono-tabular font-semibold">
                    {confirmationId}
                  </span>
                </p>
              </div>
            </div>
          )}

          {Object.keys(errors).length > 0 && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm"
            >
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <ul className="list-disc pl-4 text-xs text-[#0F172A]">
                {Object.values(errors).map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
            >
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
              {language === 'en' ? 'Send an Inquiry' : 'Ohereza Ubutumwa'}
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="inq-name"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  {language === 'en' ? 'Your Full Name *' : 'Amazina Yawe *'}
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.studentNameMax}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  aria-invalid={Boolean(errors.senderName)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                />
              </div>

              <div>
                <label
                  htmlFor="inq-email"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  {language === 'en' ? 'Email Address *' : 'Imeyili *'}
                </label>
                <input
                  id="inq-email"
                  type="email"
                  required
                  maxLength={FIELD_LIMITS.emailMax}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                />
              </div>

              <div>
                <label
                  htmlFor="inq-phone"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  {language === 'en'
                    ? 'Phone Number (Optional)'
                    : 'Telefoni (Si itegeko)'}
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  maxLength={FIELD_LIMITS.phoneMax}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+250 78..."
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm font-mono-tabular text-[#0F172A]"
                />
              </div>

              <div>
                <label
                  htmlFor="inq-topic"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  {language === 'en' ? 'Inquiry Topic *' : 'Ingingo *'}
                </label>
                <select
                  id="inq-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as InquiryTopic)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
                >
                  <option value="admissions">Admissions & Enrollment</option>
                  <option value="campus_tour">Schedule Campus Tour</option>
                  <option value="financial_aid">Tuition & Financial Aid</option>
                  <option value="general">General Administration</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="inq-message"
                className="block text-sm font-medium text-[#0F172A]"
              >
                {language === 'en' ? 'Message *' : 'Ubutumwa *'}
              </label>
              <textarea
                id="inq-message"
                rows={5}
                required
                maxLength={FIELD_LIMITS.inquiryMessageMax}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-invalid={Boolean(errors.message)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white p-3.5 text-sm text-[#0F172A]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1034A6] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1943C2] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting
                ? language === 'en'
                  ? 'Sending...'
                  : 'Kohereza...'
                : language === 'en'
                  ? 'Send Message'
                  : 'Ohereza Ubutumwa'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

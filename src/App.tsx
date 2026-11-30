import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_EVENTS,
  DEFAULT_PROGRAMS,
  LEADERSHIP_STAFF,
} from './data/schoolContent';
import type {
  ActivePage,
  Announcement,
  CampusEvent,
  Language,
  LeadershipMember,
  Program,
  TradeOption,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { AlertBanner } from './components/AlertBanner';
import { HomeView } from './components/HomeView';
import { AcademicsView } from './components/AcademicsView';
import { EventsView } from './components/EventsView';
import { GalleryView } from './components/GalleryView';
import { AdmissionsView } from './components/AdmissionsView';
import { AboutView } from './components/AboutView';
import { ContactView } from './components/ContactView';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';

function getInitialPage(): ActivePage {
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/staff')) {
    return 'staff';
  }
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>(getInitialPage);
  const [language, setLanguage] = useState<Language>('en');
  const [selectedTrade, setSelectedTrade] = useState<TradeOption | undefined>(
    undefined
  );
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [liveAnnouncements, setLiveAnnouncements] = useState<Announcement[]>([]);
  const [liveEvents, setLiveEvents] = useState<CampusEvent[]>([]);
  const [livePrograms, setLivePrograms] = useState<Program[]>([]);
  const [liveLeadership, setLiveLeadership] = useState<LeadershipMember[]>([]);

  const navigateTo = useCallback((page: ActivePage) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      const targetPath = page === 'staff' ? '/staff' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ page }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname.startsWith('/staff')) {
        setActivePage('staff');
      } else {
        setActivePage('home');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === 'kin' ? 'rw' : 'en';
  }, [language]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to public announcements, events, programs, and leadership directory
  useEffect(() => {
    const annQ = query(
      collection(db, 'announcements'),
      where('active', '==', true)
    );
    const evtQ = query(collection(db, 'events'), orderBy('eventDate', 'asc'));
    const progQ = query(collection(db, 'programs'));
    const ldrQ = query(collection(db, 'leadership'), orderBy('displayOrder', 'asc'));

    const unsubAnn = onSnapshot(
      annQ,
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Announcement, 'id'>),
        }));
        setLiveAnnouncements(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'announcements');
      }
    );

    const unsubEvt = onSnapshot(
      evtQ,
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CampusEvent, 'id'>),
        }));
        setLiveEvents(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'events');
      }
    );

    const unsubProg = onSnapshot(
      progQ,
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Program, 'id'>),
        }));
        setLivePrograms(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'programs');
      }
    );

    const unsubLdr = onSnapshot(
      ldrQ,
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LeadershipMember, 'id'>),
        }));
        setLiveLeadership(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'leadership');
      }
    );

    return () => {
      unsubAnn();
      unsubEvt();
      unsubProg();
      unsubLdr();
    };
  }, []);

  const announcements =
    liveAnnouncements.length > 0 ? liveAnnouncements : DEFAULT_ANNOUNCEMENTS;
  const events = liveEvents.length > 0 ? liveEvents : DEFAULT_EVENTS;
  const programs = livePrograms.length > 0 ? livePrograms : DEFAULT_PROGRAMS;
  const leadership =
    liveLeadership.length > 0 ? liveLeadership : LEADERSHIP_STAFF;

  const handleApplyTrade = (trade: TradeOption) => {
    setSelectedTrade(trade);
    navigateTo('admissions');
  };

  // Standalone /staff webpage (completely separate from the public website chrome)
  if (activePage === 'staff') {
    return (
      <ErrorBoundary>
        <AdminDashboard
          currentUser={currentUser}
          authReady={authReady}
          liveCounts={{
            announcementsCount: liveAnnouncements.length,
            eventsCount: liveEvents.length,
            programsCount: livePrograms.length,
            leadershipCount: liveLeadership.length,
          }}
          announcements={announcements}
          events={events}
          programs={programs}
          leadership={leadership}
          onBackToPublic={() => navigateTo('home')}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
        <Header
          activePage={activePage}
          language={language}
          onNavigate={navigateTo}
          onToggleLanguage={setLanguage}
        />

        <AlertBanner
          announcements={announcements}
          language={language}
          dismissedIds={dismissedAlerts}
          onDismiss={(id) => setDismissedAlerts((prev) => [...prev, id])}
          onNavigate={navigateTo}
        />

        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          {activePage === 'home' && (
            <HomeView
              language={language}
              programs={programs}
              announcements={announcements}
              events={events}
              onNavigate={navigateTo}
              onApplyTrade={handleApplyTrade}
            />
          )}

          {activePage === 'academics' && (
            <AcademicsView
              language={language}
              programs={programs}
              onApplyTrade={handleApplyTrade}
            />
          )}

          {activePage === 'events' && (
            <EventsView
              language={language}
              events={events}
              announcements={announcements}
            />
          )}

          {activePage === 'gallery' && <GalleryView language={language} />}

          {activePage === 'admissions' && (
            <AdmissionsView
              language={language}
              initialTrade={selectedTrade}
              currentUser={currentUser}
            />
          )}

          {activePage === 'about' && (
            <AboutView language={language} leadership={leadership} />
          )}

          {activePage === 'contact' && (
            <ContactView language={language} currentUser={currentUser} />
          )}
        </main>

        <Footer
          language={language}
          onNavigate={navigateTo}
          onToggleLanguage={setLanguage}
        />
      </div>
    </ErrorBoundary>
  );
}

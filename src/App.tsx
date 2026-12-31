import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import RegistrationPage from './components/RegistrationPage';
import ConfirmationPage from './components/ConfirmationPage';
import CoursesPage from './components/CoursesPage';
import PhpBundlePage from './components/PhpBundlePage';
import CourseTrackerPage, { type RecentRegistrationRef } from './components/CourseTrackerPage';
import type { RegistrationRecord } from './utils/validation';

interface LocationState {
  pathname: string;
  search: string;
}

const RECENT_STORAGE_KEY = 'srp_recent_registrations_v1';
const APP_BASE = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

function stripBase(pathname: string): string {
  if (APP_BASE && (pathname === APP_BASE || pathname.startsWith(`${APP_BASE}/`))) {
    const stripped = pathname.slice(APP_BASE.length);
    return stripped.startsWith('/') ? stripped : `/${stripped}`;
  }
  return pathname || '/';
}

function withBase(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${APP_BASE}${normalized}` || '/';
}

function readLocation(): LocationState {
  return {
    pathname: stripBase(window.location.pathname || '/'),
    search: window.location.search || '',
  };
}

function loadRecentRegistrations(): RecentRegistrationRef[] {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 4) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [location, setLocation] = useState<LocationState>(() => readLocation());
  const [activeUser, setActiveUser] = useState<RegistrationRecord | null>(null);
  const [recentRegistrations, setRecentRegistrations] = useState<RecentRegistrationRef[]>(() =>
    loadRecentRegistrations()
  );

  useEffect(() => {
    const onPopState = () => {
      setLocation(readLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const targetUrl = withBase(to);
    if (window.location.pathname + window.location.search !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    setLocation(readLocation());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const rememberRegistration = useCallback((record: RegistrationRecord) => {
    setActiveUser(record);
    setRecentRegistrations((prev) => {
      const next: RecentRegistrationRef[] = [
        {
          registrationId: record.registrationId,
          fullName: record.fullName,
          course: record.course,
        },
        ...prev.filter((item) => item.registrationId !== record.registrationId),
      ].slice(0, 4);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const handleRegistrationSuccess = useCallback(
    (record: RegistrationRecord) => {
      rememberRegistration(record);
      navigate(`/confirmation/${encodeURIComponent(record.registrationId)}`);
    },
    [rememberRegistration, navigate]
  );

  const handleSignedIn = useCallback(
    (record: RegistrationRecord) => {
      rememberRegistration(record);
      navigate(`/track/${encodeURIComponent(record.registrationId)}`);
    },
    [rememberRegistration, navigate]
  );

  const handleSignOut = useCallback(() => {
    setActiveUser(null);
  }, []);

  const searchParams = new URLSearchParams(location.search);
  const preselectedCourseId = searchParams.get('course') ?? undefined;
  const confirmationMatch = /^\/confirmation\/([^/]+)\/?$/.exec(location.pathname);
  const trackMatch = /^\/track\/([^/]+)\/?$/.exec(location.pathname);

  let content = <HomePage onNavigate={navigate} />;
  if (location.pathname === '/register') {
    content = (
      <RegistrationPage
        preselectedCourseId={preselectedCourseId}
        activeUser={activeUser}
        onSuccess={handleRegistrationSuccess}
        onSignedIn={handleSignedIn}
        onSignOut={handleSignOut}
        onNavigate={navigate}
      />
    );
  } else if (location.pathname === '/courses') {
    content = <CoursesPage onNavigate={navigate} />;
  } else if (location.pathname === '/php-bundle') {
    content = <PhpBundlePage />;
  } else if (location.pathname === '/track' || trackMatch) {
    content = (
      <CourseTrackerPage
        registrationId={trackMatch ? decodeURIComponent(trackMatch[1]) : undefined}
        activeUser={activeUser}
        recentRegistrations={recentRegistrations}
        onSignedIn={handleSignedIn}
        onNavigate={navigate}
      />
    );
  } else if (confirmationMatch) {
    content = (
      <ConfirmationPage
        registrationId={decodeURIComponent(confirmationMatch[1])}
        initialRecord={activeUser}
        onNavigate={navigate}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar currentPath={location.pathname} onNavigate={navigate} />
      <main className="flex-1">{content}</main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

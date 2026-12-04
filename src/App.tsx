import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { CivicProvider } from './context/CivicContext';
import { ThemeProvider } from './context/ThemeContext';
import { LandingPage } from './pages/LandingPage';

const AIAssistantPage = lazy(() =>
  import('./pages/AIAssistantPage').then((m) => ({ default: m.AIAssistantPage }))
);
const AIVerificationPage = lazy(() =>
  import('./pages/AIVerificationPage').then((m) => ({ default: m.AIVerificationPage }))
);
const ApplicationTrackingPage = lazy(() =>
  import('./pages/ApplicationTrackingPage').then((m) => ({ default: m.ApplicationTrackingPage }))
);
const CitizenDashboardPage = lazy(() =>
  import('./pages/CitizenDashboardPage').then((m) => ({ default: m.CitizenDashboardPage }))
);
const DepartmentManagementPage = lazy(() =>
  import('./pages/DepartmentManagementPage').then((m) => ({ default: m.DepartmentManagementPage }))
);
const IdentityVerificationPage = lazy(() =>
  import('./pages/IdentityVerificationPage').then((m) => ({ default: m.IdentityVerificationPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const OfficerDashboardPage = lazy(() =>
  import('./pages/OfficerDashboardPage').then((m) => ({ default: m.OfficerDashboardPage }))
);
const ServicesMarketplacePage = lazy(() =>
  import('./pages/ServicesMarketplacePage').then((m) => ({ default: m.ServicesMarketplacePage }))
);
const AuthCallbackPage = lazy(() =>
  import('./pages/AuthCallbackPage').then((m) => ({ default: m.AuthCallbackPage }))
);
const HowItWorksPage = lazy(() =>
  import('./pages/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage }))
);
const PublicDepartmentsPage = lazy(() =>
  import('./pages/PublicDepartmentsPage').then((m) => ({ default: m.PublicDepartmentsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const SupportPage = lazy(() =>
  import('./pages/SupportPage').then((m) => ({ default: m.SupportPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);

const SITE_ORIGIN = 'https://govflow-ai-gilt.vercel.app';

const ROUTE_META: Array<{
  match: (pathname: string) => boolean;
  title: string;
  description: string;
  robots?: string;
}> = [
  {
    match: (p) => p === '/',
    title: 'GovFlow Ai — AI-Powered Government Services Platform',
    description:
      'One Identity. Every Service. Faster Government. Unified AI-powered platform for digital government permits, certificates, licences, and citizen services in India.',
  },
  {
    match: (p) => p === '/how-it-works',
    title: 'How It Works & Privacy Oversight | GovFlow Ai',
    description:
      'Understand the 3-step AI pre-validation workflow, reusable Identity Vault, and human officer oversight behind GovFlow Ai.',
  },
  {
    match: (p) => p === '/civic-departments',
    title: 'Connected Government Departments | GovFlow Ai',
    description:
      'View connected ministries, service processing SLAs, automated eligibility checks, and departmental consent policies.',
  },
  {
    match: (p) => p === '/about',
    title: 'About Soumyadipta Dey | GovFlow Ai',
    description:
      'Meet Soumyadipta Dey, developer journey, interests, skills, and verified technologies powering GovFlow Ai.',
  },
  {
    match: (p) => p === '/support',
    title: 'Citizen Support & WAPA Assistant | GovFlow Ai',
    description:
      'Get instant help from WAPA Support Assistant on applications, INR fees, login/OTP, or raise a support ticket.',
  },
  {
    match: (p) => p === '/contact',
    title: 'Contact Us | GovFlow Ai',
    description:
      'Reach out to Soumyadipta Dey directly via Email, GitHub, or LinkedIn.',
  },
  {
    match: (p) => p === '/services',
    title: 'Government Services Directory | GovFlow Ai',
    description:
      'Browse verified Indian government certificates, licences, passports, PAN, and municipal permits with INR fees and official portal links.',
  },
  {
    match: (p) => p === '/assistant',
    title: 'AI Service Assistant | GovFlow Ai',
    description:
      'Guided AI eligibility check, document preparation, and smart intake for digital citizen services.',
  },
  {
    match: (p) => p === '/identity',
    title: 'Digital Identity & Document Vault | GovFlow Ai',
    description:
      'Manage your unified citizen profile, KYC verification status, profile photo, and reusable verified documents.',
  },
  {
    match: (p) => p === '/dashboard',
    title: 'Citizen Dashboard | GovFlow Ai',
    description:
      'View active government applications, INR fee receipts, vault readiness, and application timelines in one dashboard.',
  },
  {
    match: (p) => p.startsWith('/tracking'),
    title: 'Track Application Status | GovFlow Ai',
    description:
      'Real-time status tracking, department review stages, and official reference IDs for submitted citizen applications.',
  },
  {
    match: (p) => p === '/verification',
    title: 'AI Document Verification Engine | GovFlow Ai',
    description:
      'Automated cross-check of uploaded documents, residency rules, and eligibility criteria before submission.',
  },
  {
    match: (p) => p === '/officer',
    title: 'Officer Review Console | GovFlow Ai',
    description:
      'Department officer queue for reviewing verified citizen applications and AI pre-check reports.',
    robots: 'noindex, nofollow',
  },
  {
    match: (p) => p === '/departments',
    title: 'Department SLA & Routing | GovFlow Ai',
    description:
      'Monitor civic department workloads, processing SLA metrics, and digital portal routing.',
    robots: 'noindex, nofollow',
  },
  {
    match: (p) => p === '/notifications',
    title: 'Notifications & Alerts | GovFlow Ai',
    description:
      'Stay updated on verification alerts, status transitions, and document action requests.',
    robots: 'noindex, nofollow',
  },
  {
    match: (p) => p === '/auth/callback',
    title: 'Completing Sign-In | GovFlow Ai',
    description: 'Verifying authentication session for GovFlow Ai.',
    robots: 'noindex, nofollow',
  },
];

function RouteMetadata() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
    const meta = ROUTE_META.find((entry) => entry.match(pathname)) ?? ROUTE_META[0];
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }

    const robotsEl = document.querySelector('meta[name="robots"]');
    if (robotsEl) {
      robotsEl.setAttribute('content', meta.robots ?? 'index, follow');
    }

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', `${SITE_ORIGIN}${pathname === '/' ? '/' : pathname}`);
    }
  }, [pathname, hash]);

  return null;
}

function RouteLoadingFallback() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
      Loading workspace…
    </div>
  );
}

function WorkspaceRoute({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      <Suspense fallback={<RouteLoadingFallback />}>{children}</Suspense>
    </AppShell>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <CivicProvider>
        <BrowserRouter>
          <RouteMetadata />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/how-it-works"
              element={
                <Suspense fallback={<RouteLoadingFallback />}>
                  <HowItWorksPage />
                </Suspense>
              }
            />
            <Route
              path="/civic-departments"
              element={
                <Suspense fallback={<RouteLoadingFallback />}>
                  <PublicDepartmentsPage />
                </Suspense>
              }
            />
            <Route
              path="/about"
              element={
                <Suspense fallback={<RouteLoadingFallback />}>
                  <AboutPage />
                </Suspense>
              }
            />
            <Route
              path="/support"
              element={
                <Suspense fallback={<RouteLoadingFallback />}>
                  <SupportPage />
                </Suspense>
              }
            />
            <Route
              path="/contact"
              element={
                <Suspense fallback={<RouteLoadingFallback />}>
                  <ContactPage />
                </Suspense>
              }
            />
            <Route
              path="/auth/callback"
              element={
                <Suspense fallback={<RouteLoadingFallback />}>
                  <AuthCallbackPage />
                </Suspense>
              }
            />
            <Route
              path="/dashboard"
              element={
                <WorkspaceRoute>
                  <CitizenDashboardPage />
                </WorkspaceRoute>
              }
            />
            <Route
              path="/assistant"
              element={
                <WorkspaceRoute>
                  <AIAssistantPage />
                </WorkspaceRoute>
              }
            />
            <Route
              path="/identity"
              element={
                <WorkspaceRoute>
                  <IdentityVerificationPage />
                </WorkspaceRoute>
              }
            />
            <Route
              path="/services"
              element={
                <WorkspaceRoute>
                  <ServicesMarketplacePage />
                </WorkspaceRoute>
              }
            />
            <Route
              path="/verification"
              element={
                <WorkspaceRoute>
                  <AIVerificationPage />
                </WorkspaceRoute>
              }
            />
            <Route
              path="/officer"
              element={
                <WorkspaceRoute>
                  <OfficerDashboardPage />
                </WorkspaceRoute>
              }
            />
            <Route
              path="/departments"
              element={
                <WorkspaceRoute>
                  <DepartmentManagementPage />
                </WorkspaceRoute>
              }
            />
            <Route
              path="/tracking"
              element={
                <WorkspaceRoute>
                  <ApplicationTrackingPage />
                </WorkspaceRoute>
              }
            />
            <Route
              path="/tracking/:id"
              element={
                <WorkspaceRoute>
                  <ApplicationTrackingPage />
                </WorkspaceRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <WorkspaceRoute>
                  <NotificationsPage />
                </WorkspaceRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CivicProvider>
    </ThemeProvider>
  );
}

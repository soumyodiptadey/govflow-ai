import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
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
          <Routes>
            <Route path="/" element={<LandingPage />} />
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

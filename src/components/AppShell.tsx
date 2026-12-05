import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bot,
  Building2,
  ClipboardCheck,
  FileSearch,
  Home,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { AuthModal } from './AuthModal';
import { ThemeSwitcher } from './ThemeSwitcher';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const CITIZEN_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Citizen Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/services', label: 'Services Catalogue', icon: FileSearch },
  { to: '/identity', label: 'Identity Vault', icon: ShieldCheck },
  { to: '/tracking', label: 'Application Tracking', icon: ClipboardCheck },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

const OFFICER_NAV: NavItem[] = [
  { to: '/officer', label: 'Officer Dashboard', icon: UserCheck },
  { to: '/verification', label: 'AI Verification Engine', icon: Sparkles },
  { to: '/departments', label: 'Departments', icon: Building2 },
];

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Citizen Dashboard',
  '/assistant': 'AI Government Assistant',
  '/services': 'Government Services Marketplace',
  '/identity': 'Unified Identity Verification',
  '/tracking': 'Application Tracking',
  '/notifications': 'Notifications & Communication',
  '/officer': 'Government Officer Dashboard',
  '/verification': 'AI Application Verification Engine',
  '/departments': 'Department Management',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { role, switchRole, citizen, officer, unreadCount, logout, authUser, isAuthenticated } =
    useCivic();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const basePath = '/' + (location.pathname.split('/')[1] || 'dashboard');
  const pageTitle = ROUTE_TITLES[basePath] ?? 'GovFlow Ai Portal';
  const isOfficerRoute = ['/officer', '/verification', '/departments'].includes(basePath);
  const effectiveRole = isOfficerRoute ? 'officer' : role;

  const handleRoleToggle = (nextRole: 'citizen' | 'officer') => {
    switchRole(nextRole);
    if (nextRole === 'officer' && !isOfficerRoute) {
      navigate('/officer');
    } else if (nextRole === 'citizen' && isOfficerRoute) {
      navigate('/dashboard');
    }
  };

  const activeUser =
    effectiveRole === 'officer'
      ? { name: officer.name, subtitle: officer.title, avatar: officer.avatarUrl }
      : {
          name: authUser?.fullName || citizen.fullName,
          subtitle: authUser
            ? `${authUser.provider.toUpperCase()} Verified`
            : 'Demo Preview Mode',
          avatar: citizen.avatarUrl,
        };

  return (
    <div className="min-h-screen ios-ambient-canvas text-[#1D272C] dark:text-[#F3F7F7] flex flex-col lg:flex-row">
      {/* Floating iOS 27 Liquid Glass Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className="hidden lg:flex lg:flex-col lg:w-[258px] lg:shrink-0 lg:sticky lg:top-3 lg:h-[calc(100vh-1.5rem)] lg:my-3 lg:ml-3 rounded-[26px] liquid-glass overflow-hidden"
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-black/6 dark:border-white/10">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#1D272C] dark:text-[#F3F7F7] whitespace-nowrap"
          >
            <span className="w-8 h-8 rounded-full btn-teal flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" aria-hidden="true" />
            </span>
            <span>GovFlow Ai</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div>
            <p className="px-3 mb-2 text-[11px] font-semibold text-[#55646C] dark:text-[#8E9CA2]">
              Citizen Portal
            </p>
            <nav className="space-y-1">
              {CITIZEN_NAV.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-full text-[13px] font-medium whitespace-nowrap ${
                      isActive
                        ? 'liquid-glass-active text-[#0F6D63] dark:text-[#6CE0D2] font-semibold'
                        : 'text-[#55646C] dark:text-[#A3B1B6] hover:bg-black/4 dark:hover:bg-white/8 hover:text-[#1D272C] dark:hover:text-[#F3F7F7]'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </span>
                  {to === '/notifications' && unreadCount > 0 && (
                    <span className="text-xs font-mono font-semibold tabular-nums text-[#0F6D63] dark:text-[#58D6C7]">
                      {unreadCount}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="pt-4 border-t border-black/6 dark:border-white/10">
            <p className="px-3 mb-2 text-[11px] font-semibold text-[#55646C] dark:text-[#8E9CA2]">
              Government Administration
            </p>
            <nav className="space-y-1">
              {OFFICER_NAV.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-[13px] font-medium whitespace-nowrap ${
                      isActive
                        ? 'liquid-glass-active text-[#0F6D63] dark:text-[#6CE0D2] font-semibold'
                        : 'text-[#55646C] dark:text-[#A3B1B6] hover:bg-black/4 dark:hover:bg-white/8 hover:text-[#1D272C] dark:hover:text-[#F3F7F7]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        {/* Profile Footer */}
        <div className="p-3.5 border-t border-black/6 dark:border-white/10 space-y-2">
          <Link
            to="/support"
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#0F6D63] dark:text-[#6CE0D2] btn-soft-teal"
          >
            <LifeBuoy className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>WAPA Support Assistant</span>
          </Link>
          <div className="flex items-center gap-3 p-2 rounded-xl">
            <img
              src={activeUser.avatar}
              alt={activeUser.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover shrink-0 bg-[#E6EBED] dark:bg-[#384447]"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7] truncate">
                {activeUser.name}
              </p>
              <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6] truncate">
                {activeUser.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                void logout().then(() => navigate('/'));
              }}
              aria-label="Sign out and return to landing page"
              title="Sign Out"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5C6B73] hover:bg-[#F5F7F8] dark:text-[#A3B1B6] dark:hover:bg-[#2B3436] shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Floating iOS 27 Top Bar */}
        <header className="sticky top-3 z-30 mx-3 sm:mx-5 lg:mx-6 mt-3 h-14 px-3 sm:px-5 rounded-full liquid-glass flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-9 h-9 shrink-0 rounded-full liquid-glass-track flex items-center justify-center text-[#1D272C] dark:text-[#F3F7F7]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#55646C] dark:text-[#A3B1B6]">
                <Link
                  to="/"
                  className="shrink-0 whitespace-nowrap font-semibold sm:font-normal text-[#1D272C] sm:text-inherit dark:text-[#F3F7F7] sm:dark:text-inherit hover:text-[#1D272C] dark:hover:text-[#F3F7F7]"
                >
                  GovFlow Ai
                </Link>
                <span aria-hidden="true" className="hidden sm:inline">
                  /
                </span>
                <span className="hidden sm:inline font-semibold text-[#1D272C] dark:text-[#F3F7F7] truncate">
                  {pageTitle}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* iOS 27 Pill Role Switcher */}
            <div
              role="group"
              aria-label="Active workspace role"
              className="hidden sm:inline-flex items-center p-1 rounded-full liquid-glass-track"
            >
              <button
                type="button"
                onClick={() => handleRoleToggle('citizen')}
                aria-pressed={effectiveRole === 'citizen'}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                  effectiveRole === 'citizen'
                    ? 'liquid-glass-active text-[#0F6D63] dark:text-[#6CE0D2]'
                    : 'text-[#55646C] dark:text-[#A3B1B6]'
                }`}
              >
                Citizen
              </button>
              <button
                type="button"
                onClick={() => handleRoleToggle('officer')}
                aria-pressed={effectiveRole === 'officer'}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                  effectiveRole === 'officer'
                    ? 'liquid-glass-active text-[#0F6D63] dark:text-[#6CE0D2]'
                    : 'text-[#55646C] dark:text-[#A3B1B6]'
                }`}
              >
                Officer
              </button>
            </div>

            {!isAuthenticated || !authUser ? (
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthOpen(true);
                }}
                className="btn-teal px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap"
              >
                Sign In
              </button>
            ) : null}

            <ThemeSwitcher compact />

            <Link
              to="/notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative w-9 h-9 rounded-full liquid-glass-track flex items-center justify-center text-[#55646C] dark:text-[#A3B1B6] hover:text-[#1D272C] dark:hover:text-[#F3F7F7]"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#20B8A9] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-28 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Collapsible Liquid Glass Sheet Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex p-3">
          <div
            className="fixed inset-0 bg-[#181F22]/35 dark:bg-black/55 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[84vw] liquid-glass rounded-[28px] h-full flex flex-col overflow-hidden">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[#E6EBED] dark:border-[#384447]">
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center gap-2 font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]"
              >
                <span className="w-7 h-7 rounded-lg btn-teal flex items-center justify-center">
                  <Shield className="w-3.5 h-3.5 text-white" />
                </span>
                <span>GovFlow Ai</span>
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#5C6B73] dark:text-[#A3B1B6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-[#E6EBED] dark:border-[#384447] grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  handleRoleToggle('citizen');
                  setDrawerOpen(false);
                }}
                className={`py-2 rounded-xl text-xs font-semibold ${
                  effectiveRole === 'citizen' ? 'btn-teal' : 'btn-soft-teal'
                }`}
              >
                Citizen View
              </button>
              <button
                type="button"
                onClick={() => {
                  handleRoleToggle('officer');
                  setDrawerOpen(false);
                }}
                className={`py-2 rounded-xl text-xs font-semibold ${
                  effectiveRole === 'officer' ? 'btn-teal' : 'btn-soft-teal'
                }`}
              >
                Officer View
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-5">
              <div className="space-y-1">
                <p className="px-3 text-[11px] font-semibold text-[#78858B]">Citizen Portal</p>
                {CITIZEN_NAV.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                        isActive
                          ? 'bg-[#E6F7F5] dark:bg-[#20B8A9]/20 text-[#0F6D63] dark:text-[#6CE0D2]'
                          : 'text-[#5C6B73] dark:text-[#A3B1B6]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </div>
              <div className="space-y-1 pt-3 border-t border-[#E6EBED] dark:border-[#384447]">
                <p className="px-3 text-[11px] font-semibold text-[#78858B]">
                  Government Administration
                </p>
                {OFFICER_NAV.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                        isActive
                          ? 'bg-[#E6F7F5] dark:bg-[#20B8A9]/20 text-[#0F6D63] dark:text-[#6CE0D2]'
                          : 'text-[#5C6B73] dark:text-[#A3B1B6]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* iOS 27 Floating Liquid Glass Mobile Capsule Dock */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 left-3 right-3 z-30 h-[62px] liquid-glass rounded-full grid grid-cols-5 p-1.5"
      >
        {[
          { to: '/dashboard', label: 'Home', icon: Home },
          { to: '/services', label: 'Services', icon: FileSearch },
          { to: '/assistant', label: 'AI Chat', icon: Bot },
          { to: '/tracking', label: 'Track', icon: ClipboardCheck },
          { to: '/officer', label: 'Officer', icon: UserCheck },
        ].map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-medium ${
                isActive
                  ? 'liquid-glass-active text-[#0F6D63] dark:text-[#6CE0D2] font-semibold'
                  : 'text-[#55646C] dark:text-[#A3B1B6]'
              }`
            }
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            <span className="whitespace-nowrap">{label}</span>
          </NavLink>
        ))}
      </nav>

      <AuthModal
        mode={authMode}
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSwitchMode={(next) => setAuthMode(next)}
      />
    </div>
  );
}

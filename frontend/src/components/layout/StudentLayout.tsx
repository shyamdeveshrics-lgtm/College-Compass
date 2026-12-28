import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import logoUrl from '../../assets/college-compass-logo.png';
import { useAuth } from '../../context/AuthContext';
import {
  BookIcon,
  BuildingIcon,
  CalendarIcon,
  CloseIcon,
  DashboardIcon,
  LogoutIcon,
  MailIcon,
  MenuIcon,
  PersonIcon,
} from '../ui/Icons';

const navItems = [
  { to: '/student', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/student/colleges', label: 'Explore Colleges', icon: BuildingIcon },
  { to: '/student/courses', label: 'Explore Courses', icon: BookIcon },
  { to: '/student/inquiries', label: 'My Inquiries', icon: MailIcon },
  { to: '/student/counseling', label: 'Counseling', icon: CalendarIcon },
  { to: '/student/profile', label: 'My Profile', icon: PersonIcon },
];

export function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const initials = (user?.fullName || user?.username || 'S')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout(true);
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-light-surface-container-low border-r border-light-outline-variant">
      {/* Brand Header */}
      <div className="p-5 border-b border-light-outline-variant flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-white p-1 border border-light-outline-variant shrink-0 flex items-center justify-center">
            <img
              src={logoUrl}
              alt="College Compass"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-md text-light-primary leading-tight truncate">
              College Compass
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Student Portal
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ${
                isActive
                  ? 'bg-light-primary text-light-on-primary shadow-sm'
                  : 'text-light-on-surface hover:bg-light-surface-container-high'
              }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer User Card */}
      <div className="p-3 border-t border-light-outline-variant flex flex-col gap-2">
        <div className="p-3 rounded-md bg-white border border-light-outline-variant flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-light-primary text-white font-label text-label-md flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-label text-label-md text-light-on-surface truncate">
              {user?.fullName || user?.username}
            </p>
            <p className="font-mono text-[11px] text-light-on-surface-variant truncate">
              {user?.username}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded font-label text-label-md text-light-primary hover:bg-light-surface-variant/50 cursor-pointer transition-colors duration-state-change"
        >
          <LogoutIcon className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-light-inverse-surface/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-[260px] max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-light-surface-container-low border-b border-light-outline-variant px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 rounded text-light-on-surface hover:bg-light-surface-container"
          >
            <MenuIcon className="w-5 h-5" />
          </button>
          <span className="font-headline text-title-md text-light-primary">
            College Compass
          </span>
          <span className="w-9" />
        </header>

        <main className="flex-1 p-5 sm:p-7 lg:p-8 max-w-[1360px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

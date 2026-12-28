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
  SettingsIcon,
  UsersIcon,
} from '../ui/Icons';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/admin/students', label: 'Students', icon: UsersIcon },
  { to: '/admin/colleges', label: 'Colleges', icon: BuildingIcon },
  { to: '/admin/courses', label: 'Courses', icon: BookIcon },
  { to: '/admin/inquiries', label: 'Inquiries', icon: MailIcon },
  { to: '/admin/counseling', label: 'Counseling', icon: CalendarIcon },
  { to: '/admin/settings', label: 'Settings', icon: SettingsIcon },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const initials = (user?.fullName || user?.username || 'A')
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
    <div className="flex flex-col h-full bg-admin-sidebar border-r border-admin-border text-admin-text">
      {/* Brand Header */}
      <div className="p-5 border-b border-admin-border flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-admin-card p-1 border border-admin-gold/60 shrink-0 flex items-center justify-center">
            <img
              src={logoUrl}
              alt="College Compass"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-md text-admin-primary leading-tight truncate">
              College Compass
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-admin-success">
              <span className="w-1.5 h-1.5 rounded-full bg-admin-success" />
              Admin Portal
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded text-admin-muted hover:bg-admin-bg hover:text-admin-primary"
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
                  ? 'bg-admin-gold text-admin-text shadow-sm'
                  : 'text-admin-text hover:bg-admin-primary/10 hover:text-admin-primary'
              }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer User Card */}
      <div className="p-3 border-t border-admin-border flex flex-col gap-2">
        <div className="p-3 rounded-md bg-admin-card border border-admin-border flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-admin-primary text-white font-label text-label-md flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-label text-label-md text-admin-text truncate">
              {user?.fullName || user?.username}
            </p>
            <p className="font-mono text-[11px] text-admin-muted truncate">
              {user?.username}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded font-label text-label-md text-admin-primary hover:bg-admin-primary/10 hover:text-admin-primary-hover cursor-pointer transition-colors duration-state-change"
        >
          <LogoutIcon className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-admin-bg text-admin-text flex">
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
            className="fixed inset-0 bg-admin-text/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-[260px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-admin-sidebar border-b border-admin-border px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 rounded text-admin-primary hover:bg-admin-primary/10"
          >
            <MenuIcon className="w-5 h-5" />
          </button>
          <span className="font-headline text-title-md text-admin-primary">
            College Compass Admin
          </span>
          <span className="w-9" />
        </header>

        <main className="flex-1 p-5 sm:p-7 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

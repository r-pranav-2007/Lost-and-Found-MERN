import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import useClickOutside from '../../hooks/useClickOutside';
import useUnreadCount, { emitUnreadChanged } from '../../hooks/useUnreadCount';
import { Badge, Button } from '../ui';
import Avatar from '../Avatar';
import Logo from '../Logo';
import NotificationMenu from './NotificationMenu';
import { cn } from '../../utils/helpers';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/browse', label: 'Browse Items' },
  { to: '/report', label: 'Report Item', auth: true },
  { to: '/dashboard', label: 'Dashboard', auth: true },
  { to: '/admin', label: 'Admin', admin: true },
];

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const unread = useUnreadCount();
  const menuRef = useRef(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useClickOutside(menuRef, closeMenu, menuOpen);

  const links = NAV_LINKS.filter((l) => (!l.auth || isAuthenticated) && (!l.admin || isAdmin));

  // Close menus on every route change
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out');
    navigate('/');
  };

  const desktopLinkClass = ({ isActive }) =>
    cn(
      'relative rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200',
      isActive ? 'bg-primary-100/80 text-primary-700' : 'text-slate-600 hover:bg-primary-50 hover:text-primary-700'
    );

  const mobileLinkClass = ({ isActive }) =>
    cn(
      'flex items-center rounded-xl px-4 py-3 text-sm font-semibold transition-all',
      isActive ? 'bg-brand-gradient text-white shadow-glow' : 'text-slate-700 hover:bg-primary-50'
    );

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-all duration-300',
        scrolled
          ? 'border-primary-100/80 bg-white/75 shadow-[0_8px_30px_-12px_rgba(124,58,237,0.18)] backdrop-blur-xl'
          : 'border-transparent bg-white/40 backdrop-blur-md'
      )}
    >
      <nav className="mx-auto flex h-[72px] max-w-container items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={desktopLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <NotificationMenu unread={unread} onUnreadChange={emitUnreadChanged} />

              <div className="relative hidden sm:block" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className={cn(
                    'flex items-center gap-2 rounded-xl py-1.5 pl-1.5 pr-2.5 transition-all hover:bg-primary-50',
                    menuOpen && 'bg-primary-50'
                  )}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                >
                  <Avatar user={user} size="sm" />
                  <span className="max-w-[120px] truncate text-sm font-bold text-primary-950">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown
                    size={16}
                    className={cn('text-primary-500 transition-transform duration-200', menuOpen && 'rotate-180')}
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-surface-border bg-white shadow-card-hover animate-scale-in"
                  >
                    <div className="flex items-center gap-3 border-b border-primary-50 bg-brand-gradient-soft px-4 py-4">
                      <Avatar user={user} size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-primary-950">{user.name}</p>
                        <p className="truncate text-xs font-medium text-slate-500">{user.email}</p>
                        <Badge variant={user.role} className="mt-1.5" />
                      </div>
                    </div>
                    <div className="p-2">
                      <MenuLink to="/dashboard/profile" icon={User} label="My Profile" />
                      <MenuLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
                      {isAdmin && <MenuLink to="/admin" icon={ShieldCheck} label="Admin Panel" />}
                      <div className="my-1 h-px bg-primary-50" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        <LogOut size={18} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button as={Link} to="/login" variant="secondary" size="sm">
                Login
              </Button>
              <Button as={Link} to="/register" size="sm">
                Get Started
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-primary-700 transition-colors hover:bg-primary-50 lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-primary-100 bg-white/95 backdrop-blur-xl animate-slide-up lg:hidden">
          <div className="mx-auto max-w-container space-y-1 px-4 py-4 sm:px-6">
            {isAuthenticated && (
              <div className="mb-3 flex items-center gap-3 rounded-2xl bg-brand-gradient-soft p-3 sm:hidden">
                <Avatar user={user} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-primary-950">{user.name}</p>
                  <p className="truncate text-xs font-medium text-slate-500">{user.email}</p>
                </div>
              </div>
            )}

            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={mobileLinkClass}>
                {link.label}
              </NavLink>
            ))}

            <div className="mt-3 border-t border-primary-100 pt-4">
              {isAuthenticated ? (
                <div className="grid grid-cols-2 gap-3">
                  <Button as={Link} to="/dashboard/profile" variant="secondary" icon={User}>
                    Profile
                  </Button>
                  <Button variant="danger" icon={LogOut} onClick={handleLogout}>
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Button as={Link} to="/login" variant="secondary">
                    Login
                  </Button>
                  <Button as={Link} to="/register">
                    Get Started
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function MenuLink({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      role="menuitem"
      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-primary-50 hover:text-primary-700"
    >
      <Icon size={18} className="text-primary-500" /> {label}
    </Link>
  );
}

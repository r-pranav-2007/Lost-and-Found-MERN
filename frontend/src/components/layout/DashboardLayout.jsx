import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Bell,
  ChevronRight,
  ClipboardList,
  FilePlus2,
  FileText,
  Hand,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import useUnreadCount, { emitUnreadChanged } from '../../hooks/useUnreadCount';
import { Badge, Loader } from '../ui';
import Avatar from '../Avatar';
import Logo from '../Logo';
import NotificationMenu from './NotificationMenu';
import { cn } from '../../utils/helpers';

const USER_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/reports', label: 'My Reports', icon: FileText },
  { to: '/dashboard/claims', label: 'My Claims', icon: Hand },
  { to: '/dashboard/claims-received', label: 'Claims Received', icon: Inbox },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell, badge: 'unread' },
  { to: '/dashboard/profile', label: 'Profile', icon: User },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Admin Overview', icon: ShieldCheck, end: true },
  { to: '/admin/reports', label: 'Manage Reports', icon: ClipboardList },
  { to: '/admin/claims', label: 'Manage Claims', icon: Hand },
  { to: '/admin/users', label: 'Manage Users', icon: Users },
];

// Title + breadcrumb for each route (first match wins)
const PAGE_META = [
  { match: /^\/dashboard\/?$/, title: 'Dashboard', crumbs: ['Dashboard', 'Overview'] },
  { match: /^\/dashboard\/reports/, title: 'My Reports', crumbs: ['Dashboard', 'My Reports'] },
  { match: /^\/dashboard\/claims-received/, title: 'Claims Received', crumbs: ['Dashboard', 'Claims Received'] },
  { match: /^\/dashboard\/claims/, title: 'My Claims', crumbs: ['Dashboard', 'My Claims'] },
  { match: /^\/dashboard\/notifications/, title: 'Notifications', crumbs: ['Dashboard', 'Notifications'] },
  { match: /^\/dashboard\/profile/, title: 'Profile', crumbs: ['Dashboard', 'Profile'] },
  { match: /^\/report\/edit/, title: 'Edit Report', crumbs: ['Dashboard', 'My Reports', 'Edit'] },
  { match: /^\/report/, title: 'Report Item', crumbs: ['Dashboard', 'Report Item'] },
  { match: /^\/admin\/?$/, title: 'Admin Overview', crumbs: ['Admin', 'Overview'] },
  { match: /^\/admin\/reports/, title: 'Manage Reports', crumbs: ['Admin', 'Reports'] },
  { match: /^\/admin\/claims/, title: 'Manage Claims', crumbs: ['Admin', 'Claims'] },
  { match: /^\/admin\/users/, title: 'Manage Users', crumbs: ['Admin', 'Users'] },
];

const getPageMeta = (pathname) =>
  PAGE_META.find((meta) => meta.match.test(pathname)) || { title: 'Dashboard', crumbs: ['Dashboard'] };

export default function DashboardLayout() {
  const { user, isAdmin, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const unread = useUnreadCount();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const meta = getPageMeta(pathname);
  const isAdminArea = pathname.startsWith('/admin');
  useDocumentTitle(meta.title);

  // Close the mobile drawer and scroll to top on navigation
  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0 });
  }, [pathname]);

  // Lock page scroll while the drawer is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out');
    navigate('/');
  };

  const sidebar = (
    <SidebarContent
      user={user}
      isAdmin={isAdmin}
      isAdminArea={isAdminArea}
      unread={unread}
      onLogout={handleLogout}
      onClose={() => setDrawerOpen(false)}
    />
  );

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="sidebar fixed inset-y-0 left-0 z-30 hidden w-72 lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-primary-950/60 backdrop-blur-sm animate-fade-in" onClick={() => setDrawerOpen(false)} />
          <aside className="sidebar absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl animate-slide-in">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-primary-100/80 bg-white/75 backdrop-blur-xl">
          <div className="flex h-[72px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-primary-700 transition-colors hover:bg-primary-50 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={22} />
              </button>
              <div className="min-w-0">
                <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-xs font-semibold text-slate-400 sm:flex">
                  {meta.crumbs.map((crumb, i) => (
                    <span key={crumb} className="flex items-center gap-1">
                      {i > 0 && <ChevronRight size={12} />}
                      <span className={cn(i === meta.crumbs.length - 1 && 'text-primary-600')}>{crumb}</span>
                    </span>
                  ))}
                </nav>
                <h1 className="truncate text-lg font-extrabold text-primary-950 sm:text-xl">{meta.title}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/browse"
                className="hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-primary-50 hover:text-primary-700 md:inline-flex"
              >
                <Search size={16} /> Browse
              </Link>
              <NotificationMenu unread={unread} onUnreadChange={emitUnreadChanged} />
              <Link
                to="/dashboard/profile"
                className="flex items-center gap-2 rounded-xl py-1.5 pl-1.5 pr-1.5 transition-colors hover:bg-primary-50 sm:pr-3"
              >
                <Avatar user={user} size="sm" />
                <span className="hidden max-w-[120px] truncate text-sm font-bold text-primary-950 sm:block">
                  {user?.name?.split(' ')[0]}
                </span>
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-container px-4 py-8 sm:px-6 lg:px-8">
          <div key={pathname} className="animate-fade-in">
            <Suspense fallback={<Loader label="Loading..." className="min-h-[50vh]" />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ user, isAdmin, isAdminArea, unread, onLogout, onClose }) {
  const items = isAdminArea ? ADMIN_NAV : USER_NAV;

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <div className="pointer-events-none absolute -left-20 top-20 h-64 w-64 rounded-full bg-primary-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-32 h-64 w-64 rounded-full bg-accent-500/15 blur-3xl" />

      <div className="relative flex h-[72px] shrink-0 items-center justify-between px-6">
        <Logo light />
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-primary-200 hover:bg-white/10 lg:hidden"
          aria-label="Close navigation"
        >
          <X size={20} />
        </button>
      </div>

      <div className="relative flex-1 overflow-y-auto px-4 pb-4">
        {!isAdminArea && (
          <Link
            to="/report"
            className="mb-6 mt-2 flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-3 text-sm font-bold text-white shadow-glow transition-all hover:-translate-y-0.5 hover:shadow-glow-lg"
          >
            <FilePlus2 size={18} /> Report Item
          </Link>
        )}

        <p className="mb-2 mt-2 px-4 text-[11px] font-bold uppercase tracking-widest text-primary-300/60">
          {isAdminArea ? 'Administration' : 'My Space'}
        </p>
        <nav className="space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => cn('sidebar-link', isActive && 'sidebar-link-active')}
            >
              <item.icon size={19} />
              <span className="flex-1">{item.label}</span>
              {item.badge === 'unread' && unread > 0 && (
                <span className="rounded-full bg-accent-500 px-2 py-0.5 text-[11px] font-extrabold text-white shadow-[0_0_12px_rgba(217,70,239,0.7)]">
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <p className="mb-2 mt-8 px-4 text-[11px] font-bold uppercase tracking-widest text-primary-300/60">Explore</p>
        <nav className="space-y-1">
          <NavLink to="/browse" className="sidebar-link">
            <Search size={19} /> Browse Items
          </NavLink>
          {isAdminArea ? (
            <NavLink to="/dashboard" className="sidebar-link">
              <ArrowLeftRight size={19} /> User Dashboard
            </NavLink>
          ) : (
            isAdmin && (
              <NavLink to="/admin" className="sidebar-link">
                <ShieldCheck size={19} /> Admin Panel
              </NavLink>
            )
          )}
        </nav>
      </div>

      <div className="relative shrink-0 border-t border-white/10 p-4">
        <div className="glass-dark flex items-center gap-3 rounded-2xl p-3">
          <Avatar user={user} size="md" className="ring-white/20" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white">{user?.name}</p>
            <Badge variant={user?.role} className="mt-1" />
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-primary-200 transition-colors hover:bg-rose-500/20 hover:text-rose-300"
            aria-label="Logout"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

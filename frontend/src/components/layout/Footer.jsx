import { Link } from 'react-router-dom';
import { Heart, Mail, MapPin, Phone } from 'lucide-react';
import Logo from '../Logo';

const COLUMNS = [
  {
    title: 'Platform',
    links: [
      { to: '/browse', label: 'Browse Items' },
      { to: '/browse?type=lost', label: 'Lost Items' },
      { to: '/browse?type=found', label: 'Found Items' },
      { to: '/report', label: 'Report an Item' },
    ],
  },
  {
    title: 'Account',
    links: [
      { to: '/login', label: 'Login' },
      { to: '/register', label: 'Create Account' },
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/dashboard/profile', label: 'Profile' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative mt-auto border-t border-primary-100 bg-white">
      <div className="absolute inset-x-0 top-0 h-px bg-brand-gradient opacity-60" />
      <div className="mx-auto max-w-container px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm font-medium leading-relaxed text-slate-500">
              The smart lost &amp; found hub for your campus. Report, match and recover lost belongings in minutes.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h4 className="text-sm font-bold uppercase tracking-wider text-primary-950">{column.title}</h4>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm font-medium text-slate-500 transition-colors hover:text-primary-600"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-primary-950">Lost &amp; Found Desk</h4>
            <ul className="mt-4 space-y-3 text-sm font-medium text-slate-500">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-primary-500" /> Student Affairs Office, Block A
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-primary-500" /> support@findit.com
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-primary-500" /> +91 98765 00000
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-primary-100 pt-8 text-sm font-medium text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FindIt – Campus Lost &amp; Found Hub</p>
          <p className="flex items-center gap-1.5">
            Made with <Heart size={14} className="fill-accent-500 text-accent-500" /> for our campus community
          </p>
        </div>
      </div>
    </footer>
  );
}

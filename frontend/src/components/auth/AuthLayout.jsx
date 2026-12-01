import { Link } from 'react-router-dom';
import { ArrowLeft, BellRing, ShieldCheck, Sparkles } from 'lucide-react';
import Logo from '../Logo';

const BENEFITS = [
  {
    icon: Sparkles,
    title: 'Smart matching',
    text: 'Get matched with similar lost or found reports automatically.',
  },
  {
    icon: BellRing,
    title: 'Instant alerts',
    text: 'Be notified the moment someone finds or claims your item.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified claims',
    text: 'Items are returned only after proof of ownership is reviewed.',
  },
];

// Split screen: gradient brand panel on the left, form card on the right
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <aside className="relative hidden w-[46%] overflow-hidden bg-brand-gradient lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-white/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 h-[28rem] w-[28rem] rounded-full bg-primary-950/40 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:24px_24px]" />

        {/* Decorative shapes */}
        <div className="pointer-events-none absolute right-16 top-28 h-24 w-24 rotate-12 rounded-3xl border-2 border-white/25 animate-float" />
        <div className="pointer-events-none absolute right-40 top-56 h-12 w-12 rounded-full bg-white/20 animate-float [animation-delay:1.2s]" />
        <div className="pointer-events-none absolute bottom-40 right-24 h-16 w-16 -rotate-12 rounded-2xl bg-white/10 backdrop-blur animate-float [animation-delay:2.4s]" />

        <div className="relative">
          <Logo light />
        </div>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight text-white xl:text-5xl text-balance">
            Reuniting campus with what it lost.
          </h2>
          <p className="mt-4 text-base font-medium text-white/80">
            Join FindIt to report items, receive smart match alerts and recover belongings safely.
          </p>

          <ul className="mt-10 space-y-5">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="font-bold text-white">{title}</p>
                  <p className="mt-0.5 text-sm font-medium text-white/75">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm font-medium text-white/60">
          © {new Date().getFullYear()} FindIt – Campus Lost &amp; Found Hub
        </p>
      </aside>

      {/* Form side */}
      <main className="relative flex flex-1 flex-col overflow-hidden">
        <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-primary-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-accent-500/10 blur-3xl" />

        <div className="relative flex items-center justify-between px-4 py-6 sm:px-8">
          <div className="lg:invisible">
            <Logo />
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-500 transition-colors hover:bg-primary-50 hover:text-primary-700"
          >
            <ArrowLeft size={16} /> Back to home
          </Link>
        </div>

        <div className="relative flex flex-1 items-center justify-center px-4 pb-12 sm:px-8">
          <div className="w-full max-w-lg animate-slide-up">
            <div className="card sm:p-8">
              <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
              {subtitle && <p className="mt-2 text-sm font-medium text-slate-500">{subtitle}</p>}
              <div className="mt-8">{children}</div>
            </div>
            {footer && <div className="mt-6 text-center text-sm font-medium text-slate-500">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  );
}

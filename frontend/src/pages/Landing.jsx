import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  Camera,
  CheckCircle2,
  FilePlus2,
  Handshake,
  MapPin,
  PackageCheck,
  PackageSearch,
  ScanSearch,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  Backpack,
  Zap,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useCountUp from '../hooks/useCountUp';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { Badge, Button, EmptyState, StatCard } from '../components/ui';
import ItemCard, { ItemCardSkeleton } from '../components/ItemCard';
import SectionHeader from '../components/SectionHeader';
import { cn } from '../utils/helpers';

const STEPS = [
  {
    icon: FilePlus2,
    title: 'Report',
    text: 'Post a lost or found item in under a minute with a photo, location and date.',
  },
  {
    icon: Sparkles,
    title: 'Smart Match',
    text: 'Our engine scores every opposite report by category, colour, place and time.',
  },
  {
    icon: Handshake,
    title: 'Claim',
    text: 'Owners submit proof of ownership; finders review and approve the right claim.',
  },
  {
    icon: PackageCheck,
    title: 'Recover',
    text: 'Meet up, hand over the item and it is marked as recovered. Happy ending!',
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Smart Matching',
    text: 'A scoring algorithm compares category, colour, location and dates to surface likely matches automatically.',
  },
  {
    icon: BellRing,
    title: 'Instant Notifications',
    text: 'Get alerted the moment a possible match is reported or someone claims your item.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Claims',
    text: 'Claimants must describe identifying details, so items only go back to their real owners.',
  },
  {
    icon: Camera,
    title: 'Photo Uploads',
    text: 'Attach a picture to every report so items are easy to recognise at a glance.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Search & Filters',
    text: 'Find items fast with keyword search plus filters for type, category, status and date.',
  },
  {
    icon: Users,
    title: 'Admin Moderation',
    text: 'Campus admins monitor reports, users and claims with a live analytics dashboard.',
  },
];

export default function Landing() {
  useDocumentTitle(null);
  const { isAuthenticated } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  useEffect(() => {
    api
      .get('/stats/public')
      .then(({ data }) => setStats(data.stats))
      .catch(() => setStats({ totalReports: 0, recovered: 0, users: 0 }));

    api
      .get('/reports', { params: { limit: 6, sort: 'newest' } })
      .then(({ data }) => setRecent(data.reports))
      .catch(() => setRecent([]))
      .finally(() => setLoadingRecent(false));
  }, []);

  const recoveryRate = stats?.totalReports ? Math.round((stats.recovered / stats.totalReports) * 100) : 0;

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-primary-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 top-10 h-[28rem] w-[28rem] rounded-full bg-accent-500/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-primary-300/30 blur-3xl" />
        <div className="bg-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />

        <div className="relative mx-auto grid max-w-container items-center gap-14 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:pb-28 lg:pt-20">
          <div className="animate-slide-up text-center lg:text-left">
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-primary-700">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-gradient text-white">
                <Zap size={11} />
              </span>
              Smart campus lost &amp; found
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] text-primary-950 sm:text-5xl lg:text-6xl text-balance">
              Lost something on campus?{' '}
              <span className="gradient-text">Let&apos;s bring it back.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base font-medium leading-relaxed text-slate-500 sm:text-lg lg:mx-0">
              FindIt connects people who lost items with people who found them. Report in seconds, get smart match
              alerts and recover your belongings with a secure claim process.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Button as={Link} to="/report?type=lost" size="lg" icon={PackageSearch}>
                Report Lost Item
              </Button>
              <Button as={Link} to="/report?type=found" size="lg" variant="secondary" icon={PackageCheck}>
                I Found Something
              </Button>
            </div>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <div className="flex -space-x-3">
                {['AS', 'PN', 'RV', 'SR'].map((initials, i) => (
                  <span
                    key={initials}
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white ring-4 ring-surface',
                      ['bg-primary-600', 'bg-accent-500', 'bg-primary-400', 'bg-accent-600'][i]
                    )}
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <p className="text-sm font-semibold text-slate-500">
                Trusted by <span className="font-extrabold text-primary-700">{stats?.users ?? '…'}+</span> students
                across campus
              </p>
            </div>
          </div>

          <HeroVisual />
        </div>
      </section>

      {/* ================= LIVE STATS ================= */}
      <section className="relative mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatedStat icon={PackageSearch} label="Items Reported" target={stats?.totalReports} trend="Across all campus zones" />
          <AnimatedStat icon={PackageCheck} label="Items Recovered" target={stats?.recovered} trend="Returned to owners" color="emerald" />
          <AnimatedStat icon={Users} label="Active Users" target={stats?.users} trend="Students on FindIt" color="sky" />
          <AnimatedStat icon={TrendingUp} label="Recovery Rate" target={stats ? recoveryRate : undefined} suffix="%" trend="And growing" color="amber" />
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="mx-auto max-w-container px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="How it works"
          title={
            <>
              From lost to found in <span className="gradient-text">four simple steps</span>
            </>
          }
          subtitle="A clear, guided flow that takes the stress out of losing something on campus."
        />

        <div className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-10 hidden h-0.5 bg-gradient-to-r from-primary-300 via-accent-400 to-primary-300 lg:block" />
          {STEPS.map((step, index) => (
            <div key={step.title} className="group relative flex flex-col items-center text-center">
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl bg-brand-gradient opacity-40 blur-lg transition-opacity group-hover:opacity-70" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-3">
                  <step.icon size={32} strokeWidth={2} />
                </div>
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-extrabold text-primary-700 shadow-soft ring-2 ring-primary-100">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 max-w-[16rem] text-sm font-medium leading-relaxed text-slate-500">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section className="relative overflow-hidden border-y border-primary-100 bg-white/60 py-24">
        <div className="pointer-events-none absolute -right-40 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Features"
            title={
              <>
                Everything you need to <span className="gradient-text">recover faster</span>
              </>
            }
            subtitle="Built for students and staff, with the tools that make lost & found actually work."
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="card card-hover group">
                <div className="icon-box transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  <feature.icon size={22} />
                </div>
                <h3 className="mt-5 text-lg font-bold">{feature.title}</h3>
                <p className="mt-2 text-sm font-medium leading-relaxed text-slate-500">{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= RECENT ITEMS ================= */}
      <section className="mx-auto max-w-container px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeader
          align="left"
          eyebrow="Recently reported"
          title="Latest items on campus"
          subtitle="Fresh reports from the community. Recognise something? Open it and claim it."
          action={
            <Button as={Link} to="/browse" variant="secondary" iconRight={ArrowRight}>
              View all items
            </Button>
          }
        />
        {loadingRecent ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <ItemCardSkeleton key={i} />
            ))}
          </div>
        ) : recent.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((report) => (
              <ItemCard key={report._id} report={report} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Search}
            title="No items reported yet"
            description="Be the first to report a lost or found item on campus."
            action={
              <Button as={Link} to="/report" icon={FilePlus2}>
                Report an item
              </Button>
            }
          />
        )}
      </section>

      {/* ================= CTA BANNER ================= */}
      <section className="mx-auto max-w-container px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-4xl bg-brand-gradient px-6 py-14 text-center shadow-glow-lg sm:px-12 lg:py-20">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-primary-950/30 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:22px_22px]" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl text-balance">
              Every lost item deserves a way home.
            </h2>
            <p className="mt-4 text-base font-medium text-white/85 sm:text-lg">
              Join your campus community on FindIt and help reunite people with what matters to them.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to={isAuthenticated ? '/report' : '/register'}
                className="btn btn-lg bg-white text-primary-700 shadow-lg hover:-translate-y-0.5 hover:shadow-2xl"
              >
                {isAuthenticated ? 'Report an Item' : 'Create Free Account'} <ArrowRight size={20} />
              </Link>
              <Link
                to="/browse"
                className="btn btn-lg border border-white/40 bg-white/10 text-white backdrop-blur hover:-translate-y-0.5 hover:bg-white/20"
              >
                Browse Items
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function AnimatedStat({ target, suffix = '', ...props }) {
  const value = useCountUp(target);
  return <StatCard {...props} value={target === undefined ? '—' : `${value}${suffix}`} />;
}

/* Decorative stack of mock product cards shown in the hero */
function HeroVisual() {
  return (
    <div className="relative mx-auto hidden h-[480px] w-full max-w-lg md:block">
      <div className="absolute inset-10 rounded-full bg-brand-gradient opacity-25 blur-3xl" />

      {/* Lost card */}
      <MockCard
        className="left-0 top-6 w-64 animate-float"
        tilt="-rotate-6"
        type="lost"
        status="open"
        icon={Wallet}
        gradient="from-purple-600 to-fuchsia-500"
        name="Black Leather Wallet"
        location="Central Library"
        time="Lost 2 hours ago"
      />

      {/* Found card */}
      <MockCard
        className="right-0 top-28 w-64 animate-float [animation-delay:1.5s]"
        tilt="rotate-3"
        type="found"
        status="open"
        icon={Wallet}
        gradient="from-violet-500 to-indigo-500"
        name="Black Wallet"
        location="Central Library, Reading Hall"
        time="Found 40 minutes ago"
      />

      {/* Match chip */}
      <div className="absolute left-1/2 top-[13.5rem] z-20 -translate-x-1/2">
        <div className="flex animate-float items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-card-hover ring-1 ring-primary-100 [animation-delay:0.8s]">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glow">
            <ScanSearch size={20} />
          </span>
          <div>
            <p className="text-lg font-extrabold leading-none gradient-text">92% match</p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500">Same category · Same colour</p>
          </div>
        </div>
      </div>

      {/* Recovered toast */}
      <div className="absolute bottom-4 left-6 z-10 w-72 animate-float [animation-delay:2.2s]">
        <div className="glass flex rotate-[-2deg] items-center gap-3 rounded-2xl px-4 py-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
            <CheckCircle2 size={20} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-primary-950">Blue Backpack recovered!</p>
            <p className="truncate text-xs font-medium text-slate-500">Returned to Karthik at Sports Complex</p>
          </div>
        </div>
      </div>

      {/* Small floating category chip */}
      <div className="absolute right-8 top-0 animate-float [animation-delay:3s]">
        <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 shadow-card ring-1 ring-primary-100">
          <Backpack size={16} className="text-primary-600" />
          <span className="text-xs font-bold text-primary-700">8 categories</span>
        </div>
      </div>
    </div>
  );
}

function MockCard({ className, tilt, type, status, icon: Icon, gradient, name, location, time }) {
  return (
    <div className={cn('absolute z-10', className)}>
      <div className={cn('overflow-hidden rounded-2xl border border-white bg-white shadow-card-hover', tilt)}>
        <div className={cn('relative flex h-32 items-center justify-center bg-gradient-to-br', gradient)}>
          <div className="absolute -left-6 -top-6 h-20 w-20 rounded-full bg-white/25 blur-xl" />
          <Icon size={44} strokeWidth={1.5} className="text-white drop-shadow-lg" />
          <div className="absolute inset-x-0 top-0 flex justify-between p-2.5">
            <Badge variant={type} />
            <Badge variant={status} />
          </div>
        </div>
        <div className="p-4">
          <p className="truncate text-sm font-bold text-primary-950">{name}</p>
          <p className="mt-1.5 flex items-center gap-1.5 truncate text-xs font-medium text-slate-500">
            <MapPin size={12} className="shrink-0 text-primary-400" /> {location}
          </p>
          <p className="mt-1 text-xs font-semibold text-primary-500">{time}</p>
        </div>
      </div>
    </div>
  );
}

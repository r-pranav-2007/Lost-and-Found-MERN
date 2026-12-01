import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Home, Search } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { Button } from '../components/ui';

export default function NotFound() {
  useDocumentTitle('Page not found');
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-primary-400/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-accent-500/20 blur-3xl" />

      <div className="relative mx-auto flex min-h-[75vh] max-w-container flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="relative mb-8">
          <div className="absolute inset-0 rounded-[2rem] bg-brand-gradient opacity-40 blur-2xl" />
          <div className="relative flex h-24 w-24 animate-float items-center justify-center rounded-[2rem] bg-brand-gradient text-white shadow-glow-lg">
            <Compass size={44} strokeWidth={1.75} />
          </div>
        </div>

        <p className="gradient-text text-8xl font-extrabold leading-none tracking-tighter sm:text-9xl">404</p>
        <h1 className="mt-6 text-2xl font-extrabold sm:text-3xl">This page got lost too</h1>
        <p className="mx-auto mt-3 max-w-md text-base font-medium text-slate-500">
          We searched every corner of campus but couldn&apos;t find what you&apos;re looking for. Maybe it was moved, or the
          link is broken.
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button as={Link} to="/" icon={Home} size="lg">
            Back to home
          </Button>
          <Button as={Link} to="/browse" variant="secondary" icon={Search} size="lg">
            Browse items
          </Button>
          <Button variant="ghost" icon={ArrowLeft} size="lg" onClick={() => navigate(-1)}>
            Go back
          </Button>
        </div>
      </div>
    </section>
  );
}

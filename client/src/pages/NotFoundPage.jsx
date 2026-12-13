import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Logo from '../components/Logo';
import Button from '../components/ui/Button';
import { RouteArt } from '../components/art/Art';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="px-6 py-5 sm:px-10">
        <Link to="/" aria-label="CareerPilot home">
          <Logo />
        </Link>
      </header>
      <main className="flex flex-1 items-center px-6 pb-24 sm:px-10">
        <div className="mx-auto grid w-full max-w-[1080px] items-center gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
          <p className="display-num text-[110px] leading-none text-slate-300 sm:text-[150px]">404</p>
          <h1 className="display mt-4 text-[34px] leading-tight sm:text-[44px]">This page took a wrong turn.</h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-500">The page you’re looking for doesn’t exist, or you don’t have access to it.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            <Button as={Link} to="/" variant="dark" icon={ArrowLeft}>
              Back to home
            </Button>
            <Button as={Link} to="/dashboard" variant="secondary">
              Open workspace
            </Button>
          </div>
          </div>
          <RouteArt className="h-auto w-full max-md:hidden" />
        </div>
      </main>
    </div>
  );
}

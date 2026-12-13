import { Link, Outlet } from 'react-router-dom';
import Logo from '../components/Logo';

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex h-14 w-full max-w-[1080px] items-center px-5">
        <Link to="/" aria-label="CareerPilot home">
          <Logo />
        </Link>
      </header>
      <main className="flex flex-1 items-start justify-center px-5 pb-16 pt-10 sm:pt-16">
        <div className="w-full max-w-[380px]">
          <Outlet />
        </div>
      </main>
      <footer className="px-5 pb-6 text-center text-[12px] text-slate-400">Uploaded files are processed in memory and never stored.</footer>
    </div>
  );
}

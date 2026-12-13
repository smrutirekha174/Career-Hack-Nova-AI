import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/ui/Feedback';

export default function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-md">
        <EmptyState
          icon={Compass}
          title="Page not found"
          description="The page you are looking for does not exist or you don't have access to it."
          action={
            <Link to="/" className="inline-flex h-9 items-center rounded-md border border-white/[0.1] px-3.5 text-[13.5px] text-zinc-200 hover:bg-white/[0.05]">
              Go home
            </Link>
          }
        />
      </div>
    </div>
  );
}

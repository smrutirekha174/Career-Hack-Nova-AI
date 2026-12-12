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
            <Link to="/" className="inline-flex h-10 items-center rounded-[10px] bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-400">
              Go home
            </Link>
          }
        />
      </div>
    </div>
  );
}

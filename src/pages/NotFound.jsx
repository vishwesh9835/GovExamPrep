import { Link } from 'react-router-dom';
import { GraduationCap, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="inline-flex w-20 h-20 bg-gradient-to-br from-primary to-indigo-500 rounded-3xl items-center justify-center shadow-glow mb-6">
          <GraduationCap className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-8xl font-extrabold gradient-text mb-4">404</h1>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Page Not Found</h2>
        <p className="text-slate-500 mb-8 max-w-xs mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn-primary inline-flex">
          <Home className="w-4 h-4" /> Go Home
        </Link>
      </div>
    </div>
  );
}

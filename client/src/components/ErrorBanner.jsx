import { AlertCircle } from 'lucide-react';
import { errorMessage } from '../api/queries.js';

export default function ErrorBanner({ error, className = '' }) {
  if (!error) return null;
  return (
    <div role="alert" className={`flex items-start gap-2 rounded-lg border border-coral/20 bg-coral/5 p-3 text-sm text-coral ${className}`}>
      <AlertCircle size={17} className="mt-0.5 shrink-0" />
      <span>{typeof error === 'string' ? error : errorMessage(error)}</span>
    </div>
  );
}

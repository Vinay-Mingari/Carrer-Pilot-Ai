import { LoaderCircle } from 'lucide-react';

export default function LoadingState({ label = 'Loading...' }) {
  return <div className="flex min-h-36 items-center justify-center gap-2 text-sm font-semibold text-ink/55"><LoaderCircle size={18} className="animate-spin" />{label}</div>;
}

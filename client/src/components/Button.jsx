import { LoaderCircle } from 'lucide-react';
import { cx } from '../utils/format.js';

const variants = {
  primary: 'bg-moss text-white hover:bg-moss/90',
  secondary: 'bg-ink text-white hover:bg-ink/90',
  outline: 'border border-ink/15 bg-white text-ink hover:bg-paper',
  ghost: 'text-ink hover:bg-ink/5',
  danger: 'bg-coral text-white hover:bg-coral/90'
};

export default function Button({ children, variant = 'primary', className = '', loading = false, ...props }) {
  return (
    <button
      className={cx('inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-55', variants[variant], className)}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <LoaderCircle size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

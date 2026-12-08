import { cx } from '../utils/format.js';

export function Field({ label, error, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-sm font-bold text-ink">{label}</span>}
      <input className={cx('w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/40 focus:border-moss focus:ring-2 focus:ring-moss/15', className)} {...props} />
      {error && <span className="block text-xs font-medium text-coral">{error}</span>}
    </label>
  );
}

export function SelectField({ label, error, className = '', children, ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-sm font-bold text-ink">{label}</span>}
      <select className={cx('w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-moss focus:ring-2 focus:ring-moss/15', className)} {...props}>
        {children}
      </select>
      {error && <span className="block text-xs font-medium text-coral">{error}</span>}
    </label>
  );
}

export function TextAreaField({ label, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-sm font-bold text-ink">{label}</span>}
      <textarea className={cx('w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-moss focus:ring-2 focus:ring-moss/15', className)} {...props} />
    </label>
  );
}

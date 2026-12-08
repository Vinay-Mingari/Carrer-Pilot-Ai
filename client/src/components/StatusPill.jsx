import { cx } from '../utils/format.js';

const statusTones = {
  SAVED: 'bg-ink/10 text-ink',
  PREPARING: 'bg-gold/15 text-gold',
  APPLIED: 'bg-moss/10 text-moss',
  INTERVIEW: 'bg-blue-100 text-blue-700',
  OFFER: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-coral/10 text-coral'
};

export default function StatusPill({ status }) {
  return <span className={cx('inline-flex rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wide', statusTones[status] || statusTones.SAVED)}>{status || 'SAVED'}</span>;
}

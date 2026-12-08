import { cx } from '../utils/format.js';

export default function MetricCard({ label, value, detail, icon: Icon, tone = 'moss' }) {
  const tones = { moss: 'bg-moss/10 text-moss', gold: 'bg-gold/15 text-gold', coral: 'bg-coral/10 text-coral', ink: 'bg-ink/5 text-ink' };
  return (
    <article className="rounded-xl border border-ink/10 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink/55">{label}</p>
          <p className="mt-2 font-display text-3xl font-black tracking-tight">{value}</p>
          {detail && <p className="mt-1 text-xs text-ink/55">{detail}</p>}
        </div>
        {Icon && <span className={cx('rounded-lg p-2.5', tones[tone] || tones.moss)}><Icon size={20} /></span>}
      </div>
    </article>
  );
}

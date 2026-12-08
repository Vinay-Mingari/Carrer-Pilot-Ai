import { useQuery } from '@tanstack/react-query';
import { Award, BriefcaseBusiness, Gauge, Lightbulb, Target } from 'lucide-react';
import { analyticsApi, queryKeys } from '../api/queries.js';
import ErrorBanner from '../components/ErrorBanner.jsx';
import LoadingState from '../components/LoadingState.jsx';
import MetricCard from '../components/MetricCard.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function Analytics() {
  const analyticsQuery = useQuery({ queryKey: queryKeys.analytics, queryFn: analyticsApi.get });
  if (analyticsQuery.isLoading) return <LoadingState label="Gathering your outcome insights…" />;
  if (analyticsQuery.error) return <ErrorBanner error={analyticsQuery.error} />;
  const analytics = analyticsQuery.data?.analytics || {};
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Feedback agent" title="Your search, in perspective." description="Use your outcomes and strengths to make the next application more intentional." />
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total applications" value={analytics.totalApplications || 0} detail="Saved in your tracker" icon={BriefcaseBusiness} tone="ink" />
        <MetricCard label="Interview rate" value={`${analytics.interviewRate || 0}%`} detail="Interview or offer outcomes" icon={Gauge} tone="moss" />
        <MetricCard label="Offer rate" value={`${analytics.offerRate || 0}%`} detail="Offers per tracked application" icon={Award} tone="gold" />
        <MetricCard label="Applied-role match" value={`${analytics.matchScoreEffectiveness || 0}%`} detail="Average match score for applied roles" icon={Target} tone="coral" />
      </section>
      <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2"><Award size={18} className="text-gold" /><h2 className="text-lg font-black">Top-performing skills</h2></div>
          {analytics.topPerformingSkills?.length ? <div className="mt-4 space-y-3">{analytics.topPerformingSkills.map(({ skill, count }, index) => <div key={skill} className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-lg bg-paper text-xs font-black text-ink/50">{index + 1}</span><div className="min-w-0 flex-1"><div className="flex justify-between gap-3"><span className="truncate text-sm font-bold">{skill}</span><span className="text-xs font-bold text-ink/45">{count} roles</span></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper"><div className="h-full rounded-full bg-moss" style={{ width: `${Math.min(100, 25 + count * 15)}%` }} /></div></div></div>)}</div>
            : <p className="mt-4 rounded-lg bg-paper p-4 text-sm text-ink/55">Upload a resume and explore opportunities to see which of your skills appear most often.</p>}
        </section>
        <section className="rounded-xl border border-moss/15 bg-moss/[0.045] p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-2"><Lightbulb size={20} className="text-moss" /><p className="text-xs font-black uppercase tracking-[.15em] text-moss">A note from your feedback agent</p></div>
          <h2 className="mt-3 text-xl font-black">Keep making small, strategic moves.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/70">{analytics.recommendationNote || 'Keep your profile current and make time to follow up on the opportunities that fit.'}</p>
        </section>
      </div>
    </div>
  );
}

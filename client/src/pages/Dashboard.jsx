import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, BriefcaseBusiness, CheckCircle2, FileText, Gauge, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { analyticsApi, applicationApi, internshipApi, matchApi, materialApi, notificationApi, profileApi, queryKeys } from '../api/queries.js';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import LoadingState from '../components/LoadingState.jsx';
import MetricCard from '../components/MetricCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusPill from '../components/StatusPill.jsx';
import WorkflowGraph from '../components/WorkflowGraph.jsx';
import { formatDate } from '../utils/format.js';

export default function Dashboard() {
  const queryClient = useQueryClient();
  const profileQuery = useQuery({ queryKey: queryKeys.profile, queryFn: profileApi.get });
  const internshipsQuery = useQuery({ queryKey: queryKeys.internships, queryFn: internshipApi.list });
  const applicationsQuery = useQuery({ queryKey: queryKeys.applications, queryFn: applicationApi.list });
  const notificationsQuery = useQuery({ queryKey: queryKeys.notifications, queryFn: notificationApi.list });
  const versionsQuery = useQuery({ queryKey: queryKeys.resumeVersions, queryFn: materialApi.list });
  const analyticsQuery = useQuery({ queryKey: queryKeys.analytics, queryFn: analyticsApi.get });
  const profile = profileQuery.data?.profile;
  const internships = internshipsQuery.data?.internships || [];
  const applications = applicationsQuery.data?.applications || [];
  const notifications = notificationsQuery.data?.notifications || [];
  const resumeVersions = versionsQuery.data?.resumeVersions || [];
  const analytics = analyticsQuery.data?.analytics || {};

  const generate = useMutation({
    mutationFn: matchApi.generate,
    onSuccess: async () => Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.matches }),
      queryClient.invalidateQueries({ queryKey: queryKeys.internships }),
      queryClient.invalidateQueries({ queryKey: ['skill-gap'] })
    ])
  });

  const ready = [profileQuery, internshipsQuery, applicationsQuery, notificationsQuery, versionsQuery, analyticsQuery].every((query) => !query.isLoading);
  const topInternships = [...internships].sort((a, b) => (b.match?.score || 0) - (a.match?.score || 0)).slice(0, 3);

  if ([profileQuery, internshipsQuery, applicationsQuery].some((query) => query.isLoading)) return <LoadingState label="Preparing your career dashboard…" />;
  const primaryError = [profileQuery, internshipsQuery, applicationsQuery].find((query) => query.error)?.error;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Your career workspace" title="Good things are in motion." description="A clear view of your internship search, from first match to final follow-up."
        actions={<Link to="/internships"><Button variant="outline"><BriefcaseBusiness size={16} />Explore opportunities</Button></Link>} />
      {primaryError && <ErrorBanner error={primaryError} />}
      {generate.error && <ErrorBanner error={generate.error} />}
      {generate.isSuccess && <p className="rounded-lg bg-moss/10 px-4 py-2 text-sm font-bold text-moss">Match scores updated for your current resume.</p>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Open opportunities" value={internships.length} detail="Relevant roles in your explorer" icon={BriefcaseBusiness} tone="moss" />
        <MetricCard label="Applications" value={analytics.totalApplications ?? applications.length} detail="Roles in your tracker" icon={CheckCircle2} tone="ink" />
        <MetricCard label="Interview rate" value={`${analytics.interviewRate || 0}%`} detail="Interview and offer outcomes" icon={Gauge} tone="gold" />
        <MetricCard label="Resume versions" value={resumeVersions.length} detail="Role-tailored drafts created" icon={FileText} tone="coral" />
      </section>

      {ready && <WorkflowGraph profile={profile} internships={internships} applications={applications} notifications={notifications} resumeVersions={resumeVersions} />}

      <div className="grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
        <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-xs font-black uppercase tracking-[.15em] text-moss">Recommended for you</p><h2 className="mt-1 text-xl font-black">A few roles worth a look</h2></div>
            <div className="flex flex-wrap gap-2">
              {profile?.resumeText && <Button variant="outline" loading={generate.isPending} onClick={() => generate.mutate()}>Refresh matches</Button>}
              <Link to="/internships" className="inline-flex items-center gap-1 self-center text-sm font-extrabold text-moss">All roles <ArrowRight size={15} /></Link>
            </div>
          </div>
          {topInternships.length ? <div className="mt-4 divide-y divide-ink/5">
            {topInternships.map((internship) => (
              <Link key={internship._id} to={`/internships/${internship._id}`} className="flex items-center justify-between gap-3 py-4 hover:bg-paper/60">
                <div className="min-w-0"><p className="truncate text-sm font-extrabold">{internship.title}</p><p className="mt-1 text-xs text-ink/55">{internship.company} · {internship.location}</p></div>
                <span className="shrink-0 rounded-full bg-moss/10 px-2.5 py-1 text-xs font-black text-moss">{internship.match ? `${internship.match.score}%` : 'New'}</span>
              </Link>
            ))}
          </div> : <EmptyState title="Your next role is one step away" description="Upload your resume to find internships that fit your skills." href="/profile" action="Build your profile" />}
          {!profile?.resumeText && <p className="mt-3 text-xs text-ink/50">Upload a resume to unlock personalized matching and role-tailored preparation.</p>}
        </section>

        <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-start justify-between"><div><p className="text-xs font-black uppercase tracking-[.15em] text-gold">Profile snapshot</p><h2 className="mt-1 text-xl font-black">Your strengths</h2></div><Link to="/profile" aria-label="Edit profile" className="rounded-lg p-2 text-ink/45 hover:bg-paper"><Sparkles size={17} /></Link></div>
          {profile?.skills?.length ? <div className="mt-4 flex flex-wrap gap-2">{profile.skills.slice(0, 12).map((skill) => <span key={skill} className="rounded-full bg-paper px-2.5 py-1 text-xs font-bold">{skill}</span>)}</div> : <p className="mt-4 text-sm text-ink/55">Add a resume and we'll surface your skills here.</p>}
          <div className="mt-5 border-t border-ink/10 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-ink/45">Top-role match score</p>
            <p className="mt-1 text-2xl font-black">{analytics.matchScoreEffectiveness || 0}<span className="text-sm text-ink/45"> / 100</span></p>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[.15em] text-coral">Keep your momentum</p><h2 className="mt-1 text-xl font-black">Recent applications</h2></div><Link to="/tracker" className="text-sm font-extrabold text-moss">Open tracker</Link></div>
        {applications.length ? <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {applications.slice(0, 3).map((application) => <div key={application._id} className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 p-4">
            <div className="min-w-0"><p className="truncate text-sm font-extrabold">{application.internship?.title}</p><p className="mt-1 text-xs text-ink/55">{application.internship?.company} · {formatDate(application.nextActionDate)}</p></div>
            <StatusPill status={application.status} />
          </div>)}
        </div> : <EmptyState title="No applications yet" description="Save a role to begin tracking your progress." href="/internships" action="Explore roles" />}
      </section>
    </div>
  );
}

function EmptyState({ title, description, href, action }) {
  return <div className="mt-5 rounded-xl border border-dashed border-ink/15 bg-paper/50 p-5 text-center"><h3 className="font-black">{title}</h3><p className="mt-1 text-sm text-ink/55">{description}</p><Link to={href} className="mt-3 inline-flex text-sm font-extrabold text-moss">{action} <ArrowRight size={15} className="ml-1" /></Link></div>;
}

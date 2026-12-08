import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpenCheck, BriefcaseBusiness, GraduationCap, History, Save } from 'lucide-react';
import { profileApi, queryKeys } from '../api/queries.js';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import ResumeUploadCard from '../components/ResumeUploadCard.jsx';
import { Field, SelectField } from '../components/Field.jsx';
import { formatDate } from '../utils/format.js';

export default function Profile() {
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState('');
  const profileQuery = useQuery({ queryKey: queryKeys.profile, queryFn: profileApi.get });
  const historyQuery = useQuery({ queryKey: queryKeys.profileHistory, queryFn: profileApi.history });
  const profile = profileQuery.data?.profile;
  const { register, handleSubmit, reset, formState: { isDirty } } = useForm({ defaultValues: { roles: '', location: '', workMode: '', stipendRange: '' } });

  useEffect(() => {
    if (profile) reset({
      roles: (profile.preferences?.roles || []).join(', '),
      location: profile.preferences?.location || '',
      workMode: profile.preferences?.workMode || '',
      stipendRange: profile.preferences?.stipendRange || ''
    });
  }, [profile, reset]);

  const save = useMutation({
    mutationFn: profileApi.updatePreferences,
    onSuccess: async () => {
      setNotice('Your preferences are saved.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
        queryClient.invalidateQueries({ queryKey: queryKeys.internships }),
        queryClient.invalidateQueries({ queryKey: queryKeys.matches })
      ]);
    }
  });

  async function submit(values) {
    setNotice('');
    try {
      await save.mutateAsync(values);
      reset(values);
    } catch { /* The mutation error is rendered below. */ }
  }

  if (profileQuery.isLoading || historyQuery.isLoading) return <LoadingState label="Loading your profile…" />;
  const profileError = profileQuery.error || historyQuery.error;
  if (profileError) return <ErrorBanner error={profileError} />;

  const history = historyQuery.data?.history || [];
  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Your foundation" title="Profile & resume" description="Your current resume powers discovery and matching. Replacing it resets resume-derived results while preserving your preferences." />
      {profileQuery.error && <ErrorBanner error={profileQuery.error} />}
      <ResumeUploadCard profile={profile} />

      <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-soft">
        <div className="mb-4"><p className="text-xs font-black uppercase tracking-[.15em] text-gold">Preferences</p><h2 className="mt-1 text-lg font-black">What are you looking for?</h2></div>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(submit)}>
          <Field label="Roles · comma-separated" placeholder="Frontend, product, data" {...register('roles')} />
          <Field label="Preferred location" placeholder="Remote, Bengaluru, India" {...register('location')} />
          <SelectField label="Work mode" {...register('workMode')}><option value="">Any work mode</option><option>Remote</option><option>Hybrid</option><option>On-site</option></SelectField>
          <Field label="Stipend range" placeholder="e.g. ₹10,000–₹20,000 / month" {...register('stipendRange')} />
          <div className="md:col-span-2"><Button type="submit" loading={save.isPending} disabled={!isDirty}><Save size={16} />Save preferences</Button></div>
        </form>
        {save.error && <ErrorBanner error={save.error} className="mt-3" />}
        {notice && <p className="mt-3 text-sm font-bold text-moss">{notice}</p>}
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <ProfileBlock icon={BriefcaseBusiness} title="Projects" items={profile?.projects} />
        <ProfileBlock icon={BookOpenCheck} title="Experience" items={profile?.experience} />
        <ProfileBlock icon={GraduationCap} title="Education" items={profile?.education} />
      </div>

      <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2"><History size={18} className="text-moss" /><div><h2 className="text-lg font-black">Resume history</h2><p className="text-sm text-ink/55">Archived snapshots of resumes that have been replaced. These are not shown on your dashboard.</p></div></div>
        {history.length ? <div className="mt-5 space-y-3">
          {history.map((item) => <article key={item._id} className="rounded-xl border border-ink/10 bg-paper/50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-black">{item.label}</h3><p className="mt-0.5 text-xs text-ink/50">Replaced {formatDate(item.supersededAt)}</p></div><div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-white px-2.5 py-1 font-bold">{item.matchCount} matches</span><span className="rounded-full bg-moss/10 px-2.5 py-1 font-bold text-moss">{item.highMatchCount} high matches</span><span className="rounded-full bg-white px-2.5 py-1 font-bold">{item.resumeVersionCount} tailored versions</span></div></div>
            {item.skills?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{item.skills.map((skill) => <span key={skill} className="rounded-full bg-white px-2 py-1 text-[11px] font-semibold">{skill}</span>)}</div>}
            {item.summary && <p className="mt-3 text-sm leading-relaxed text-ink/65">{item.summary}</p>}
            {item.topMatches?.length > 0 && <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/60">{item.topMatches.map((match, index) => <span key={`${match.title}-${index}`}>{match.title} · {match.company} <strong className="text-moss">{match.score}%</strong></span>)}</div>}
          </article>)}
        </div> : <p className="mt-4 rounded-lg bg-paper p-4 text-sm text-ink/55">Your first resume upload starts a new profile. Replaced resumes and their outcomes will appear here.</p>}
      </section>
    </div>
  );
}

function ProfileBlock({ icon: Icon, title, items = [] }) {
  return <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-soft"><div className="flex items-center gap-2"><Icon size={18} className="text-moss" /><h2 className="font-black">{title}</h2></div>{items?.length ? <ul className="mt-3 space-y-2">{items.map((item, index) => <li key={`${item}-${index}`} className="rounded-lg bg-paper/70 p-3 text-sm leading-relaxed text-ink/75">{item}</li>)}</ul> : <p className="mt-3 text-sm text-ink/45">No {title.toLowerCase()} extracted yet.</p>}</section>;
}

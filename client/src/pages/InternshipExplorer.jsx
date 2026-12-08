import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, ExternalLink, MapPin, RefreshCw, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { applicationApi, errorMessage, internshipApi, matchApi, queryKeys } from '../api/queries.js';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { SelectField } from '../components/Field.jsx';
import { formatDate } from '../utils/format.js';

export default function InternshipExplorer() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('');
  const [feedback, setFeedback] = useState('');
  const internshipsQuery = useQuery({ queryKey: queryKeys.internships, queryFn: internshipApi.list });
  const internships = internshipsQuery.data?.internships || [];
  const sync = useMutation({ mutationFn: internshipApi.sync, onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.internships }) });
  const generate = useMutation({
    mutationFn: matchApi.generate,
    onSuccess: async () => Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.matches }),
      queryClient.invalidateQueries({ queryKey: queryKeys.internships }),
      queryClient.invalidateQueries({ queryKey: ['skill-gap'] })
    ])
  });
  const createApplication = useMutation({ mutationFn: applicationApi.create });

  const sources = [...new Set(internships.map((item) => item.source).filter(Boolean))];
  const filtered = useMemo(() => internships
    .filter((item) => !source || item.source === source)
    .filter((item) => `${item.title} ${item.company} ${item.description} ${item.location} ${(item.skillsRequired || []).join(' ')}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.match?.score || 0) - (a.match?.score || 0)), [internships, search, source]);

  async function applyTo(internship) {
    setFeedback('');
    const tab = window.open('about:blank', '_blank');
    if (tab) tab.opener = null;
    try {
      await createApplication.mutateAsync({ internshipId: internship._id, status: 'APPLIED' });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.applications }),
        queryClient.invalidateQueries({ queryKey: queryKeys.analytics }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
      ]);
      if (tab) tab.location.href = internship.applyLink;
      else window.open(internship.applyLink, '_blank', 'noopener,noreferrer');
      setFeedback(`Application recorded for ${internship.title}.`);
    } catch (error) {
      tab?.close();
      setFeedback(errorMessage(error));
    }
  }

  async function saveRole(internship) {
    setFeedback('');
    try {
      await createApplication.mutateAsync({ internshipId: internship._id, status: 'SAVED' });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.applications }),
        queryClient.invalidateQueries({ queryKey: queryKeys.analytics }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
      ]);
      setFeedback(`${internship.title} saved to your tracker.`);
    } catch (error) { setFeedback(errorMessage(error)); }
  }

  if (internshipsQuery.isLoading) return <LoadingState label="Finding internships for you…" />;
  if (internshipsQuery.error) return <ErrorBanner error={internshipsQuery.error} />;

  return (
    <div>
      <PageHeader eyebrow="Internship explorer" title="Find a role that fits." description="Browse opportunities ranked around your experience, interests and current resume."
        actions={<>
          <Button variant="outline" loading={sync.isPending} onClick={() => sync.mutate()}><RefreshCw size={15} />Sync roles</Button>
          <Button loading={generate.isPending} onClick={() => generate.mutate()}><Sparkles size={15} />Generate matches</Button>
        </>} />
      {feedback && <p className="mb-4 rounded-lg bg-moss/10 px-4 py-2 text-sm font-bold text-moss">{feedback}</p>}
      {sync.error && <ErrorBanner error={sync.error} className="mb-4" />}
      {generate.error && <ErrorBanner error={generate.error} className="mb-4" />}
      <div className="mb-5 grid gap-3 rounded-xl border border-ink/10 bg-white p-3 shadow-soft sm:grid-cols-[1fr_220px] sm:p-4">
        <label className="relative block"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search role, company or skill…" className="w-full rounded-lg border border-ink/15 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-moss" /></label>
        <SelectField aria-label="Filter by source" value={source} onChange={(event) => setSource(event.target.value)}><option value="">All sources</option>{sources.map((item) => <option key={item}>{item}</option>)}</SelectField>
      </div>
      <div className="mb-3 flex items-center justify-between text-xs text-ink/50"><span>{filtered.length} opportunities</span><span>Sorted by match score</span></div>
      {filtered.length ? <div className="grid gap-4 xl:grid-cols-2">
        {filtered.map((internship) => <article key={internship._id} className="rounded-2xl border border-ink/10 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-paper text-moss"><BriefcaseBusiness size={19} /></span><div className="min-w-0"><h2 className="line-clamp-2 text-base font-black">{internship.title}</h2><p className="mt-1 text-sm font-semibold text-ink/60">{internship.company}</p></div></div>
            <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-black ${internship.match ? 'bg-moss/10 text-moss' : 'bg-paper text-ink/55'}`}>{internship.match ? `${internship.match.score}% match` : 'New'}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink/55"><span className="flex items-center gap-1"><MapPin size={14} />{internship.location || 'Location flexible'}</span><span className="flex items-center gap-1"><CalendarDays size={14} />Deadline {formatDate(internship.deadline)}</span><span>{internship.source}</span></div>
          <p className="line-clamp-2 mt-3 text-sm leading-relaxed text-ink/65">{internship.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">{(internship.skillsRequired || []).slice(0, 6).map((skill) => <span key={skill} className="rounded-full bg-paper px-2.5 py-1 text-[11px] font-bold text-ink/65">{skill}</span>)}</div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-ink/5 pt-4">
            <Link to={`/internships/${internship._id}`} className="inline-flex items-center gap-1 text-sm font-extrabold text-moss hover:underline">View details <ArrowUpRight size={16} /></Link>
            <div className="flex gap-2">
              <Button variant="outline" className="min-h-9 px-3 text-xs" loading={createApplication.isPending} onClick={() => saveRole(internship)}>Save role</Button>
              <Button className="min-h-9 px-3 text-xs" loading={createApplication.isPending} onClick={() => applyTo(internship)}><ExternalLink size={14} />Apply</Button>
            </div>
          </div>
        </article>)}
      </div> : <div className="rounded-xl border border-dashed border-ink/15 bg-white p-10 text-center"><BriefcaseBusiness size={26} className="mx-auto text-ink/30" /><h2 className="mt-3 font-black">No internships match those filters</h2><p className="mt-1 text-sm text-ink/55">Try a different search or sync for fresh opportunities.</p><Button variant="outline" className="mt-4" onClick={() => { setSearch(''); setSource(''); }}>Clear filters</Button></div>}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Download, FileText, MapPin, Sparkles, WandSparkles } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { applicationApi, errorMessage, internshipApi, materialApi, profileApi, queryKeys, skillGapApi } from '../api/queries.js';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { formatDate } from '../utils/format.js';

export default function InternshipDetails() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState('');
  const internshipQuery = useQuery({ queryKey: queryKeys.internships, queryFn: internshipApi.list });
  const profileQuery = useQuery({ queryKey: queryKeys.profile, queryFn: profileApi.get });
  const versionsQuery = useQuery({ queryKey: queryKeys.resumeVersions, queryFn: materialApi.list });
  const internship = internshipQuery.data?.internships?.find((item) => String(item._id) === id);
  const match = internship?.match;
  const skillGapQuery = useQuery({
    queryKey: queryKeys.skillGap(id),
    queryFn: () => skillGapApi.get(id),
    enabled: Boolean(match)
  });
  const resumeVersions = versionsQuery.data?.resumeVersions || [];
  const activeVersion = useMemo(() => resumeVersions.find((version) => String(version.internshipId) === id), [resumeVersions, id]);

  const generate = useMutation({
    mutationFn: () => materialApi.generate(id),
    onSuccess: async () => {
      setNotice('Tailored resume created. Review every change before using it.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.resumeVersions }),
        queryClient.invalidateQueries({ queryKey: queryKeys.applications }),
        queryClient.invalidateQueries({ queryKey: queryKeys.analytics })
      ]);
    }
  });
  const approve = useMutation({
    mutationFn: materialApi.approve,
    onSuccess: async () => {
      setNotice('Resume version approved.');
      await queryClient.invalidateQueries({ queryKey: queryKeys.resumeVersions });
    }
  });
  const apply = useMutation({ mutationFn: applicationApi.create });

  async function applyToRole(updatedResume = false) {
    setNotice('');
    const tab = window.open('about:blank', '_blank');
    if (tab) tab.opener = null;
    try {
      await apply.mutateAsync({ internshipId: id, status: 'APPLIED' });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.applications }),
        queryClient.invalidateQueries({ queryKey: queryKeys.analytics }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
      ]);
      if (tab) tab.location.href = internship.applyLink;
      else window.open(internship.applyLink, '_blank', 'noopener,noreferrer');
      setNotice(updatedResume ? 'Application recorded. Your approved resume is ready to attach.' : 'Application recorded. The employer site opened in a new tab.');
    } catch (error) {
      tab?.close();
      setNotice(errorMessage(error));
    }
  }

  async function openPdf() {
    try { await materialApi.openPdf(activeVersion._id); }
    catch (error) { setNotice(errorMessage(error)); }
  }

  if (internshipQuery.isLoading || profileQuery.isLoading || versionsQuery.isLoading) return <LoadingState label="Loading internship details…" />;
  if (internshipQuery.error || profileQuery.error || versionsQuery.error) return <ErrorBanner error={internshipQuery.error || profileQuery.error || versionsQuery.error} />;
  if (!internship) return <div className="rounded-xl border border-ink/10 bg-white p-8 text-center"><h2 className="font-black">Internship not found in your current results</h2><p className="mt-1 text-sm text-ink/55">Sync roles or return to the explorer to choose another opportunity.</p><Link to="/internships" className="mt-4 inline-flex items-center gap-1 font-bold text-moss"><ArrowLeft size={15} />Back to internships</Link></div>;

  const skillGap = skillGapQuery.data?.skillGap;
  return (
    <div className="space-y-5">
      <Link to="/internships" className="inline-flex items-center gap-1 text-sm font-bold text-ink/55 hover:text-moss"><ArrowLeft size={15} />Back to explorer</Link>
      <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-soft sm:p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-[.15em] text-moss">{internship.company} · {internship.source}</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{internship.title}</h1>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink/55"><span className="flex items-center gap-1"><MapPin size={15} />{internship.location}</span><span>Deadline {formatDate(internship.deadline)}</span><span>Posted {formatDate(internship.postedDate)}</span></div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button variant="outline" loading={apply.isPending} onClick={() => applyToRole(false)}><ArrowUpRight size={16} />Apply externally</Button>
          </div>
        </div>
        <p className="mt-5 max-w-4xl whitespace-pre-line text-sm leading-7 text-ink/70">{internship.description}</p>
        <div className="mt-5"><p className="text-xs font-black uppercase tracking-wider text-ink/45">Skills requested</p><div className="mt-2 flex flex-wrap gap-2">{(internship.skillsRequired || []).map((skill) => <span key={skill} className="rounded-full bg-paper px-3 py-1.5 text-xs font-bold">{skill}</span>)}</div></div>
      </section>

      {notice && <p className="rounded-lg bg-moss/10 px-4 py-2 text-sm font-bold text-moss">{notice}</p>}

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-soft">
          <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[.15em] text-gold">Matching agent</p><h2 className="mt-1 text-lg font-black">Your fit for this role</h2></div><span className="rounded-full bg-moss/10 px-3 py-1.5 text-sm font-black text-moss">{match ? `${match.score}%` : 'Not scored'}</span></div>
          {match ? <>
            <p className="mt-3 text-sm leading-relaxed text-ink/65">{match.reason}</p>
            {match.scoreBreakdown && <div className="mt-4 rounded-lg border border-ink/10 bg-paper p-3">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-black uppercase tracking-wider text-ink/60">How this score was calculated</h3><span className="text-[11px] font-semibold text-ink/45">Rule based on your resume and preferences</span></div>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                <ScoreFactor label="Listed skills" value={`${match.scoreBreakdown.skillPoints}/${match.scoreBreakdown.skillPointsPossible} pts`} detail={`${match.scoreBreakdown.matchedSkillCount} of ${match.scoreBreakdown.requiredSkillCount} requested skills found`} />
                <ScoreFactor label="Role preference" value={`${match.scoreBreakdown.roleAlignment}/10 pts`} detail={match.scoreBreakdown.roleAlignment ? 'Role matches a preference you set' : 'No role preference match'} />
                <ScoreFactor label="Location preference" value={`${match.scoreBreakdown.locationAlignment}/10 pts`} detail={match.scoreBreakdown.locationAlignment ? 'Location matches your preference' : 'No location preference match'} />
              </div>
            </div>}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <SkillList title="Matched skills" items={match.matchedSkills} tone="moss" />
              <SkillList title="Skills to strengthen" items={match.missingSkills} tone="coral" />
            </div>
          </> : <div className="mt-3 rounded-lg bg-paper p-4 text-sm text-ink/55">Generate matches from the explorer to see your detailed fit.</div>}
        </section>

        <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-soft">
          <div className="flex items-start gap-3"><span className="rounded-lg bg-gold/15 p-2 text-gold"><Sparkles size={18} /></span><div><p className="text-xs font-black uppercase tracking-[.15em] text-gold">Skill-gap agent</p><h2 className="mt-1 text-lg font-black">A practical growth plan</h2></div></div>
          {!match ? <p className="mt-4 rounded-lg bg-paper p-4 text-sm text-ink/55">Run matching first to create a role-specific skill plan.</p>
            : skillGapQuery.isLoading ? <p className="mt-4 text-sm text-ink/50">Prioritizing skill gaps…</p>
              : skillGapQuery.error ? <ErrorBanner error={skillGapQuery.error} className="mt-4" />
                : skillGap?.priorities?.length ? <div className="mt-4 space-y-3">{skillGap.priorities.map((item) => <article key={item.skill} className="rounded-lg border border-ink/10 p-3"><div className="flex items-center justify-between"><h3 className="font-extrabold">{item.skill}</h3><span className={`rounded-full px-2 py-1 text-[10px] font-black uppercase ${item.priority === 'High' ? 'bg-coral/10 text-coral' : 'bg-gold/15 text-gold'}`}>{item.priority} priority</span></div><p className="mt-2 text-xs leading-relaxed text-ink/65">{item.suggestedAction}</p><p className="mt-1 text-xs text-ink/50"><strong>Mini-project:</strong> {item.miniProject}</p></article>)}</div>
                  : <p className="mt-4 rounded-lg bg-moss/5 p-4 text-sm font-semibold text-moss">No missing listed skills. Keep building evidence for the strengths you already have.</p>}
        </section>
      </div>

      <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3"><span className="rounded-lg bg-moss/10 p-2 text-moss"><WandSparkles size={19} /></span><div><p className="text-xs font-black uppercase tracking-[.15em] text-moss">Preparation agent</p><h2 className="mt-1 text-lg font-black">Tailor your real resume</h2><p className="mt-1 max-w-2xl text-sm text-ink/55">Only your existing Skills section is reordered for this opportunity. No experience or qualifications are invented.</p></div></div>
          {!activeVersion && <Button loading={generate.isPending} onClick={() => generate.mutate()}><Sparkles size={15} />Generate version</Button>}
        </div>
        {generate.error && <ErrorBanner error={generate.error} className="mt-4" />}
        {activeVersion && <div className="mt-5 grid gap-4 lg:grid-cols-[.8fr_1.2fr]">
          <div className="rounded-xl bg-paper p-4">
            <div className="flex items-center justify-between gap-2"><h3 className="font-black">Change summary</h3><span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${activeVersion.approved ? 'bg-moss/10 text-moss' : 'bg-gold/15 text-gold'}`}>{activeVersion.approved ? 'Approved' : 'Needs review'}</span></div>
            <ul className="mt-3 space-y-2">{(activeVersion.changeSummary || []).map((item, index) => <li key={`${item}-${index}`} className="flex gap-2 text-xs leading-relaxed text-ink/70"><CheckCircle2 size={14} className="mt-0.5 shrink-0 text-moss" />{item}</li>)}</ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" className="min-h-9 px-3 text-xs" onClick={openPdf}><FileText size={14} />View / download PDF</Button>
              {!activeVersion.approved && <Button className="min-h-9 px-3 text-xs" loading={approve.isPending} onClick={() => approve.mutate(activeVersion._id)}><CheckCircle2 size={14} />Approve</Button>}
              <Button variant="outline" className="min-h-9 px-3 text-xs" loading={apply.isPending} disabled={!activeVersion.approved} onClick={() => applyToRole(true)}><ArrowUpRight size={14} />Apply with updated resume</Button>
            </div>
            {!activeVersion.approved && <p className="mt-2 text-[11px] text-ink/50">Review and approve the tailored draft before applying with it.</p>}
            {approve.error && <ErrorBanner error={approve.error} className="mt-3" />}
          </div>
          <div className="max-h-[460px] overflow-auto rounded-xl border border-ink/10 bg-[#fcfcfa] p-4"><p className="mb-2 text-[10px] font-black uppercase tracking-wider text-ink/40">Tailored resume preview</p><pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink/75">{activeVersion.content}</pre></div>
        </div>}
        {versionsQuery.error && <ErrorBanner error={versionsQuery.error} className="mt-4" />}
        {!profileQuery.data?.profile?.resumeText && <p className="mt-4 rounded-lg bg-gold/10 p-3 text-sm text-gold">Upload your resume on the Profile page before generating a version.</p>}
      </section>
    </div>
  );
}

function ScoreFactor({ label, value, detail }) {
  return <div className="rounded-md bg-white p-3"><p className="text-[11px] font-bold text-ink/50">{label}</p><p className="mt-1 text-sm font-black text-moss">{value}</p><p className="mt-1 text-[11px] leading-relaxed text-ink/55">{detail}</p></div>;
}

function SkillList({ title, items = [], tone }) {
  const colors = tone === 'moss' ? 'bg-moss/5 text-moss' : 'bg-coral/5 text-coral';
  return <div className="rounded-lg bg-paper p-3"><p className="text-xs font-black">{title}</p>{items.length ? <div className="mt-2 flex flex-wrap gap-1.5">{items.map((item) => <span key={item} className={`rounded-full px-2 py-1 text-[11px] font-bold ${colors}`}>{item}</span>)}</div> : <p className="mt-2 text-xs text-ink/45">None listed</p>}</div>;
}

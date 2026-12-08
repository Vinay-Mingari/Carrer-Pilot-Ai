import {
  BellRing, BriefcaseBusiness, ChartNoAxesCombined, CircleUserRound, FileBadge2,
  FileSearch, ListChecks, Radar, Sparkles
} from 'lucide-react';

const stages = [
  { label: 'Profile Agent', icon: CircleUserRound, active: ({ profile }) => Boolean(profile?.resumeText) },
  { label: 'Discovery Agent', icon: FileSearch, active: ({ profile, internships }) => Boolean(profile?.resumeText && internships.length > 0) },
  { label: 'Matching Agent', icon: Radar, active: ({ internships }) => internships.some((item) => item.match) },
  { label: 'Skill-Gap Agent', icon: Sparkles, active: ({ internships }) => internships.some((item) => item.match && ((item.match.missingSkills || []).length || (item.match.matchedSkills || []).length)) },
  { label: 'Preparation Agent', icon: FileBadge2, active: ({ resumeVersions }) => resumeVersions.length > 0 },
  { label: 'Tracker Agent', icon: ListChecks, active: ({ applications }) => applications.length > 0 },
  { label: 'Feedback Agent', icon: ChartNoAxesCombined, active: ({ applications }) => applications.some((item) => ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'].includes(item.status)) },
  { label: 'Notification Agent', icon: BellRing, active: ({ notifications }) => notifications.length > 0 }
];

export default function WorkflowGraph({ profile, internships = [], applications = [], notifications = [], resumeVersions = [] }) {
  const signals = { profile, internships, applications, notifications, resumeVersions };
  const activeCount = stages.filter((stage) => stage.active(signals)).length;
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-moss">Agent workflow</p>
          <h2 className="mt-1 text-xl font-black">Your career pipeline</h2>
        </div>
        <span className="rounded-full bg-paper px-3 py-1.5 text-xs font-black text-ink">{activeCount}/8 stages active</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {stages.map(({ label, icon: Icon, active }) => {
          const isActive = active(signals);
          return (
            <div key={label} className={`rounded-xl border p-3 transition ${isActive ? 'border-moss/25 bg-moss/[0.06]' : 'border-ink/10 bg-paper/60'}`}>
              <span className={`mb-3 inline-flex rounded-lg p-2 ${isActive ? 'bg-moss text-white' : 'bg-white text-ink/45'}`}><Icon size={17} /></span>
              <p className="text-xs font-extrabold leading-tight">{label}</p>
              <p className={`mt-2 text-[10px] font-black uppercase tracking-wider ${isActive ? 'text-moss' : 'text-ink/40'}`}>{isActive ? 'Active' : 'Waiting'}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

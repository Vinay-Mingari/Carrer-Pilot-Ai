import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, Check, ClipboardList, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applicationApi, queryKeys } from '../api/queries.js';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { SelectField, TextAreaField } from '../components/Field.jsx';
import { formatDate } from '../utils/format.js';

const statuses = ['SAVED', 'PREPARING', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'];

export default function ApplicationTracker() {
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState('');
  const applicationsQuery = useQuery({ queryKey: queryKeys.applications, queryFn: applicationApi.list });
  const applications = applicationsQuery.data?.applications || [];
  const update = useMutation({
    mutationFn: ({ id, payload }) => applicationApi.update(id, payload),
    onSuccess: async () => {
      setNotice('Application updated.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.applications }),
        queryClient.invalidateQueries({ queryKey: queryKeys.analytics }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
      ]);
    }
  });
  const remove = useMutation({
    mutationFn: applicationApi.remove,
    onSuccess: async () => {
      setNotice('Application removed from your tracker.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.applications }),
        queryClient.invalidateQueries({ queryKey: queryKeys.analytics }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
      ]);
    }
  });

  if (applicationsQuery.isLoading) return <LoadingState label="Loading your application board…" />;
  if (applicationsQuery.error) return <ErrorBanner error={applicationsQuery.error} />;

  return (
    <div>
      <PageHeader eyebrow="Stay on top of every opportunity" title="Application tracker" description="Keep each next step visible, from the first save through interview outcomes." />
      {notice && <p className="mb-4 rounded-lg bg-moss/10 px-4 py-2 text-sm font-bold text-moss">{notice}</p>}
      {update.error && <ErrorBanner error={update.error} className="mb-4" />}
      {remove.error && <ErrorBanner error={remove.error} className="mb-4" />}
      {applications.length === 0 ? <div className="rounded-2xl border border-dashed border-ink/15 bg-white p-12 text-center"><ClipboardList size={30} className="mx-auto text-ink/30" /><h2 className="mt-3 text-lg font-black">Your tracker is ready</h2><p className="mt-1 text-sm text-ink/55">Save or apply to an internship to start your pipeline.</p><Link to="/internships" className="mt-4 inline-flex text-sm font-extrabold text-moss">Explore internships</Link></div>
        : <div className="-mx-1 overflow-x-auto pb-3 scrollbar-thin">
          <div className="grid min-w-[1640px] grid-cols-6 gap-3 px-1">
            {statuses.map((status) => {
              const items = applications.filter((application) => application.status === status);
              return <section key={status} className="min-w-0 rounded-xl bg-ink/[0.035] p-2.5">
                <div className="mb-2 flex items-center justify-between gap-2 px-1 py-1"><StatusPill status={status} /><span className="grid h-6 min-w-6 place-items-center rounded-full bg-white px-1.5 text-[11px] font-black text-ink/55">{items.length}</span></div>
                <div className="space-y-2.5">
                  {items.map((application) => <ApplicationCard key={application._id} application={application} busy={update.isPending || remove.isPending}
                    onSave={(payload) => update.mutate({ id: application._id, payload })}
                    onDelete={() => {
                      if (window.confirm(`Remove ${application.internship?.title || 'this application'} from your tracker?`)) remove.mutate(application._id);
                    }} />)}
                  {items.length === 0 && <p className="rounded-lg border border-dashed border-ink/10 px-3 py-5 text-center text-xs text-ink/35">No applications</p>}
                </div>
              </section>;
            })}
          </div>
        </div>}
    </div>
  );
}

function toInputDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function ApplicationCard({ application, onSave, onDelete, busy }) {
  const initial = { status: application.status, nextActionDate: toInputDate(application.nextActionDate), notes: application.notes || '' };
  const [draft, setDraft] = useState(initial);
  useEffect(() => setDraft(initial), [application.status, application.nextActionDate, application.notes, application.updatedAt]);
  const changed = draft.status !== initial.status || draft.nextActionDate !== initial.nextActionDate || draft.notes !== initial.notes;
  const updateDraft = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  return (
    <article className="rounded-lg border border-ink/10 bg-white p-3 shadow-sm">
      <div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="line-clamp-2 text-xs font-black leading-snug">{application.internship?.title || 'Internship'}</h3><p className="mt-1 truncate text-[11px] text-ink/50">{application.internship?.company}</p></div><button type="button" aria-label="Delete application" onClick={onDelete} disabled={busy} className="rounded-md p-1 text-ink/35 hover:bg-coral/10 hover:text-coral disabled:opacity-40"><Trash2 size={15} /></button></div>
      <p className="mt-2 text-[10px] text-ink/40">Updated {formatDate(application.updatedAt)}</p>
      <div className="mt-3 space-y-2">
        <SelectField aria-label="Application status" value={draft.status} disabled={busy} onChange={(event) => updateDraft('status', event.target.value)} className="px-2 py-2 text-xs">{statuses.map((status) => <option key={status}>{status}</option>)}</SelectField>
        <label className="block"><span className="mb-1 flex items-center gap-1 text-[10px] font-bold text-ink/55"><CalendarClock size={12} />Next action</span><input type="date" value={draft.nextActionDate} disabled={busy} onChange={(event) => updateDraft('nextActionDate', event.target.value)} className="w-full rounded-md border border-ink/15 px-2 py-1.5 text-xs outline-none focus:border-moss" /></label>
        <TextAreaField aria-label="Application notes" value={draft.notes} disabled={busy} onChange={(event) => updateDraft('notes', event.target.value)} placeholder="Notes and follow-up details…" rows={3} className="px-2 py-2 text-xs" />
        <Button type="button" variant={changed ? 'primary' : 'outline'} className="min-h-8 w-full px-2 py-1 text-xs" disabled={!changed || busy} loading={busy} onClick={() => onSave({ status: draft.status, nextActionDate: draft.nextActionDate || null, notes: draft.notes })}><Check size={13} />Save changes</Button>
      </div>
    </article>
  );
}

import { useRef, useState } from 'react';
import { FileUp, FileText } from 'lucide-react';
import Button from './Button.jsx';
import ErrorBanner from './ErrorBanner.jsx';
import { profileApi, queryKeys } from '../api/queries.js';
import { useQueryClient } from '@tanstack/react-query';

export default function ResumeUploadCard({ profile }) {
  const inputRef = useRef(null);
  const queryClient = useQueryClient();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const response = await profileApi.uploadResume(file);
      setResult(response);
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
        queryClient.invalidateQueries({ queryKey: queryKeys.profileHistory }),
        queryClient.invalidateQueries({ queryKey: queryKeys.internships }),
        queryClient.invalidateQueries({ queryKey: queryKeys.matches }),
        queryClient.invalidateQueries({ queryKey: queryKeys.resumeVersions }),
        queryClient.invalidateQueries({ queryKey: queryKeys.applications }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
        queryClient.invalidateQueries({ queryKey: queryKeys.analytics })
      ]);
    } catch (reason) {
      setError(reason);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <span className="rounded-lg bg-moss/10 p-2.5 text-moss"><FileUp size={20} /></span>
        <div><h2 className="font-black">Current resume</h2><p className="mt-1 text-sm text-ink/60">Uploading replaces your profile and restarts resume-derived pipeline stages.</p></div>
      </div>
      <form className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={submit}>
        <label className="min-w-0 flex-1">
          <span className="mb-1.5 block text-xs font-bold text-ink/65">PDF file · up to 5MB</span>
          <input ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={(event) => { setFile(event.target.files?.[0] || null); setError(null); }} className="block w-full rounded-lg border border-ink/15 bg-paper px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-white file:px-3 file:py-1 file:text-xs file:font-bold" />
        </label>
        <Button type="submit" loading={busy} disabled={!file}><FileUp size={16} /> Replace resume</Button>
      </form>
      {error && <ErrorBanner error={error} className="mt-3" />}
      {result && (
        <div className="mt-4 rounded-lg border border-moss/20 bg-moss/5 p-4">
          <p className="text-sm font-black text-moss">Resume replaced — pipeline reset</p>
          <p className="mt-1 text-sm text-ink/65">{result.summary}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(result.profile?.skills || []).length ? result.profile.skills.map((skill) => <span key={skill} className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-moss">{skill}</span>) : <span className="text-xs text-ink/55">No known skills were extracted yet.</span>}
          </div>
        </div>
      )}
      {!profile?.resumeText && !result && <p className="mt-3 flex items-center gap-2 text-xs text-ink/50"><FileText size={14} />Upload a text-based PDF to build your profile.</p>}
    </section>
  );
}

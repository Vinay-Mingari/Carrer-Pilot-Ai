import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';
import { authApi, errorMessage } from '../api/queries.js';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { Field } from '../components/Field.jsx';

export default function Login() {
  const { token, setSession } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { email: 'demo@careerpilot.ai', password: 'Password@123' } });
  if (token) return <Navigate to="/" replace />;

  async function submit(values) {
    setBusy(true);
    setError('');
    try {
      const session = await authApi.login(values);
      setSession(session);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (reason) { setError(errorMessage(reason)); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Welcome back" description="Sign in to pick up where your next career move begins.">
      <form className="space-y-4" onSubmit={handleSubmit(submit)}>
        {error && <ErrorBanner error={error} />}
        <Field label="Email address" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email', { required: 'Enter your email.' })} />
        <Field label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password', { required: 'Enter your password.' })} />
        <Button type="submit" className="w-full" loading={busy}>Sign in</Button>
        <p className="text-center text-sm text-ink/60">New to CareerPilot? <Link to="/register" className="font-extrabold text-moss hover:underline">Create an account</Link></p>
        <p className="rounded-lg bg-paper p-3 text-center text-xs text-ink/55">Demo account: demo@careerpilot.ai · Password@123</p>
      </form>
    </AuthLayout>
  );
}

export function AuthLayout({ title, description, children }) {
  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-20 h-96 w-96 rounded-full bg-moss/35 blur-3xl" />
        <div className="relative flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-moss text-xl font-black">C</span><span className="font-black">CareerPilot AI</span></div>
        <div className="relative max-w-xl">
          <p className="text-xs font-black uppercase tracking-[.2em] text-[#9bd4b2]">Your next chapter, in motion</p>
          <h1 className="mt-4 text-5xl font-black leading-[1.08]">Make every application count.</h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/65">A thoughtful career workspace to discover roles, prepare with confidence and keep your momentum.</p>
        </div>
        <p className="relative text-xs text-white/45">Built for ambitious early-career talent.</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><span className="grid h-10 w-10 place-items-center rounded-xl bg-moss font-black text-white">C</span></div>
          <p className="text-xs font-black uppercase tracking-[.18em] text-moss">CareerPilot AI</p>
          <h2 className="mt-2 text-3xl font-black">{title}</h2>
          <p className="mb-7 mt-2 text-sm leading-relaxed text-ink/60">{description}</p>
          {children}
        </div>
      </section>
    </div>
  );
}

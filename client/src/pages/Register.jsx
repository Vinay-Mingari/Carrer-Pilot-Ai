import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';
import { authApi, errorMessage } from '../api/queries.js';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { Field } from '../components/Field.jsx';
import { AuthLayout } from './Login.jsx';

export default function Register() {
  const { token, setSession } = useAuthStore();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  if (token) return <Navigate to="/" replace />;

  async function submit(values) {
    setBusy(true);
    setError('');
    try {
      const session = await authApi.register(values);
      setSession(session);
      navigate('/', { replace: true });
    } catch (reason) { setError(errorMessage(reason)); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Create your account" description="Build a focused internship pipeline around the experience you already have.">
      <form className="space-y-4" onSubmit={handleSubmit(submit)}>
        {error && <ErrorBanner error={error} />}
        <Field label="Full name" autoComplete="name" error={errors.name?.message} {...register('name', { required: 'Enter your name.', minLength: { value: 2, message: 'Name must be at least 2 characters.' } })} />
        <Field label="Email address" type="email" autoComplete="email" error={errors.email?.message} {...register('email', { required: 'Enter your email.', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' } })} />
        <Field label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password', { required: 'Create a password.', minLength: { value: 8, message: 'Use at least 8 characters.' } })} />
        <Field label="Confirm password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword', { validate: (value) => value === watch('password') || 'Passwords do not match.' })} />
        <Button type="submit" className="w-full" loading={busy}>Create account</Button>
        <p className="text-center text-sm text-ink/60">Already registered? <Link to="/login" className="font-extrabold text-moss hover:underline">Sign in</Link></p>
      </form>
    </AuthLayout>
  );
}

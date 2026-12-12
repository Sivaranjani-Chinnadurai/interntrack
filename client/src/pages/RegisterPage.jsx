import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../api/axiosInstance';
import { validateRegisterForm } from '../utils/validation';

const RegisterPage = () => {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateRegisterForm(form);
    setErrors(nextErrors);
    setServerError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error, 'Unable to create your account.'));
    } finally {
      setSubmitting(false);
    }
  };

  const field = (id, label, type, value, onChange, autoComplete, error) => (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-slate-700">{label}</label>
      <input id={id} type={type} autoComplete={autoComplete} value={value} onChange={onChange} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
      {error ? <p className="mt-1 text-sm text-rose-600">{error}</p> : null}
    </div>
  );

  return (
    <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
      <h1 className="text-2xl font-bold text-slate-950">Create your account</h1>
      <p className="mt-2 text-sm text-slate-600">Start organizing internship and job applications in one place.</p>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
        {serverError ? <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{serverError}</div> : null}
        {field('name', 'Full name', 'text', form.name, (e) => setForm({ ...form, name: e.target.value }), 'name', errors.name)}
        {field('email', 'Email', 'email', form.email, (e) => setForm({ ...form, email: e.target.value }), 'email', errors.email)}
        {field('password', 'Password', 'password', form.password, (e) => setForm({ ...form, password: e.target.value }), 'new-password', errors.password)}
        {field('confirmPassword', 'Confirm password', 'password', form.confirmPassword, (e) => setForm({ ...form, confirmPassword: e.target.value }), 'new-password', errors.confirmPassword)}
        <button disabled={submitting} type="submit" className="w-full rounded-lg bg-slate-900 px-4 py-2.5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">Already registered? <Link className="font-semibold text-emerald-700 hover:underline" to="/login">Sign in</Link></p>
    </section>
  );
};

export default RegisterPage;

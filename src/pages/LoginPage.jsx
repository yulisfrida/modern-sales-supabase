import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BarChart3, Lock, Mail, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn, user, profile, loading } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (profile?.role === 'admin') navigate('/admin', { replace: true });
    if (profile?.role === 'karyawan') navigate('/karyawan', { replace: true });
  }, [profile, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await signIn(form.email, form.password);
    } catch (err) {
      setError(err.message ?? 'Login gagal. Periksa email dan password.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!loading && user && profile?.role) {
    return <Navigate to={profile.role === 'admin' ? '/admin' : '/karyawan'} replace />;
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* VIDEO BACKGROUND */}
<video
  autoPlay
  loop
  muted
  playsInline
  className="absolute inset-0 h-full w-full object-cover"
>
  <source
    src="/videos/login-bg.mp4"
    type="video/mp4"
  />
</video>

{/* OVERLAY GELAP */}
<div className="absolute inset-0 bg-slate-900/70 backdrop-blur-[0px]" />


      <section className="relative z-10 flex min-h-screen items-center justify-center lg:justify-end px-24">

  <div className="absolute -left-32 -top-32 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl"></div>

  <div className="absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl"></div>

  <div className="relative w-full max-w-sm">

    <div className="w-full max-w-sm rounded-3xl border border-white/20 bg-white/20 p-8 text-white shadow-2xl backdrop-blur-2xl">

      <div className="mb-8 text-center">

        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg">
          <BarChart3 className="h-8 w-8" />
        </div>

        <div className="mb-6 flex justify-center">
  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-2xl">
    <BarChart3 className="h-10 w-10" />
  </div>
</div>
        <h2 className="text-3xl font-bold text-slate-800">
          Selamat Datang
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Masuk untuk mengakses dashboard penjualan
        </p>

      </div>

      <form
        className="space-y-5"
        onSubmit={handleSubmit}
      >

        <div>
          <label
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Email
          </label>

          <div className="relative">
            <Mail className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />

           <input
  id="email"
  type="email"
  value={form.email}
  onChange={(event) =>
    setForm((prev) => ({
      ...prev,
      email: event.target.value,
    }))
  }
  placeholder="admin@toko.com"
  className="w-full rounded-xl border border-slate-200 bg-white px-10 py-3 text-slate-900 placeholder:text-slate-400 caret-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
  required
/>
          </div>
        </div>

        <div>
          <label
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Password
          </label>

          <div className="relative">
            <Lock className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />

            <input
  id="password"
  type={showPassword ? 'text' : 'password'}
  value={form.password}
  onChange={(event) =>
    setForm((prev) => ({
      ...prev,
      password: event.target.value,
    }))
  }
  placeholder="Masukkan password"
  className="w-full rounded-xl border border-slate-200 bg-white px-10 py-3 pr-12 text-slate-900 placeholder:text-slate-400 caret-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
  required
/>

            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  !showPassword
                )
              }
              className="absolute right-3 top-3 text-slate-500"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        ) : null}

        <button
          className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
          disabled={submitting}
        >
          {submitting
            ? 'Memproses...'
            : 'Masuk ke Sistem'}
        </button>

      </form>

    </div>

  </div>

</section>

    </div>
  );
}

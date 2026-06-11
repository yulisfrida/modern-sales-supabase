import { useEffect, useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { EmptyState } from '../../components/EmptyState';
import { supabase } from '../../lib/supabase';
import { formatDate } from '../../utils/format';

const initialForm = {
  nama: '',
  email: '',
  password: '',
  role: 'karyawan',
  aktif: true,
};

export function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadEmployees = async () => {
    setLoading(true);
    setErrorMessage('');
    const { data, error } = await supabase.from('profiles').select('*');

    if (error) {
      setErrorMessage(error.message);
      setEmployees([]);
      setLoading(false);
      return;
    }

    const sortedEmployees = (data ?? []).sort(
      (a, b) => new Date(b.created_at ?? b.tanggal ?? 0) - new Date(a.created_at ?? a.tanggal ?? 0),
    );

    setEmployees(sortedEmployees);
    setLoading(false);
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setErrorMessage('');
    setSaving(true);

    if (!editingId) {
      const { data: currentAuth } = await supabase.auth.getSession();
      const adminSession = currentAuth.session;

      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            nama: form.nama,
            role: form.role,
          },
        },
      });

      if (adminSession?.access_token && adminSession?.refresh_token) {
        await supabase.auth.setSession({
          access_token: adminSession.access_token,
          refresh_token: adminSession.refresh_token,
        });
      }

      if (signUpError) {
        setErrorMessage(signUpError.message);
        setSaving(false);
        return;
      }

      const createdUserId = signUpData.user?.id;
      if (createdUserId) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: createdUserId,
            nama: form.nama,
            email: form.email,
            role: form.role,
            aktif: form.aktif,
          });

        if (profileError) {
          setErrorMessage(`Akun Auth berhasil dibuat, tetapi profil belum tersimpan: ${profileError.message}`);
          setSaving(false);
          return;
        }
      }

      setMessage('Karyawan berhasil ditambahkan. Jika email confirmation aktif, karyawan perlu konfirmasi email sebelum login.');
      resetForm();
      await loadEmployees();
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from('profiles')
      .update({ nama: form.nama, role: form.role, aktif: form.aktif })
      .eq('id', editingId);

    if (error) {
      setErrorMessage(error.message);
      setSaving(false);
      return;
    }

    setMessage('Data karyawan diperbarui.');
    resetForm();
    await loadEmployees();
    setSaving(false);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      nama: item.nama,
      email: item.email,
      password: '',
      role: item.role,
      aktif: item.aktif,
    });
  };

  const handleDelete = async (id) => {
  console.log("ID yang dikirim:", id);

  if (!confirm('Nonaktifkan karyawan ini?')) return;

  const { data, error } = await supabase
    .from('profiles')
    .update({ aktif: false })
    .eq('id', id)
    .select();

  console.log("DATA UPDATE:", data);
  console.log("ERROR UPDATE:", error);

  if (error) {
    setErrorMessage(error.message);
    return;
  }

  await loadEmployees();
};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">CRUD Karyawan</h1>
        <p className="mt-1 text-sm text-slate-500">Kelola profil, role, dan status akses pengguna.</p>
      </div>

      <section className="panel p-5">
        <form className="grid gap-4 md:grid-cols-6" onSubmit={handleSubmit}>
          <div className="space-y-2 md:col-span-2">
            <label className="label" htmlFor="nama">
              Nama
            </label>
            <input id="nama" className="input" value={form.nama} onChange={(event) => setForm({ ...form, nama: event.target.value })} required />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="input"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              disabled={Boolean(editingId)}
              required
            />
          </div>
          {!editingId ? (
            <div className="space-y-2">
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                minLength={6}
                className="input"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                placeholder="Min. 6 karakter"
                required
              />
            </div>
          ) : null}
          <div className="space-y-2">
            <label className="label" htmlFor="role">
              Role
            </label>
            <select id="role" className="input" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
              <option value="karyawan">Karyawan</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex items-end gap-3 md:col-span-6">
            <label className="flex h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={form.aktif} onChange={(event) => setForm({ ...form, aktif: event.target.checked })} />
              Aktif
            </label>
            <button className="btn-primary" disabled={saving}>
              <Plus className="h-4 w-4" />
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Karyawan' : 'Tambah Karyawan'}
            </button>
            {editingId ? (
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Batal
              </button>
            ) : null}
          </div>
        </form>
        {message ? <p className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{message}</p> : null}
        {errorMessage ? <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{errorMessage}</p> : null}
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold text-ink">Pengguna</h2>
        </div>
        {loading ? (
          <p className="p-5 text-sm text-slate-500">Memuat karyawan...</p>
        ) : employees.length === 0 ? (
          <div className="p-5">
            <EmptyState title="Belum ada pengguna" description="Buat user Supabase Auth untuk mulai mengisi tabel profiles." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Nama</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Dibuat</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((item) => (
                  <tr
  key={item.id}
  className="transition hover:bg-blue-50"
>
                    <td className="px-5 py-4 font-semibold text-ink">{item.nama}</td>
                    <td className="px-5 py-4 text-slate-600">{item.email}</td>
                    <td className="px-5 py-4 capitalize text-slate-600">{item.role}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.aktif ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {item.aktif ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(item.created_at)}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button className="btn-secondary px-2.5" onClick={() => handleEdit(item)} aria-label="Edit karyawan">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button className="btn-danger px-2.5" onClick={() => handleDelete(item.id)} aria-label="Nonaktifkan karyawan">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export function ProfilePage() {
  const { user, profile } = useAuth();

  const [nama, setNama] = useState(profile?.nama || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [profileData, setProfileData] = useState(null);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    setProfileData(data);
  };

  useEffect(() => {
    loadProfile();
  }, [user]);

  const uploadAvatar = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    const fileName =
      `${user.id}-${Date.now()}.${file.name.split('.').pop()}`;

    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, file);

    if (error) {
      setMessage(error.message);
      return;
    }

    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        avatar_url: data.publicUrl,
      })
      .eq('id', user.id);

    if (updateError) {
      setMessage(updateError.message);
      return;
    }

    await loadProfile();

    setMessage('Foto profil berhasil diperbarui.');
  };

  const updateProfile = async () => {
    setMessage('');

    const { error } = await supabase
      .from('profiles')
      .update({
        nama,
      })
      .eq('id', user.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    await loadProfile();

    setMessage('Profil berhasil diperbarui.');
  };

  const updateEmail = async () => {
    const { error } =
      await supabase.auth.updateUser({
        email,
      });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      'Email berhasil diubah. Silakan cek email konfirmasi.'
    );
  };

  const updatePassword = async () => {
    const { error } =
      await supabase.auth.updateUser({
        password,
      });

    if (error) {
      setMessage(error.message);
      return;
    }

    setPassword('');

    setMessage('Password berhasil diubah.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Profil Saya
        </h1>

        <p className="text-sm text-slate-500">
          Kelola informasi akun Anda.
        </p>
      </div>

      {/* FOTO PROFIL */}
      <section className="panel p-6">
        <div className="flex flex-col items-center gap-4">
          {profileData?.avatar_url ? (
            <img
              src={profileData.avatar_url}
              alt="Avatar"
              className="h-32 w-32 rounded-full border-4 border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-brand-100">
              <User className="h-16 w-16 text-brand-600" />
            </div>
          )}

          <label className="btn-secondary cursor-pointer">
            Upload Foto

            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={uploadAvatar}
            />
          </label>

          <div className="text-center">
            <h2 className="text-lg font-bold">
              {profileData?.nama || profile?.nama}
            </h2>

            <p className="text-sm text-slate-500">
              {profileData?.role || profile?.role}
            </p>

            <p className="text-sm text-slate-500">
              Bergabung:{' '}
              {profile?.created_at
                ? new Date(
                    profile.created_at
                  ).toLocaleDateString('id-ID')
                : '-'}
            </p>
          </div>
        </div>
      </section>

      {/* UBAH NAMA */}
      <section className="panel p-6 space-y-4">
        <h2 className="font-bold">
          Informasi Akun
        </h2>

        <div>
          <label className="label">
            Nama
          </label>

          <input
            className="input"
            value={nama}
            onChange={(e) =>
              setNama(e.target.value)
            }
          />
        </div>

        <button
          className="btn-primary"
          onClick={updateProfile}
        >
          Simpan Nama
        </button>
      </section>

      {/* UBAH EMAIL */}
      <section className="panel p-6 space-y-4">
        <h2 className="font-bold">
          Ubah Email
        </h2>

        <div>
          <label className="label">
            Email
          </label>

          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />
        </div>

        <button
          className="btn-primary"
          onClick={updateEmail}
        >
          Ubah Email
        </button>
      </section>

      {/* UBAH PASSWORD */}
      <section className="panel p-6 space-y-4">
        <h2 className="font-bold">
          Ubah Password
        </h2>

        <div>
          <label className="label">
            Password Baru
          </label>

          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />
        </div>

        <button
          className="btn-primary"
          onClick={updatePassword}
        >
          Ubah Password
        </button>
      </section>

      {message && (
        <div className="rounded-lg bg-brand-50 p-3 text-brand-700">
          {message}
        </div>
      )}
    </div>
  );
}
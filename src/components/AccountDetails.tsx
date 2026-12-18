import { useState } from 'react';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';

const input = 'mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-600';
const messageOf = (cause: unknown, fallback: string) => (cause instanceof ApiError ? Object.values(cause.fieldErrors())[0] ?? cause.message : fallback);

export function AccountDetails() {
  const { user, updateProfile, resendVerification } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [profile, setProfile] = useState({ saving: false, message: '' });
  const [verification, setVerification] = useState({ sending: false, message: '' });

  if (!user) return null;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfile({ saving: true, message: '' });
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() || null });
      setProfile({ saving: false, message: 'Dados guardados.' });
    } catch (cause) {
      setProfile({ saving: false, message: messageOf(cause, 'Não foi possível guardar os dados.') });
    }
  };

  const resend = async () => {
    setVerification({ sending: true, message: '' });
    try {
      await resendVerification();
      setVerification({ sending: false, message: 'Enviámos um novo email. Abre-o e segue o link.' });
    } catch (cause) {
      setVerification({ sending: false, message: messageOf(cause, 'Não foi possível reenviar o email.') });
    }
  };

  return (
    <div className="space-y-3">
      {!user.email_verified && (
        <div className="rounded-2xl border border-neutral-200 bg-accent-50 p-4">
          <p className="text-sm font-semibold text-accent-600">O teu email ainda não está confirmado.</p>
          <p className="text-xs text-neutral-600">Sem isso não consegues finalizar compras.</p>
          <button type="button" onClick={resend} disabled={verification.sending} className="mt-2 rounded-full bg-primary-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">
            {verification.sending ? 'A enviar…' : 'Reenviar email de confirmação'}
          </button>
          {verification.message && <p role="status" className="mt-2 text-xs text-neutral-600">{verification.message}</p>}
        </div>
      )}
      <form onSubmit={save} className="grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Nome
          <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={input} />
        </label>
        <label className="text-sm font-semibold">
          Telefone
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className={input} />
        </label>
        <p className="text-xs text-neutral-500 sm:col-span-2">Email: {user.email}</p>
        <div className="flex items-center gap-3 sm:col-span-2">
          <button disabled={profile.saving} className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {profile.saving ? 'A guardar…' : 'Guardar'}
          </button>
          {profile.message && <span role="status" className="text-xs text-neutral-600">{profile.message}</span>}
        </div>
      </form>
    </div>
  );
}

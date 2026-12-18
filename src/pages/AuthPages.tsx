import { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { ApiError, api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useRouter } from '@/router';
import { useStore } from '@/store/StoreContext';
import { cn } from '@/lib/format';

function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <div className="mx-auto flex max-w-md flex-col px-4 py-10 sm:py-16"><div className="mb-8 text-center"><img src="/kikis-logo.svg" alt="Kikis" className="mx-auto h-12 w-36 object-contain" /><h1 className="mt-8 text-2xl font-extrabold text-neutral-900">{title}</h1><p className="mt-2 text-sm leading-relaxed text-neutral-500">{subtitle}</p></div><div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">{children}</div></div>;
}
function Field({ label, type = 'text', value, onChange, error, placeholder }: { label: string; type?: string; value: string; onChange: (value: string) => void; error?: string; placeholder?: string }) {
  return <label className="block space-y-1.5"><span className="text-sm font-semibold text-neutral-700">{label}</span><input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={cn('w-full rounded-lg border bg-white px-4.5 py-2.5 text-sm outline-none transition-colors focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15', error ? 'border-error-500' : 'border-neutral-200')} />{error && <span className="text-xs text-error-600">{error}</span>}</label>;
}
function ErrorMessage({ message }: { message?: string }) { return message ? <p className="rounded-lg bg-error-50 px-4 py-2 text-sm text-error-700">{message}</p> : null; }

export function LoginPage() {
  const { login } = useAuth(); const { navigate } = useRouter(); const { notify } = useStore();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const submit = async (event: React.FormEvent) => { event.preventDefault(); setLoading(true); setError(''); try { await login({ email, password }); notify('Sessão iniciada com sucesso'); navigate('/conta'); } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Não foi possível iniciar sessão.'); } finally { setLoading(false); } };
  return <AuthLayout title="Bem-vindo de volta" subtitle="Entra na tua conta Kikis para acompanhar as compras e os favoritos."><form onSubmit={submit} className="space-y-4"><Field label="Email" type="email" value={email} onChange={setEmail} placeholder="nome@email.com" /><Field label="Palavra-passe" type="password" value={password} onChange={setPassword} /><ErrorMessage message={error} /><button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-primary-600 py-3 text-sm font-bold text-white hover:bg-primary-700 disabled:opacity-60">{loading ? 'A entrar...' : 'Entrar'} <ArrowRight className="h-4 w-4" /></button><button type="button" onClick={() => navigate('/recuperar-password')} className="w-full text-center text-sm font-semibold text-primary-700 hover:underline">Esqueci-me da palavra-passe</button></form><p className="mt-6 border-t border-neutral-100 pt-5 text-center text-sm text-neutral-500">Ainda não tens conta? <button onClick={() => navigate('/registo')} className="font-bold text-primary-700">Criar conta</button></p></AuthLayout>;
}

export function RegisterPage() {
  const { register } = useAuth(); const { navigate } = useRouter(); const { notify } = useStore();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' }); const [error, setError] = useState(''); const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({}); const [loading, setLoading] = useState(false);
  const update = (key: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent) => { event.preventDefault(); setLoading(true); setError(''); setFieldErrors({}); try { await register(form); notify('Conta criada. Confirma o teu email para continuar.'); navigate('/conta'); } catch (cause) { if (cause instanceof ApiError) { setFieldErrors(cause.fieldErrors()); setError(cause.status === 422 ? '' : cause.message); } else setError('Não foi possível criar a conta.'); } finally { setLoading(false); } };
  return <AuthLayout title="Cria a tua conta" subtitle="Junta-te ao marketplace angolano onde comprar é simples."><form onSubmit={submit} className="space-y-4"><Field label="Nome completo" value={form.name} onChange={update('name')} error={fieldErrors.name} /><Field label="Email" type="email" value={form.email} onChange={update('email')} error={fieldErrors.email} /><Field label="Telefone" value={form.phone} onChange={update('phone')} placeholder="+244 9xx xxx xxx" error={fieldErrors.phone} /><Field label="Palavra-passe" type="password" value={form.password} onChange={update('password')} error={fieldErrors.password} /><Field label="Confirmar palavra-passe" type="password" value={form.password_confirmation} onChange={update('password_confirmation')} error={fieldErrors.password_confirmation} /><ErrorMessage message={error} /><button disabled={loading} className="w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white hover:bg-primary-700 disabled:opacity-60">{loading ? 'A criar conta...' : 'Criar conta'}</button></form><p className="mt-6 border-t border-neutral-100 pt-5 text-center text-sm text-neutral-500">Já tens conta? <button onClick={() => navigate('/login')} className="font-bold text-primary-700">Entrar</button></p></AuthLayout>;
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState(''); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const submit = async (event: React.FormEvent) => { event.preventDefault(); setLoading(true); try { await api('/auth/forgot-password', { method: 'POST', body: { email } }); setMessage('Se o email existir, receberás instruções para redefinir a palavra-passe.'); } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Não foi possível enviar o pedido.'); } finally { setLoading(false); } };
  return <AuthLayout title="Recuperar palavra-passe" subtitle="Indica o teu email e enviaremos instruções para criares uma nova palavra-passe."><form onSubmit={submit} className="space-y-4"><Field label="Email" type="email" value={email} onChange={setEmail} /><ErrorMessage message={error} />{message && <p className="rounded-lg bg-primary-50 px-4 py-2 text-sm text-primary-700">{message}</p>}<button disabled={loading} className="w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white">{loading ? 'A enviar...' : 'Enviar instruções'}</button></form></AuthLayout>;
}

export function ResetPasswordPage() {
  const { path, navigate } = useRouter(); const [password, setPassword] = useState(''); const [confirmation, setConfirmation] = useState(''); const [email, setEmail] = useState(new URLSearchParams(path.split('?')[1] ?? '').get('email') ?? ''); const [token, setToken] = useState(new URLSearchParams(path.split('?')[1] ?? '').get('token') ?? ''); const [message, setMessage] = useState(''); const [error, setError] = useState('');
  const submit = async (event: React.FormEvent) => { event.preventDefault(); try { await api('/auth/reset-password', { method: 'POST', body: { email, token, password, password_confirmation: confirmation } }); setMessage('Palavra-passe atualizada.'); window.setTimeout(() => navigate('/login'), 800); } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Não foi possível redefinir a palavra-passe.'); } };
  return <AuthLayout title="Nova palavra-passe" subtitle="Escolhe uma palavra-passe forte para proteger a tua conta."><form onSubmit={submit} className="space-y-4"><Field label="Email" type="email" value={email} onChange={setEmail} /><Field label="Código de recuperação" value={token} onChange={setToken} /><Field label="Nova palavra-passe" type="password" value={password} onChange={setPassword} /><Field label="Confirmar palavra-passe" type="password" value={confirmation} onChange={setConfirmation} /><ErrorMessage message={error} />{message && <p className="rounded-lg bg-primary-50 px-4 py-2 text-sm text-primary-700">{message}</p>}<button className="w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white">Atualizar palavra-passe</button></form></AuthLayout>;
}

export function EmailVerificationPage() {
  const { user, resendVerification } = useAuth(); const [sent, setSent] = useState(false); const [error, setError] = useState('');
  const { path } = useRouter();
  const result = new URLSearchParams(path.split('?')[1] ?? '').get('status');
  const resend = async () => { try { await resendVerification(); setSent(true); } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Não foi possível reenviar o email.'); } };
  if (result === 'verified' || result === 'invalid') {
    const ok = result === 'verified';
    return <AuthLayout title={ok ? 'Email confirmado' : 'Link inválido'} subtitle={ok ? 'A tua conta está pronta para comprar.' : 'O link expirou ou não é válido. Entra na conta e pede um novo.'}><button onClick={() => { window.location.assign(ok ? '/conta' : '/login'); }} className="w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white">{ok ? 'Continuar' : 'Entrar'}</button></AuthLayout>;
  }
  return <AuthLayout title="Confirma o teu email" subtitle="Precisamos de confirmar o teu endereço antes de algumas ações importantes."><div className="flex flex-col items-center gap-4 text-center"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-700"><Mail className="h-7 w-7" /></span><p className="text-sm text-neutral-600">Enviámos uma mensagem para <strong>{user?.email ?? 'o teu email'}</strong>. Abre-a e segue o link de confirmação.</p>{sent && <p className="flex items-center gap-2 text-sm text-primary-700"><CheckCircle2 className="h-4 w-4" /> Email reenviado.</p>}<ErrorMessage message={error} /><button onClick={resend} className="rounded-full border border-neutral-200 px-5 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50">Reenviar email</button></div></AuthLayout>;
}

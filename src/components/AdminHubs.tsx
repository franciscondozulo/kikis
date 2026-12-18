import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api';
import { createAdminHub, createAdminStore, fetchAdminHubs, updateAdminHub } from '@/lib/admin-api';
import { useProvinces } from '@/lib/query-hooks';
import { useStore } from '@/store/StoreContext';

const input = 'mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-600';
const failure = (cause: unknown) => (cause instanceof ApiError ? Object.values(cause.fieldErrors())[0] ?? cause.message : 'Não foi possível concluir.');

export function AdminHubs() {
  const { notify } = useStore();
  const client = useQueryClient();
  const { data: provinces } = useProvinces();
  const hubs = useQuery({ queryKey: ['admin-hubs'], queryFn: fetchAdminHubs, retry: false });
  const [form, setForm] = useState({ name: '', province: '', address: '' });

  const create = useMutation({
    mutationFn: () => createAdminHub({ name: form.name.trim(), province: form.province || undefined, address: form.address.trim() || undefined }),
    onSuccess: () => { notify('Polo cadastrado'); setForm({ name: '', province: '', address: '' }); void client.invalidateQueries({ queryKey: ['admin-hubs'] }); },
    onError: (cause) => notify(failure(cause), 'error'),
  });
  const toggle = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'active' | 'inactive' }) => updateAdminHub(id, status),
    onSuccess: () => { void client.invalidateQueries({ queryKey: ['admin-hubs'] }); void client.invalidateQueries({ queryKey: ['admin-stores'] }); },
    onError: (cause) => notify(failure(cause), 'error'),
  });

  return (
    <div className="space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); create.mutate(); }} className="grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:grid-cols-4">
        <label className="text-sm font-semibold">Nome do polo<input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} /></label>
        <label className="text-sm font-semibold">Província
          <select value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} className={input}>
            <option value="">—</option>
            {provinces?.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Morada<input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={input} /></label>
        <button disabled={create.isPending} className="self-end rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">Cadastrar polo</button>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr><th className="px-4 py-3">Polo</th><th className="px-4 py-3">Província</th><th className="px-4 py-3">Lojas</th><th className="px-4 py-3">Estado</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody>
            {(hubs.data ?? []).map((h) => (
              <tr key={h.public_id} className="border-b border-neutral-100">
                <td className="px-4 py-3"><p className="font-medium">{h.name}</p><p className="text-xs text-neutral-400">{h.address ?? ''}</p></td>
                <td className="px-4 py-3 text-neutral-500">{h.province?.name ?? '—'}</td>
                <td className="px-4 py-3">{h.stores_count}</td>
                <td className="px-4 py-3">{h.status === 'active' ? 'Ativo' : 'Inativo'}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggle.mutate({ id: h.public_id, status: h.status === 'active' ? 'inactive' : 'active' })} className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-50">
                    {h.status === 'active' ? 'Desativar (as lojas deixam de vender)' : 'Ativar'}
                  </button>
                </td>
              </tr>
            ))}
            {hubs.data?.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-neutral-400">Ainda não há polos cadastrados.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminStoreForm() {
  const { notify } = useStore();
  const client = useQueryClient();
  const hubs = useQuery({ queryKey: ['admin-hubs'], queryFn: fetchAdminHubs, retry: false });
  const [form, setForm] = useState({ name: '', hub: '', owner_email: '' });
  const create = useMutation({
    mutationFn: () => createAdminStore({ name: form.name.trim(), hub: form.hub, owner_email: form.owner_email.trim() || undefined }),
    onSuccess: () => { notify('Loja cadastrada'); setForm({ name: '', hub: '', owner_email: '' }); void client.invalidateQueries({ queryKey: ['admin-stores'] }); void client.invalidateQueries({ queryKey: ['admin-hubs'] }); },
    onError: (cause) => notify(failure(cause), 'error'),
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); create.mutate(); }} className="mb-4 grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:grid-cols-4">
      <label className="text-sm font-semibold">Nome da loja<input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} /></label>
      <label className="text-sm font-semibold">Polo comercial
        <select required value={form.hub} onChange={(e) => setForm({ ...form, hub: e.target.value })} className={input}>
          <option value="">Escolhe…</option>
          {(hubs.data ?? []).filter((h) => h.status === 'active').map((h) => <option key={h.public_id} value={h.public_id}>{h.name}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">Email do dono (conta existente)<input type="email" value={form.owner_email} onChange={(e) => setForm({ ...form, owner_email: e.target.value })} className={input} /></label>
      <button disabled={create.isPending} className="self-end rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">Cadastrar loja</button>
    </form>
  );
}

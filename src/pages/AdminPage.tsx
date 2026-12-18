import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  DollarSign,
  LayoutDashboard,
  MapPin,
  Loader2,
  Package,
  ShoppingCart,
  Store as StoreIcon,
  Tag,
  Users,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { AdminHubs, AdminStoreForm } from '@/components/AdminHubs';
import { useStore } from '@/store/StoreContext';
import { cn, formatPrice, formatDate } from '@/lib/format';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  fetchAdminDashboard,
  fetchAdminOrders,
  fetchAdminProducts,
  addStoreMember,
  fetchAdminStores,
  fetchAdminUsers,
  updateAdminProduct,
  updateAdminStore,
  updateAdminUser,
} from '@/lib/admin-api';

type Tab = 'resumo' | 'utilizadores' | 'polos' | 'lojas' | 'produtos' | 'categorias' | 'encomendas';

function Loading({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 py-16 text-sm text-neutral-400">
      <Loader2 className="h-4 w-4 animate-spin" /> {label}
    </div>
  );
}

function ErrorPanel({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-error-200 bg-error-50/40 py-16 text-center">
      <p className="text-neutral-500">Não foi possível carregar os dados. Verifica se tens sessão iniciada como administrador.</p>
      <button onClick={onRetry} className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700">
        Tentar novamente
      </button>
    </div>
  );
}

function Empty({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-12 text-center text-sm text-neutral-500">
      {message}
    </div>
  );
}

const roleLabels: Record<string, string> = {
  customer: 'Cliente',
  courier: 'Estafeta',
  support: 'Apoio',
  admin: 'Administrador',
  seller: 'Vendedor',
};

const userStatusStyles: Record<string, string> = {
  active: 'bg-primary-50 text-primary-700',
  suspended: 'bg-error-50 text-error-600',
  blocked: 'bg-error-50 text-error-600',
};

const storeStatusStyles: Record<string, string> = {
  active: 'bg-primary-50 text-primary-700',
  pending: 'bg-accent-50 text-accent-600',
  suspended: 'bg-error-50 text-error-600',
};

const storeStatusLabels: Record<string, string> = {
  active: 'Activa',
  pending: 'Pendente',
  suspended: 'Suspensa',
};

export function AdminPage() {
  const { status: authStatus, user } = useAuth();
  const { notify } = useStore();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>('resumo');

  const dashboardQuery = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: fetchAdminDashboard,
    enabled: authStatus === 'authenticated',
    retry: false,
  });

  const usersQuery = useQuery({ queryKey: ['admin-users'], queryFn: () => fetchAdminUsers(), enabled: tab === 'utilizadores' && authStatus === 'authenticated', retry: false });
  const storesQuery = useQuery({ queryKey: ['admin-stores'], queryFn: () => fetchAdminStores(), enabled: tab === 'lojas' && authStatus === 'authenticated', retry: false });
  const productsQuery = useQuery({ queryKey: ['admin-products'], queryFn: () => fetchAdminProducts(), enabled: tab === 'produtos' && authStatus === 'authenticated', retry: false });
  const categoriesQuery = useQuery({ queryKey: ['admin-categories'], queryFn: fetchAdminCategories, enabled: tab === 'categorias' && authStatus === 'authenticated', retry: false });
  const ordersQuery = useQuery({ queryKey: ['admin-orders'], queryFn: () => fetchAdminOrders(), enabled: tab === 'encomendas' && authStatus === 'authenticated', retry: false });

  const userMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: { status?: 'active' | 'blocked' } }) => updateAdminUser(id, input),
    onSuccess: () => { notify('Utilizador actualizado'); void queryClient.invalidateQueries({ queryKey: ['admin-users'] }); },
    onError: () => notify('Não foi possível actualizar o utilizador.', 'error'),
  });
  const storeMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'active' | 'suspended' | 'pending' }) => updateAdminStore(id, status),
    onSuccess: () => { notify('Loja actualizada'); void queryClient.invalidateQueries({ queryKey: ['admin-stores'] }); },
    onError: () => notify('Não foi possível actualizar a loja.', 'error'),
  });
  const memberMutation = useMutation({
    mutationFn: ({ id, email }: { id: string; email: string }) => addStoreMember(id, email),
    onSuccess: () => notify('Vendedor associado à loja'),
    onError: () => notify('Não foi possível associar. Confirma que o email tem conta.', 'error'),
  });
  const productMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: { status?: 'draft' | 'active' | 'archived'; is_featured?: boolean } }) => updateAdminProduct(id, input),
    onSuccess: () => { notify('Produto actualizado'); void queryClient.invalidateQueries({ queryKey: ['admin-products'] }); },
    onError: () => notify('Não foi possível actualizar o produto.', 'error'),
  });
  const categoryMutation = useMutation({
    mutationFn: async ({ action, id, name }: { action: 'create' | 'delete'; id?: string; name?: string }) => {
      if (action === 'create') await createAdminCategory(name ?? '');
      else await deleteAdminCategory(id ?? '');
    },
    onSuccess: () => { notify('Categorias actualizadas'); void queryClient.invalidateQueries({ queryKey: ['admin-categories'] }); },
    onError: () => notify('Não foi possível actualizar as categorias.', 'error'),
  });

  if (authStatus === 'loading') {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
      </div>
    );
  }

  if (authStatus === 'guest') {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-24 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-50">
          <LayoutDashboard className="h-9 w-9 text-primary-600" />
        </span>
        <h1 className="text-2xl font-bold">Administração</h1>
        <p className="max-w-sm text-neutral-500">Entra com uma conta de administrador para gerir o marketplace.</p>
        <a href="/login" className="mt-2 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700">
          Entrar
        </a>
      </div>
    );
  }

  const dashboard = dashboardQuery.data;

  const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'resumo', label: 'Resumo', icon: LayoutDashboard },
    { id: 'utilizadores', label: 'Utilizadores', icon: Users },
    { id: 'polos', label: 'Polos comerciais', icon: MapPin },
    { id: 'lojas', label: 'Lojas', icon: StoreIcon },
    { id: 'produtos', label: 'Produtos', icon: Package },
    { id: 'categorias', label: 'Categorias', icon: Tag },
    { id: 'encomendas', label: 'Encomendas', icon: ShoppingCart },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-neutral-900 p-6 text-white">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 font-extrabold">
            {(user?.name ?? 'AD').slice(0, 2).toUpperCase()}
          </span>
          <div>
            <h1 className="text-xl font-extrabold">Administração do Kikis</h1>
            <p className="text-sm text-neutral-300">
              {dashboard ? `${dashboard.users} utilizadores · ${dashboard.stores} lojas · ${dashboard.orders} encomendas` : 'A carregar...'}
            </p>
          </div>
        </div>
      </div>

      <nav className="mt-5 flex gap-1 overflow-x-auto border-b border-neutral-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors',
              tab === t.id ? 'border-primary-600 text-primary-700' : 'border-transparent text-neutral-500 hover:text-neutral-800',
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </nav>

      {dashboardQuery.isError ? (
        <div className="mt-6">
          <ErrorPanel onRetry={() => void dashboardQuery.refetch()} />
        </div>
      ) : (
        <div className="mt-6">
          {tab === 'resumo' && (dashboardQuery.isPending ? (
            <Loading label="A carregar resumo..." />
          ) : dashboard ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: 'Utilizadores', value: String(dashboard.users), icon: Users },
                { label: 'Lojas (pendentes)', value: `${dashboard.stores} (${dashboard.stores_pending})`, icon: StoreIcon },
                { label: 'Encomendas (por processar)', value: `${dashboard.orders} (${dashboard.orders_placed})`, icon: ShoppingCart },
                { label: 'Volume / comissão', value: `${formatPrice(dashboard.gross_volume / 100)} · ${formatPrice(dashboard.commission / 100)}`, icon: DollarSign },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-neutral-200 bg-white p-4">
                  <span className="inline-flex rounded-lg bg-primary-50 p-2 text-primary-700">
                    <s.icon className="h-4 w-4" />
                  </span>
                  <p className="mt-3 text-lg font-extrabold sm:text-2xl">{s.value}</p>
                  <p className="text-xs text-neutral-500">{s.label}</p>
                </div>
              ))}
            </div>
          ) : null)}

          {tab === 'utilizadores' && (usersQuery.isPending ? (
            <Loading label="A carregar utilizadores..." />
          ) : usersQuery.isError ? (
            <ErrorPanel onRetry={() => void usersQuery.refetch()} />
          ) : (usersQuery.data?.length ?? 0) === 0 ? (
            <Empty message="Sem utilizadores registados." />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-160 text-left text-sm">
                  <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Utilizador</th>
                      <th className="px-4 py-3 font-semibold">Papel</th>
                      <th className="px-4 py-3 font-semibold">Registado</th>
                      <th className="px-4 py-3 font-semibold">Estado</th>
                      <th className="px-4 py-3 font-semibold">Acções</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersQuery.data.map((u) => (
                      <tr key={u.public_id} className="border-b border-neutral-100 transition-colors hover:bg-neutral-50">
                        <td className="px-4 py-3">
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-neutral-400">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">{roleLabels[u.role] ?? u.role}</td>
                        <td className="px-4 py-3 text-neutral-500">{formatDate(u.created_at)}</td>
                        <td className="px-4 py-3">
                          <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', userStatusStyles[u.status] ?? 'bg-neutral-100 text-neutral-500')}>
                            {u.status === 'active' ? 'Activo' : 'Suspenso'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => userMutation.mutate({ id: u.public_id, input: { status: u.status === 'active' ? 'blocked' : 'active' } })}
                            disabled={userMutation.isPending}
                            className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 disabled:opacity-60"
                          >
                            {u.status === 'active' ? 'Suspender' : 'Reactivar'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {tab === 'polos' && <AdminHubs />}
          {tab === 'lojas' && <AdminStoreForm />}
          {tab === 'lojas' && (storesQuery.isPending ? (
            <Loading label="A carregar lojas..." />
          ) : storesQuery.isError ? (
            <ErrorPanel onRetry={() => void storesQuery.refetch()} />
          ) : (storesQuery.data?.length ?? 0) === 0 ? (
            <Empty message="Sem lojas registadas." />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-160 text-left text-sm">
                  <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Loja</th>
                      <th className="px-4 py-3 font-semibold">Polo</th>
                      <th className="px-4 py-3 font-semibold">Registada</th>
                      <th className="px-4 py-3 font-semibold">Estado</th>
                      <th className="px-4 py-3 font-semibold">Acções</th>
                    </tr>
                  </thead>
                  <tbody>
                    {storesQuery.data.map((s) => (
                      <tr key={s.public_id} className="border-b border-neutral-100 transition-colors hover:bg-neutral-50">
                        <td className="px-4 py-3">
                          <p className="font-medium">{s.name}</p>
                          <p className="text-xs text-neutral-400">/{s.slug}</p>
                        </td>
                        <td className="px-4 py-3 text-neutral-500">{s.hub?.name ?? 'Sem polo (não vende)'}</td>
                        <td className="px-4 py-3 text-neutral-500">{s.created_at ? formatDate(s.created_at) : '—'}</td>
                        <td className="px-4 py-3">
                          <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', storeStatusStyles[s.status] ?? 'bg-neutral-100 text-neutral-500')}>
                            {storeStatusLabels[s.status] ?? s.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            {s.status !== 'active' && (
                              <button
                                onClick={() => storeMutation.mutate({ id: s.public_id, status: 'active' })}
                                disabled={storeMutation.isPending}
                                className="rounded-full bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
                              >
                                Aprovar
                              </button>
                            )}
                            <button
                              onClick={() => { const email = window.prompt(`Email da conta que vai gerir ${s.name}`)?.trim(); if (email) memberMutation.mutate({ id: s.public_id, email }); }}
                              disabled={memberMutation.isPending}
                              className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 disabled:opacity-60"
                            >
                              Associar vendedor
                            </button>
                            {s.status !== 'suspended' && (
                              <button
                                onClick={() => storeMutation.mutate({ id: s.public_id, status: 'suspended' })}
                                disabled={storeMutation.isPending}
                                className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-error-600 hover:bg-error-50 disabled:opacity-60"
                              >
                                Suspender
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {tab === 'produtos' && (productsQuery.isPending ? (
            <Loading label="A carregar produtos..." />
          ) : productsQuery.isError ? (
            <ErrorPanel onRetry={() => void productsQuery.refetch()} />
          ) : (productsQuery.data?.length ?? 0) === 0 ? (
            <Empty message="Sem produtos no catálogo." />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-160 text-left text-sm">
                  <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Produto</th>
                      <th className="px-4 py-3 font-semibold">Loja</th>
                      <th className="px-4 py-3 font-semibold">Estado</th>
                      <th className="px-4 py-3 font-semibold">Acções</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productsQuery.data.map((p) => (
                      <tr key={p.public_id} className="border-b border-neutral-100 transition-colors hover:bg-neutral-50">
                        <td className="px-4 py-3">
                          <p className="max-w-72 truncate font-medium">{p.name}</p>
                          <p className="text-xs text-neutral-400">{p.category?.name ?? '—'}</p>
                        </td>
                        <td className="px-4 py-3 text-neutral-600">{p.store?.name ?? '—'}</td>
                        <td className="px-4 py-3 capitalize text-neutral-600">{p.status}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => productMutation.mutate({ id: p.public_id, input: { status: p.status === 'active' ? 'archived' : 'active' } })}
                              disabled={productMutation.isPending}
                              className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 disabled:opacity-60"
                            >
                              {p.status === 'active' ? 'Arquivar' : 'Activar'}
                            </button>
                            <button
                              onClick={() => productMutation.mutate({ id: p.public_id, input: { is_featured: !p.is_featured } })}
                              disabled={productMutation.isPending}
                              className={cn('rounded-full border px-3 py-1.5 text-xs font-semibold disabled:opacity-60', p.is_featured ? 'border-accent-200 text-accent-600 hover:bg-accent-50' : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50')}
                            >
                              {p.is_featured ? 'Destacado' : 'Destacar'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {tab === 'categorias' && (categoriesQuery.isPending ? (
            <Loading label="A carregar categorias..." />
          ) : categoriesQuery.isError ? (
            <ErrorPanel onRetry={() => void categoriesQuery.refetch()} />
          ) : (
            <div className="max-w-xl space-y-3">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const input = event.currentTarget.elements.namedItem('name') as HTMLInputElement | null;
                  if (input?.value.trim()) {
                    categoryMutation.mutate({ action: 'create', name: input.value.trim() });
                    input.value = '';
                  }
                }}
                className="flex gap-2"
              >
                <input
                  name="name"
                  placeholder="Nova categoria"
                  className="flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15"
                />
                <button type="submit" disabled={categoryMutation.isPending} className="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
                  Adicionar
                </button>
              </form>
              {(categoriesQuery.data?.length ?? 0) === 0 ? (
                <Empty message="Sem categorias." />
              ) : (
                <ul className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
                  {categoriesQuery.data.map((c) => (
                    <li key={c.slug} className="flex items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3 last:border-b-0">
                      <span className="text-sm font-medium">{c.name}</span>
                      <button
                        onClick={() => categoryMutation.mutate({ action: 'delete', id: c.slug })}
                        disabled={categoryMutation.isPending}
                        className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-error-600 hover:bg-error-50 disabled:opacity-60"
                      >
                        Remover
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {tab === 'encomendas' && (ordersQuery.isPending ? (
            <Loading label="A carregar encomendas..." />
          ) : ordersQuery.isError ? (
            <ErrorPanel onRetry={() => void ordersQuery.refetch()} />
          ) : (ordersQuery.data?.length ?? 0) === 0 ? (
            <Empty message="Sem encomendas registadas." />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-160 text-left text-sm">
                  <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Encomenda</th>
                      <th className="px-4 py-3 font-semibold">Data</th>
                      <th className="px-4 py-3 font-semibold">Total</th>
                      <th className="px-4 py-3 font-semibold">Comissão</th>
                      <th className="px-4 py-3 font-semibold">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordersQuery.data.map((o) => (
                      <tr key={o.public_id} className="border-b border-neutral-100 transition-colors hover:bg-neutral-50">
                        <td className="px-4 py-3 font-semibold">{o.number}</td>
                        <td className="px-4 py-3 text-neutral-500">{formatDate(o.placed_at ?? o.created_at)}</td>
                        <td className="px-4 py-3 font-semibold">{formatPrice(o.total_amount / 100)}</td>
                        <td className="px-4 py-3 text-neutral-600">{o.commission_amount !== null ? formatPrice(o.commission_amount / 100) : '—'}</td>
                        <td className="px-4 py-3 capitalize text-neutral-600">{o.status.replace('_', ' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

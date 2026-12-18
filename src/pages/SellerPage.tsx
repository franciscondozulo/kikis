import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  BarChart3,
  DollarSign,
  LayoutDashboard,
  Loader2,
  Package,
  Plus,
  Star,
  Store as StoreIcon,
  Truck,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { SellerProductForm } from '@/components/SellerProductForm';
import { useRouter } from '@/router';
import { useStore } from '@/store/StoreContext';
import { cn, formatPrice, formatDate } from '@/lib/format';
import {
  adjustSellerStock,
  updateSellerProduct,
  type SellerProduct,
  fetchSellerDashboard,
  fetchSellerOrders,
  fetchSellerProducts,
  fetchSellerStores,
  type SellerOrder,
} from '@/lib/seller-api';
import { StockBadge } from '@/components/shared';

type Tab = 'resumo' | 'produtos' | 'encomendas' | 'loja';

const orderStatusLabels: Record<SellerOrder['status'], string> = {
  pending: 'Pendente',
  picked_up: 'Recolhido',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
};

const orderStatusStyles: Record<SellerOrder['status'], string> = {
  pending: 'bg-accent-50 text-accent-600',
  picked_up: 'bg-primary-50 text-primary-700',
  delivered: 'bg-primary-50 text-primary-700',
  cancelled: 'bg-error-50 text-error-600',
};

export function SellerPage() {
  const { status: authStatus, user } = useAuth();
  const { notify } = useStore();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>('resumo');

  const storesQuery = useQuery({
    queryKey: ['seller-stores'],
    queryFn: fetchSellerStores,
    enabled: authStatus === 'authenticated',
    retry: false,
  });
  const store = storesQuery.data?.[0];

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
          <StoreIcon className="h-9 w-9 text-primary-600" />
        </span>
        <h1 className="text-2xl font-bold">Área do vendedor</h1>
        <p className="max-w-sm text-neutral-500">
          Entra na tua conta para gerir a tua loja, produtos e encomendas.
        </p>
        <a
          href="/login"
          className="mt-2 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
        >
          Entrar
        </a>
      </div>
    );
  }

  if (storesQuery.isPending) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
      </div>
    );
  }

  if (storesQuery.isError || !store) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-24 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent-50">
          <AlertTriangle className="h-9 w-9 text-accent-600" />
        </span>
        <h1 className="text-2xl font-bold">Ainda não tens uma loja</h1>
        <p className="max-w-sm text-neutral-500">
          A venda no Kikis é reservada a lojas de polos comerciais cadastrados e autorizados. A área do vendedor abre quando a tua conta for associada a uma dessas lojas.
        </p>
        <a href="/conta" className="mt-2 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700">
          Voltar à minha conta
        </a>
      </div>
    );
  }

  return (
    <>
      {store.can_sell === false && (
        <p className="mx-auto mt-4 max-w-7xl rounded-xl bg-accent-50 px-4 py-3 text-sm text-accent-600">
          A tua loja ainda não está autorizada a vender: precisa de estar ativa num polo comercial ativo. Até lá podes consultar o painel, mas não criar produtos nem alterar stock.
        </p>
      )}
      <SellerPanel storeId={store.id} userName={user?.name ?? store.name} tab={tab} setTab={setTab} storesError={storesQuery.isError} onRetry={() => void storesQuery.refetch()} queryClient={queryClient} notify={notify} />
    </>
  );
}

function SellerPanel({
  storeId,
  userName,
  tab,
  setTab,
  storesError,
  onRetry,
  queryClient,
  notify,
}: {
  storeId: string;
  userName: string;
  tab: Tab;
  setTab: (tab: Tab) => void;
  storesError: boolean;
  onRetry: () => void;
  queryClient: ReturnType<typeof useQueryClient>;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const dashboardQuery = useQuery({
    queryKey: ['seller-dashboard', storeId],
    queryFn: () => fetchSellerDashboard(storeId),
    retry: false,
  });
  const productsQuery = useQuery({
    queryKey: ['seller-products', storeId],
    queryFn: () => fetchSellerProducts(storeId),
    retry: false,
    enabled: tab === 'produtos',
  });
  const ordersQuery = useQuery({
    queryKey: ['seller-orders', storeId],
    queryFn: () => fetchSellerOrders(storeId),
    retry: false,
    enabled: tab === 'encomendas',
  });

  const invalidate = (key: string) => () => queryClient.invalidateQueries({ queryKey: [key, storeId] });

  const stockMutation = useMutation({
    mutationFn: ({ productId, delta }: { productId: string; delta: number }) =>
      adjustSellerStock(storeId, productId, delta, 'manual'),
    onSuccess: () => {
      notify('Stock actualizado');
      invalidate('seller-products')();
    },
    onError: () => notify('Não foi possível ajustar o stock. Tenta novamente.', 'error'),
  });

  const [editing, setEditing] = useState<SellerProduct | 'new' | null>(null);
  const statusMutation = useMutation({
    mutationFn: ({ productId, status }: { productId: string; status: 'draft' | 'active' }) => updateSellerProduct(storeId, productId, { status }),
    onSuccess: (_, { status }) => { notify(status === 'active' ? 'Produto publicado' : 'Produto passou a rascunho'); invalidate('seller-products')(); },
    onError: () => notify('Não foi possível alterar o estado. Confirma que a loja está autorizada a vender.', 'error'),
  });

  const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'resumo', label: 'Resumo', icon: LayoutDashboard },
    { id: 'produtos', label: 'Produtos', icon: BarChart3 },
    { id: 'encomendas', label: 'Encomendas', icon: Truck },
    { id: 'loja', label: 'A minha loja', icon: StoreIcon },
  ];

  const dashboard = dashboardQuery.data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-neutral-900 p-6 text-white">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 font-extrabold">
            {userName.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <h1 className="text-xl font-extrabold">{dashboard?.store.name ?? 'A minha loja'}</h1>
            <p className="flex items-center gap-1.5 text-sm text-neutral-300">
              <Star className="h-3.5 w-3.5 fill-accent-400 text-accent-400" />
              {dashboard ? `${dashboard.today.orders} encomendas hoje · ${formatPrice(dashboard.today.revenue)}` : 'A carregar resumo...'}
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
              tab === t.id
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-neutral-500 hover:text-neutral-800',
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </nav>

      {storesError || dashboardQuery.isError ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-error-200 bg-error-50/40 py-16 text-center">
          <p className="text-neutral-500">Não foi possível carregar os dados da loja.</p>
          <button
            onClick={onRetry}
            className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          {tab === 'resumo' && (
            <div className="mt-6 space-y-6">
              {dashboardQuery.isPending ? (
                <div className="flex items-center gap-2 py-16 text-sm text-neutral-400">
                  <Loader2 className="h-4 w-4 animate-spin" /> A carregar resumo...
                </div>
              ) : dashboard ? (
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {[
                    { label: 'Encomendas (hoje)', value: String(dashboard.today.orders), icon: Truck },
                    { label: 'Receita (hoje)', value: formatPrice(dashboard.today.revenue), icon: DollarSign },
                    { label: 'Encomendas pendentes', value: String(dashboard.pending), icon: Package },
                    { label: 'Produtos activos', value: String(dashboard.active_products), icon: BarChart3 },
                  ].map((s) => (
                    <div key={s.label} className="rounded-2xl border border-neutral-200 bg-white p-4">
                      <span className="inline-flex rounded-lg bg-primary-50 p-2 text-primary-700">
                        <s.icon className="h-4 w-4" />
                      </span>
                      <p className="mt-3 text-xl font-extrabold sm:text-2xl">{s.value}</p>
                      <p className="text-xs text-neutral-500">{s.label}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )}

          {tab === 'produtos' && (
            <div className="mt-6 flex justify-end">
              <button onClick={() => setEditing('new')} className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700">Novo produto</button>
            </div>
          )}
          {tab === 'produtos' && editing && (
            <SellerProductForm key={editing === 'new' ? 'new' : editing.public_id} storeId={storeId} product={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
          )}
          {tab === 'produtos' && (
            <ProductsTable
              onEdit={setEditing}
              onToggleStatus={(productId, status) => statusMutation.mutate({ productId, status })}
              query={productsQuery}
              onAdjustStock={(productId, delta) => stockMutation.mutate({ productId, delta })}
              busy={stockMutation.isPending}
            />
          )}

          {tab === 'encomendas' && (
            <OrdersTable
              query={ordersQuery}
            />
          )}

          {tab === 'loja' && <StoreInfoCard storeName={dashboard?.store.name ?? ''} storeStatus={dashboard?.store.status ?? ''} />}
        </>
      )}
    </div>
  );
}

function ProductsTable({
  query,
  onAdjustStock,
  busy,
  onEdit,
  onToggleStatus,
}: {
  onEdit: (product: SellerProduct) => void;
  onToggleStatus: (productId: string, status: 'draft' | 'active') => void;
  query: ReturnType<typeof useQuery<Awaited<ReturnType<typeof fetchSellerProducts>>>>;
  onAdjustStock: (productId: string, delta: number) => void;
  busy: boolean;
}) {
  const { navigate } = useRouter();

  if (query.isPending) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-neutral-400">
        <Loader2 className="h-4 w-4 animate-spin" /> A carregar produtos...
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-error-200 bg-error-50/40 py-16 text-center">
        <p className="text-neutral-500">Não foi possível carregar os produtos.</p>
        <button onClick={() => void query.refetch()} className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700">
          Tentar novamente
        </button>
      </div>
    );
  }

  const rows = query.data ?? [];
  if (rows.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-neutral-300 bg-white py-12 text-center text-sm text-neutral-500">
        Ainda não tens produtos nesta loja. Cria o primeiro em “Novo produto”.
      </div>
    );
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Produto</th>
              <th className="px-4 py-3 font-semibold">Preço</th>
              <th className="px-4 py-3 font-semibold">Stock</th>
              <th className="px-4 py-3 font-semibold">Estado</th>
              <th className="px-4 py-3 font-semibold">Ajustar stock</th>
              <th className="px-4 py-3 font-semibold">Acções</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.public_id} className="border-b border-neutral-100 transition-colors hover:bg-neutral-50">
                <td className="px-4 py-3">
                  <button onClick={() => navigate(`/produto/${p.slug}`)} className="max-w-72 truncate text-left font-medium">
                    {p.name}
                  </button>
                </td>
                <td className="px-4 py-3 font-semibold">{formatPrice(p.price_amount / 100)}</td>
                <td className="px-4 py-3"><StockBadge stock={p.stock_total} /></td>
                <td className="px-4 py-3 capitalize text-neutral-600">{p.status}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onAdjustStock(p.public_id, -1)}
                      disabled={busy || p.stock_total === 0}
                      className="h-7 w-7 rounded-lg border border-neutral-200 font-bold text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
                    >
                      −
                    </button>
                    <button
                      onClick={() => onAdjustStock(p.public_id, 1)}
                      disabled={busy}
                      className="h-7 w-7 rounded-lg border border-neutral-200 font-bold text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <button onClick={() => onEdit(p)} className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-50">Editar</button>
                    <button onClick={() => onToggleStatus(p.public_id, p.status === 'active' ? 'draft' : 'active')} className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-neutral-50">
                      {p.status === 'active' ? 'Pausar' : 'Publicar'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrdersTable({
  query,
}: {
  query: ReturnType<typeof useQuery<Awaited<ReturnType<typeof fetchSellerOrders>>>>;
}) {
  if (query.isPending) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-neutral-400">
        <Loader2 className="h-4 w-4 animate-spin" /> A carregar encomendas...
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-error-200 bg-error-50/40 py-16 text-center">
        <p className="text-neutral-500">Não foi possível carregar as encomendas.</p>
        <button onClick={() => void query.refetch()} className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700">
          Tentar novamente
        </button>
      </div>
    );
  }

  const rows = query.data ?? [];
  if (rows.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-neutral-300 bg-white py-12 text-center text-sm text-neutral-500">
        Ainda não recebeste encomendas.
      </div>
    );
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Encomenda</th>
              <th className="px-4 py-3 font-semibold">Data</th>
              <th className="px-4 py-3 font-semibold">Artigos</th>
              <th className="px-4 py-3 font-semibold">Total</th>
              <th className="px-4 py-3 font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => {
              return (
                <tr key={o.public_id} className="border-b border-neutral-100 transition-colors hover:bg-neutral-50">
                  <td className="px-4 py-3 font-semibold">{o.order?.number ?? o.public_id.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-neutral-500">{formatDate(o.created_at)}</td>
                  <td className="px-4 py-3 text-neutral-600">{o.items.reduce((total, item) => total + item.quantity, 0)}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(o.subtotal_amount / 100)}</td>
                  <td className="px-4 py-3">
                    <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', orderStatusStyles[o.status])}>
                      {orderStatusLabels[o.status]}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StoreInfoCard({ storeName, storeStatus }: { storeName: string; storeStatus: string }) {
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="mb-4 text-base font-bold">Informações da loja</h2>
        <dl className="space-y-3 text-sm">
          {[
            ['Nome', storeName],
            ['Estado', storeStatus === 'active' ? 'Activa' : storeStatus === 'pending' ? 'Pendente de aprovação' : 'Suspensa'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-neutral-500">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 rounded-xl bg-neutral-50 p-3 text-xs text-neutral-500">
          A edição dos dados da loja (descrição, telefone, morada de recolha) ficará disponível quando o backend
          indicar os campos editáveis.
        </p>
      </section>
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-primary-950 p-5 text-white">
        <div>
          <h2 className="text-base font-bold">Vender no Kikis</h2>
          <p className="mt-1 text-sm text-neutral-300">
            Gerir produtos, acompanhar encomendas e ajustar o stock da tua loja num só lugar.
          </p>
        </div>
        <Plus className="h-8 w-8 text-primary-300" />
      </section>
    </div>
  );
}

import { Heart, Loader2, MapPin, Package, Settings, ShoppingBag, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { useStore } from '@/store/StoreContext';
import { useAuth } from '@/lib/auth';
import { AccountDetails } from '@/components/AccountDetails';
import { useAddresses, useOrders } from '@/lib/query-hooks';
import { useProductsBySlugs } from '@/hooks/useProductsBySlugs';
import { useRouter } from '@/router';
import { ProductCard, ProductCardSkeleton } from '@/components/ProductCard';
import { cn, formatDate, formatPrice } from '@/lib/format';

const statusStyles: Record<string, string> = {
  Entregue: 'bg-primary-50 text-primary-700',
  Enviado: 'bg-accent-50 text-accent-600',
  'Em processamento': 'bg-neutral-100 text-neutral-600',
  Cancelado: 'bg-error-50 text-error-600',
};

export function AccountShell({ section, children }: { section: string; children: ReactNode }) {
  const { navigate } = useRouter();
  const { user } = useAuth();
  const nav = [
    { id: 'perfil', label: 'Perfil', icon: User, to: '/conta' },
    { id: 'encomendas', label: 'Encomendas', icon: Package, to: '/conta/encomendas' },
    { id: 'favoritos', label: 'Lista de desejos', icon: Heart, to: '/conta/favoritos' },
    { id: 'definicoes', label: 'Definições', icon: Settings, to: '/conta/definicoes' },
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid items-start gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="rounded-2xl border border-neutral-200 bg-white p-4 lg:sticky lg:top-32">
          <div className="flex items-center gap-3 border-b border-neutral-100 pb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-50 text-lg font-bold text-primary-700">
              {(user?.name ?? 'K').slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user?.name ?? 'Visitante'}</p>
              <p className="truncate text-xs text-neutral-400">{user?.email ?? ''}</p>
            </div>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col">
            {nav.map((n) => (
              <button
                key={n.id}
                onClick={() => navigate(n.to)}
                className={cn(
                  'flex shrink-0 items-center gap-2.5 rounded-lg px-4 py-2 text-sm transition-colors',
                  section === n.id
                    ? 'bg-primary-50 font-semibold text-primary-700'
                    : 'text-neutral-600 hover:bg-neutral-50',
                )}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </button>
            ))}
          </nav>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

function LoginRequired() {
  const { navigate } = useRouter();
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center">
      <User className="h-10 w-10 text-neutral-300" />
      <p className="text-neutral-500">Entra na tua conta para ver esta secção.</p>
      <button
        onClick={() => navigate('/login')}
        className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700"
      >
        Entrar
      </button>
    </div>
  );
}

export function AccountPage() {
  const { user, status } = useAuth();
  const { wishlist } = useStore();
  const { data: orders, isPending: loadingOrders } = useOrders(status === 'authenticated');
  const { data: addresses, isPending: loadingAddresses } = useAddresses(status === 'authenticated');
  const { navigate } = useRouter();

  if (status === 'loading') {
    return (
      <AccountShell section="perfil">
        <div className="flex justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
        </div>
      </AccountShell>
    );
  }

  if (status === 'guest') {
    return (
      <AccountShell section="perfil">
        <LoginRequired />
      </AccountShell>
    );
  }

  const orderList = orders?.data ?? [];
  const delivered = orderList.filter((o) => o.status === 'Entregue').length;

  return (
    <AccountShell section="perfil">
      <h1 className="mb-5 text-2xl font-bold">Visão geral</h1>
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Encomendas', value: orderList.length, icon: ShoppingBag },
          { label: 'Entregues', value: delivered, icon: Package },
          { label: 'Favoritos', value: wishlist.length, icon: Heart },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-neutral-200 bg-white p-4">
            <s.icon className="h-5 w-5 text-primary-600" />
            <p className="mt-2 text-2xl font-extrabold">{s.value}</p>
            <p className="text-xs text-neutral-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
            <User className="h-4 w-4 text-primary-600" /> Dados pessoais
            <button onClick={() => navigate('/conta/definicoes')} className="ml-auto text-sm font-semibold text-primary-700 hover:underline">
              {user?.email_verified ? 'Editar' : 'Editar e confirmar email'}
            </button>
          </h2>
          <dl className="space-y-2 text-sm">
            {[
              ['Nome', user?.name ?? ''],
              ['Email', user?.email ?? ''],
              ['Telefone', user?.phone ?? ''],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-neutral-500">{k}</dt>
                <dd className="font-medium">{v || '—'}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
            <MapPin className="h-4 w-4 text-primary-600" /> Endereços
          </h2>
          {loadingAddresses ? (
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <Loader2 className="h-4 w-4 animate-spin" /> A carregar...
            </div>
          ) : (addresses ?? []).length === 0 ? (
            <p className="text-sm text-neutral-500">Ainda não tens moradas guardadas.</p>
          ) : (
            <div className="space-y-2.5">
              {(addresses ?? []).map((a) => (
                <div key={a.id} className="rounded-xl border border-neutral-200 p-3 text-sm">
                  <p className="font-semibold">
                    {a.recipient_name}
                    {a.is_default && <span className="ml-2 rounded bg-primary-50 px-1.5 py-0.5 text-[10px] font-semibold text-primary-700">Predefinido</span>}
                  </p>
                  <p className="text-xs text-neutral-500">{a.street}, {a.municipality}</p>
                  <p className="text-xs text-neutral-400">{a.province.name}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {loadingOrders ? (
        <div className="mt-6 flex items-center gap-2 text-sm text-neutral-400">
          <Loader2 className="h-4 w-4 animate-spin" /> A carregar encomendas...
        </div>
      ) : orderList.length > 0 && (
        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">Encomendas recentes</h2>
            <button onClick={() => navigate('/conta/encomendas')} className="text-sm font-semibold text-primary-700 hover:underline">
              Ver todas
            </button>
          </div>
          <div className="space-y-3">
            {orderList.slice(0, 3).map((o) => (
              <article key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
                <div>
                  <p className="text-sm font-bold">{o.id}</p>
                  <p className="text-xs text-neutral-400">{formatDate(o.date)} · {o.items.length} artigos</p>
                </div>
                <span className={cn('rounded-full px-4 py-1 text-xs font-semibold', statusStyles[o.status])}>{o.status}</span>
                <span className="text-sm font-bold text-primary-700">{formatPrice(o.total)}</span>
              </article>
            ))}
          </div>
        </section>
      )}
    </AccountShell>
  );
}

export function AccountOrdersPage() {
  const { status } = useAuth();
  const { data, isPending, isError, refetch } = useOrders(status === 'authenticated');
  const { navigate } = useRouter();

  if (status === 'guest') {
    return (
      <AccountShell section="encomendas">
        <LoginRequired />
      </AccountShell>
    );
  }

  const orders = data?.data ?? [];

  return (
    <AccountShell section="encomendas">
      <h1 className="mb-5 text-2xl font-bold">As minhas encomendas</h1>
      {isError ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-error-200 bg-error-50/40 py-16 text-center">
          <p className="text-neutral-500">Não foi possível carregar as encomendas.</p>
          <button
            onClick={() => void refetch()}
            className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Tentar novamente
          </button>
        </div>
      ) : isPending ? (
        <div className="flex items-center gap-2 py-16 text-sm text-neutral-400">
          <Loader2 className="h-4 w-4 animate-spin" /> A carregar...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center">
          <p className="text-neutral-500">Ainda não fizeste nenhuma encomenda.</p>
          <button
            onClick={() => navigate('/produtos')}
            className="mt-3 rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Explorar produtos
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <article key={o.id} className="rounded-2xl border border-neutral-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                <div>
                  <p className="text-sm font-bold">{o.id}</p>
                  <p className="text-xs text-neutral-400">{formatDate(o.date)}</p>
                </div>
                <span className={cn('rounded-full px-4 py-1 text-xs font-semibold', statusStyles[o.status])}>
                  {o.status}
                </span>
              </div>
              {o.deliveryCode && (
                <div className="mt-3 rounded-xl border border-dashed border-primary-600 bg-primary-50/50 p-3">
                  <p className="text-xs text-neutral-500">Código de entrega da encomenda <strong>{o.id}</strong></p>
                  <p className="font-mono text-2xl font-bold tracking-widest text-primary-700">{o.deliveryCode}</p>
                  <p className="text-xs text-neutral-500">Dá-o ao entregador só depois de receberes os produtos.</p>
                </div>
              )}
              <ul className="flex flex-wrap gap-3 py-3">
                {o.items.map((it) => (
                  <li key={`${it.productId}-${it.name ?? ''}`} className="flex items-center gap-2.5">
                    {it.name ? (
                      <span>
                        <span className="block max-w-48 truncate text-xs font-medium">{it.name}</span>
                        <span className="text-xs text-neutral-400">x{it.quantity} · {formatPrice(it.price)}</span>
                      </span>
                    ) : (
                      <span className="text-xs text-neutral-400">{it.productId} × {it.quantity}</span>
                    )}
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between border-t border-neutral-100 pt-3">
                <span className="text-sm">
                  Total: <strong className="text-primary-700">{formatPrice(o.total)}</strong>
                </span>
                <button
                  onClick={() => navigate('/produtos')}
                  className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-50"
                >
                  Voltar a comprar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </AccountShell>
  );
}

export function AccountWishlistPage() {
  const { wishlist } = useStore();
  const { bySlug, loading } = useProductsBySlugs(wishlist);

  return (
    <AccountShell section="favoritos">
      <h1 className="mb-5 text-2xl font-bold">Lista de desejos</h1>
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {wishlist.slice(0, 8).map((slug) => (
            <ProductCardSkeleton key={slug} />
          ))}
        </div>
      ) : wishlist.length === 0 || Object.keys(bySlug).length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center">
          <Heart className="h-10 w-10 text-neutral-300" />
          <p className="text-neutral-500">Ainda não adicionaste produtos aos favoritos.</p>
          <p className="max-w-xs text-xs text-neutral-400">
            Toca no ícone de coração em qualquer produto para o guardar aqui.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {wishlist.filter((slug) => bySlug[slug]).map((slug) => (
            <ProductCard key={slug} product={bySlug[slug]} />
          ))}
        </div>
      )}
    </AccountShell>
  );
}

export function AccountSettingsPage() {
  const { notify } = useStore();
  return (
    <AccountShell section="definicoes">
      <h1 className="mb-5 text-2xl font-bold">Definições da conta</h1>
      <div className="space-y-3">
        <AccountDetails />
        {[
          ['Notificações por email', 'Receber novidades e promoções'],
          ['Notificações de encomenda', 'Atualizações de estado e entrega'],
          ['Newsletter semanal', 'Os melhores produtos da semana'],
        ].map(([title, desc]) => (
          <label key={title} className="flex cursor-pointer items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4">
            <span>
              <span className="block text-sm font-semibold">{title}</span>
              <span className="text-xs text-neutral-500">{desc}</span>
            </span>
            <input
              type="checkbox"
              defaultChecked
              onChange={(e) => notify(`${title}: ${e.target.checked ? 'ativado' : 'desativado'}`, 'info')}
              className="h-5 w-5 accent-primary-600"
            />
          </label>
        ))}
        <div className="rounded-2xl border border-error-100 bg-error-50 p-4">
          <h3 className="text-sm font-bold text-error-700">Zona de perigo</h3>
          <p className="mt-1 text-xs text-neutral-600">
            A eliminação da conta será suportada numa fase futura.
          </p>
        </div>
      </div>
    </AccountShell>
  );
}

import { Heart, MapPin, Package, Settings, ShoppingBag, Star, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { demoAddresses, products } from '@/data/catalog';
import { useStore } from '@/store/StoreContext';
import { useRouter } from '@/router';import { ProductCard } from '@/components/ProductCard';
import { cn, formatDate, formatPrice } from '@/lib/format';

const statusStyles: Record<string, string> = {
  Entregue: 'bg-primary-50 text-primary-700',
  Enviado: 'bg-accent-50 text-accent-600',
  'Em processamento': 'bg-neutral-100 text-neutral-600',
  Cancelado: 'bg-error-50 text-error-600',
};

export function AccountShell({ section, children }: { section: string; children: ReactNode }) {
  const { navigate } = useRouter();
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
              MF
            </span>
            <div>
              <p className="text-sm font-bold">Maria Ferreira</p>
              <p className="text-xs text-neutral-400">Cliente desde 2024</p>
            </div>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col">
            {nav.map((n) => (
              <button
                key={n.id}
                onClick={() => navigate(n.to)}
                className={cn(
                  'flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors',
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

export function AccountPage() {
  const { orders, wishlist } = useStore();
  const delivered = orders.filter((o) => o.status === 'Entregue').length;
  return (
    <AccountShell section="perfil">
      <h1 className="mb-5 text-2xl font-bold">Visão geral</h1>
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Encomendas', value: orders.length, icon: ShoppingBag },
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
          </h2>
          <dl className="space-y-2 text-sm">
            {[
              ['Nome', 'Maria Ferreira'],
              ['Email', 'maria.silva@email.pt'],
              ['Telefone', '+351 912 345 678'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-neutral-500">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
            <MapPin className="h-4 w-4 text-primary-600" /> Endereços
          </h2>
          <div className="space-y-2.5">
            {demoAddresses.map((a) => (
              <div key={a.id} className="rounded-xl border border-neutral-200 p-3 text-sm">
                <p className="font-semibold">
                  {a.label}
                  {a.isDefault && <span className="ml-2 rounded bg-primary-50 px-1.5 py-0.5 text-[10px] font-semibold text-primary-700">Predefinido</span>}
                </p>
                <p className="text-xs text-neutral-500">{a.line}, {a.city}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AccountShell>
  );
}

export function AccountOrdersPage() {
  const { orders } = useStore();
  const { navigate } = useRouter();
  return (
    <AccountShell section="encomendas">
      <h1 className="mb-5 text-2xl font-bold">As minhas encomendas</h1>
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center">
          <p className="text-neutral-500">Ainda não fizeste nenhuma encomenda.</p>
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
                <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', statusStyles[o.status])}>
                  {o.status}
                </span>
              </div>
              <ul className="flex flex-wrap gap-3 py-3">
                {o.items.map((it) => {
                  const p = products.find((pr) => pr.id === it.productId);
                  if (!p) return null;
                  return (
                    <li key={it.productId} className="flex items-center gap-2.5">
                      <img src={p.images[0]} alt="" className="h-11 w-11 rounded-lg object-cover" />
                      <span>
                        <span className="block max-w-48 truncate text-xs font-medium">{p.name}</span>
                        <span className="text-[11px] text-neutral-400">x{it.quantity} · {formatPrice(it.price)}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="flex items-center justify-between border-t border-neutral-100 pt-3">
                <span className="text-sm">
                  Total: <strong className="text-primary-700">{formatPrice(o.total)}</strong>
                </span>
                <button
                  onClick={() => navigate('/produtos')}
                  className="rounded-full border border-neutral-200 px-4 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-50"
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
  const wished = products.filter((p) => wishlist.includes(p.id));
  return (
    <AccountShell section="favoritos">
      <h1 className="mb-5 text-2xl font-bold">Lista de desejos</h1>
      {wished.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center">
          <Heart className="h-10 w-10 text-neutral-300" />
          <p className="text-neutral-500">Ainda não adicionaste produtos aos favoritos.</p>
          <p className="max-w-xs text-xs text-neutral-400">
            Toca no ícone de coração em qualquer produto para o guardar aqui.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {wished.map((p) => (
            <ProductCard key={p.id} product={p} />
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
            A eliminação da conta será suportada na fase de autenticação real.
          </p>
        </div>
      </div>
    </AccountShell>
  );
}

export function AccountReviewsPage() {
  const { navigate } = useRouter();
  return (
    <AccountShell section="perfil">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center">
        <Star className="h-10 w-10 text-neutral-300" />
        <p className="text-neutral-500">As avaliações realizadas aparecerão aqui após entregas confirmadas.</p>
        <button
          onClick={() => navigate('/conta')}
          className="mt-1 rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white"
        >
          Voltar ao perfil
        </button>
      </div>
    </AccountShell>
  );
}

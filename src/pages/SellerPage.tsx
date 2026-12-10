import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  DollarSign,
  LayoutDashboard,
  Plus,
  Star,
  Store as StoreIcon,
  Truck,
  TrendingUp,
} from 'lucide-react';
import { products } from '@/data/catalog';
import { useStore } from '@/store/StoreContext';
import { useRouter } from '@/router';
import { cn, formatCompact, formatDate, formatPrice } from '@/lib/format';
import { StockBadge } from '@/components/shared';

type Tab = 'resumo' | 'produtos' | 'encomendas' | 'loja';

const sellerProducts = products.filter((p) => p.sellerId === 's1');
const revenue = 12480.4;
const revenueChange = '+12,4%';

const sellerOrders = [
  { id: 'SG-2026-1098', client: 'João P.', date: '2026-12-04', total: 534.8, status: 'Enviado', items: 2 },
  { id: 'SG-2026-1091', client: 'Rita G.', date: '2026-12-02', total: 89.9, status: 'Entregue', items: 1 },
  { id: 'SG-2026-1085', client: 'Marcos T.', date: '2026-11-30', total: 34.9, status: 'Entregue', items: 1 },
  { id: 'SG-2026-1079', client: 'Cláudia R.', date: '2026-11-27', total: 384.0, status: 'Cancelado', items: 1 },
  { id: 'SG-2026-1071', client: 'Ana S.', date: '2026-11-24', total: 179.8, status: 'Entregue', items: 2 },
];

const orderStatusStyles: Record<string, string> = {
  Enviado: 'bg-accent-50 text-accent-600',
  Entregue: 'bg-primary-50 text-primary-700',
  Cancelado: 'bg-error-50 text-error-600',
};

export function SellerPage() {
  const [tab, setTab] = useState<Tab>('resumo');
  const { notify } = useStore();
  const { navigate } = useRouter();

  const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'resumo', label: 'Resumo', icon: LayoutDashboard },
    { id: 'produtos', label: 'Produtos', icon: BarChart3 },
    { id: 'encomendas', label: 'Encomendas', icon: Truck },
    { id: 'loja', label: 'A minha loja', icon: StoreIcon },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-neutral-900 p-6 text-white">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 font-extrabold">
            TP
          </span>
          <div>
            <h1 className="text-xl font-extrabold">TechPrime Store</h1>
            <p className="flex items-center gap-1.5 text-sm text-neutral-300">
              <Star className="h-3.5 w-3.5 fill-accent-400 text-accent-400" /> 4,8 · 12.480 seguidores · Desde 2021
            </p>
          </div>
        </div>
        <button
          onClick={() => notify('Publicação de produtos disponível após ativação do backend — demonstração', 'info')}
          className="flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-primary-500"
        >
          <Plus className="h-4 w-4" /> Publicar produto
        </button>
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

      {tab === 'resumo' && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: 'Vendas (mês)', value: formatPrice(revenue), change: revenueChange, icon: DollarSign, up: true },
              { label: 'Encomendas', value: '146', change: '+8,1%', icon: Truck, up: true },
              { label: 'Produtos ativos', value: String(sellerProducts.length), change: '+1', icon: BarChart3, up: true },
              { label: 'Avaliação média', value: '4,8', change: '+0,1', icon: Star, up: true },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-neutral-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-primary-50 p-2 text-primary-700">
                    <s.icon className="h-4 w-4" />
                  </span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-primary-700">
                    <TrendingUp className="h-3 w-3" /> {s.change}
                  </span>
                </div>
                <p className="mt-3 text-xl font-extrabold sm:text-2xl">{s.value}</p>
                <p className="text-xs text-neutral-500">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-neutral-200 bg-white p-5">
              <h2 className="text-base font-bold">Vendas dos últimos 7 dias</h2>
              <div className="mt-4 flex h-40 items-end gap-2">
                {[35, 55, 40, 70, 62, 90, 78].map((h, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                    <div
                      className="w-full rounded-t-md bg-primary-600/90 transition-all hover:bg-primary-500"
                      style={{ height: `${h}%` }}
                    />
                    <span className="text-[10px] text-neutral-400">
                      {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'][i]}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-neutral-200 bg-white p-5">
              <h2 className="mb-3 text-base font-bold">Produtos mais vendidos</h2>
              <ul className="space-y-2.5">
                {sellerProducts.slice(0, 4).map((p, i) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <span className="text-sm font-bold text-neutral-300">#{i + 1}</span>
                    <img src={p.images[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{p.name}</span>
                      <span className="text-xs text-neutral-400">{formatCompact(p.sold)} vendidos</span>
                    </span>
                    <span className="text-sm font-bold">{formatPrice(p.price)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {tab === 'produtos' && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-160 text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Produto</th>
                  <th className="px-4 py-3 font-semibold">Preço</th>
                  <th className="px-4 py-3 font-semibold">Vendidos</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Avaliação</th>
                </tr>
              </thead>
              <tbody>
                {sellerProducts.map((p) => (
                  <tr key={p.id} className="border-b border-neutral-100 transition-colors hover:bg-neutral-50">
                    <td className="px-4 py-3">
                      <button onClick={() => navigate(`/produto/${p.id}`)} className="flex items-center gap-3 text-left">
                        <img src={p.images[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />
                        <span className="max-w-72 truncate font-medium">{p.name}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3 text-neutral-600">{formatCompact(p.sold)}</td>
                    <td className="px-4 py-3"><StockBadge stock={p.stock} /></td>
                    <td className="px-4 py-3">{p.rating.toFixed(1)} ★</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'encomendas' && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-160 text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Encomenda</th>
                  <th className="px-4 py-3 font-semibold">Cliente</th>
                  <th className="px-4 py-3 font-semibold">Data</th>
                  <th className="px-4 py-3 font-semibold">Artigos</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody>
                {sellerOrders.map((o) => (
                  <tr key={o.id} className="border-b border-neutral-100 transition-colors hover:bg-neutral-50">
                    <td className="px-4 py-3 font-semibold">{o.id}</td>
                    <td className="px-4 py-3">{o.client}</td>
                    <td className="px-4 py-3 text-neutral-500">{formatDate(o.date)}</td>
                    <td className="px-4 py-3 text-neutral-600">{o.items}</td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(o.total)}</td>
                    <td className="px-4 py-3">
                      <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', orderStatusStyles[o.status])}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'loja' && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h2 className="mb-4 text-base font-bold">Informações da loja</h2>
            <dl className="space-y-3 text-sm">
              {[
                ['Nome', 'TechPrime Store'],
                ['Localização', 'Lisboa, Portugal'],
                ['Membro desde', '2021'],
                ['Seguidores', '12.480'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-neutral-500">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-primary-950 p-5 text-white">
            <div>
              <h2 className="text-base font-bold">Desempenho da loja</h2>
              <p className="mt-1 text-sm text-neutral-300">
                A tua loja está entre as 10% melhores do marketplace em tempo de resposta e satisfação.
              </p>
            </div>
            <div className="grid w-full grid-cols-3 gap-3 text-center">
              {[
                ['96%', 'Resposta'],
                ['4,8', 'Avaliação'],
                ['98%', 'Entregas a tempo'],
              ].map(([v, l]) => (
                <div key={l} className="rounded-xl bg-white/10 p-3">
                  <p className="text-lg font-extrabold">{v}</p>
                  <p className="text-[11px] text-neutral-300">{l}</p>
                </div>
              ))}
            </div>
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1.5 text-sm font-semibold text-primary-300"
            >
              Ver a loja no marketplace <ArrowRight className="h-4 w-4" />
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

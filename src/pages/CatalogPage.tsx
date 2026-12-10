import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { categories, products, sellers } from '@/data/catalog';
import type { Product } from '@/types';
import { ProductCard, ProductCardSkeleton } from '@/components/ProductCard';
import { useRouter } from '@/router';
import { cn, formatPrice } from '@/lib/format';

type SortKey = 'relevancia' | 'popular' | 'recentes' | 'preco_asc' | 'preco_desc' | 'avaliacao' | 'desconto';

const sortLabels: Record<SortKey, string> = {
  relevancia: 'Mais relevantes',
  popular: 'Mais vendidos',
  recentes: 'Mais recentes',
  preco_asc: 'Menor preço',
  preco_desc: 'Maior preço',
  avaliacao: 'Melhor avaliados',
  desconto: 'Maior desconto',
};

const MAX_PRICE = 500;

export function CatalogPage({ query }: { query: string }) {
  const { path, navigate } = useRouter();

  const params = useMemo(() => new URLSearchParams(path.split('?')[1] ?? ''), [path]);
  const initialCat = params.get('cat') ?? '';
  const initialQ = params.get('q') ?? '';

  const [cat, setCat] = useState(initialCat);
  const [q, setQ] = useState(initialQ);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState<SortKey>('relevancia');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCat(initialCat);
    setQ(initialQ);
  }, [initialCat, initialQ]);

  useEffect(() => {
    setLoading(true);
    const t = window.setTimeout(() => setLoading(false), 350);
    return () => window.clearTimeout(t);
  }, [cat, q, maxPrice, minRating, sort]);

  const filtered = useMemo(() => {
    let list: Product[] = [...products];
    if (cat) list = list.filter((p) => p.categoryId === cat);
    if (q) {
      const needle = q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          p.description.toLowerCase().includes(needle) ||
          sellers.find((s) => s.id === p.sellerId)?.name.toLowerCase().includes(needle),
      );
    }
    list = list.filter((p) => p.price <= maxPrice && p.rating >= minRating);
    switch (sort) {
      case 'popular':
        list.sort((a, b) => b.sold - a.sold);
        break;
      case 'recentes':
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case 'preco_asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'preco_desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'avaliacao':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'desconto':
        list.sort(
          (a, b) =>
            (b.oldPrice ? (b.oldPrice - b.price) / b.oldPrice : 0) -
            (a.oldPrice ? (a.oldPrice - a.price) / a.oldPrice : 0),
        );
        break;
      default:
        break;
    }
    return list;
  }, [cat, q, maxPrice, minRating, sort]);

  const activeCat = categories.find((c) => c.id === cat);
  const hasFilters = cat || q || maxPrice < MAX_PRICE || minRating > 0;

  const clearFilters = () => {
    setCat('');
    setQ('');
    setMaxPrice(MAX_PRICE);
    setMinRating(0);
    if (path.includes('?')) navigate(path.split('?')[0]);
  };

  const filterPanel = (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="mb-2.5 text-sm font-bold text-neutral-900">Categoria</h3>
        <div className="flex flex-col gap-1">
          <button
            onClick={() => setCat('')}
            className={cn(
              'rounded-lg px-3 py-1.5 text-left text-sm transition-colors',
              !cat ? 'bg-primary-50 font-semibold text-primary-700' : 'text-neutral-600 hover:bg-neutral-100',
            )}
          >
            Todas as categorias
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-left text-sm transition-colors',
                cat === c.id
                  ? 'bg-primary-50 font-semibold text-primary-700'
                  : 'text-neutral-600 hover:bg-neutral-100',
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2.5 text-sm font-bold text-neutral-900">Preço até {formatPrice(maxPrice)}</h3>
        <input
          type="range"
          min={10}
          max={MAX_PRICE}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-primary-600"
        />
        <div className="mt-1 flex justify-between text-xs text-neutral-400">
          <span>10 €</span>
          <span>{formatPrice(MAX_PRICE)}+</span>
        </div>
      </div>

      <div>
        <h3 className="mb-2.5 text-sm font-bold text-neutral-900">Avaliação</h3>
        <div className="flex flex-col gap-1">
          {[4.5, 4.0, 3.5, 0].map((r) => (
            <button
              key={r}
              onClick={() => setMinRating(r)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-left text-sm transition-colors',
                minRating === r
                  ? 'bg-primary-50 font-semibold text-primary-700'
                  : 'text-neutral-600 hover:bg-neutral-100',
              )}
            >
              {r === 0 ? 'Todas as avaliações' : `${r} estrelas ou mais`}
            </button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button
          onClick={clearFilters}
          className="rounded-lg border border-neutral-200 py-2 text-sm font-semibold text-neutral-600 transition-colors hover:bg-neutral-100"
        >
          Limpar filtros
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5">
        <p className="text-sm text-neutral-500">
          {activeCat ? activeCat.name : q ? `Resultados para "${q}"` : 'Todos os produtos'} ·{' '}
          <span className="font-semibold text-neutral-800">{filtered.length} produtos</span>
        </p>
        {q && (
          <h1 className="mt-1 text-xl font-bold">
            Resultados para <span className="text-primary-700">“{q}”</span>
          </h1>
        )}
      </div>

      <div className="flex gap-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-32">{filterPanel}</div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between gap-3">
            <button
              onClick={() => setFiltersOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-semibold text-neutral-700 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filtros
              {hasFilters && <span className="h-2 w-2 rounded-full bg-primary-600" />}
            </button>
            <div className="relative ml-auto">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="appearance-none rounded-lg border border-neutral-200 bg-white py-2 pl-3.5 pr-9 text-sm font-medium text-neutral-700 outline-none focus:border-primary-500"
              >
                {(Object.keys(sortLabels) as SortKey[]).map((k) => (
                  <option key={k} value={k}>
                    {sortLabels[k]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white py-20 text-center">
              <span className="text-4xl">🔍</span>
              <h3 className="text-lg font-bold">Nenhum produto encontrado</h3>
              <p className="max-w-xs text-sm text-neutral-500">
                Tenta ajustar os filtros ou pesquisar por outro termo.
              </p>
              <button
                onClick={clearFilters}
                className="mt-1 rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-neutral-900/40" onClick={() => setFiltersOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] animate-fade-in overflow-y-auto rounded-t-2xl bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filtros</h2>
              <button onClick={() => setFiltersOpen(false)} aria-label="Fechar" className="rounded-full p-2 hover:bg-neutral-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
            <button
              onClick={() => setFiltersOpen(false)}
              className="mt-5 w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white"
            >
              Ver {filtered.length} produtos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

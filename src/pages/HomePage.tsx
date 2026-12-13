import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Timer } from 'lucide-react';
import { useProducts, useCategories, toProduct, type ApiProduct } from '@/lib/catalog-api';
import { ProductCard, ProductCardSkeleton } from '@/components/ProductCard';
import { useRouter } from '@/router';
import { cn, formatPrice } from '@/lib/format';

const banners = [
  {
    kicker: 'Campanha de Inverno',
    title: 'Até 40% de desconto em eletrónica',
    text: 'Smartphones, auscultadores e gadgets das melhores marcas.',
    cta: 'Ver ofertas',
    href: '/produtos?on_sale=1',
    image:
      'https://images.pexels.com/photos/7989740/pexels-photo-7989740.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    kicker: 'Novas tendências',
    title: 'Moda que acompanha o teu ritmo',
    text: 'Peças selecionadas das melhores lojas do país.',
    cta: 'Explorar moda',
    href: '/produtos',
    image:
      'https://images.pexels.com/photos/19952453/pexels-photo-19952453.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    kicker: 'Casa renovada',
    title: 'Renova a tua casa este mês',
    text: 'Decoração, iluminação e cozinha com portes grátis.',
    cta: 'Ver casa & decoração',
    href: '/produtos',
    image:
      'https://images.pexels.com/photos/40493746/pexels-photo-40493746.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
];

function Hero() {
  const [index, setIndex] = useState(0);
  const { navigate } = useRouter();

  useEffect(() => {
    const t = window.setInterval(() => setIndex((i) => (i + 1) % banners.length), 6000);
    return () => window.clearInterval(t);
  }, []);

  const banner = banners[index];

  return (
    <section className="relative overflow-hidden rounded-2xl bg-neutral-900 text-white">
      <img
        key={banner.image}
        src={banner.image}
        alt=""
        className="absolute inset-0 h-full w-full animate-fade-in object-cover opacity-40"
      />
      <div className="relative flex min-h-[300px] flex-col justify-center gap-4 bg-gradient-to-r from-neutral-900/85 via-neutral-900/60 to-transparent p-6 sm:min-h-[380px] sm:p-10 lg:p-14">
        <span className="w-fit rounded-full bg-accent-500/90 px-3 py-1 text-xs font-bold uppercase tracking-wide">
          {banner.kicker}
        </span>
        <h1 className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{banner.title}</h1>
        <p className="max-w-md text-sm text-neutral-200 sm:text-base">{banner.text}</p>
        <button
          onClick={() => navigate(banner.href)}
          className="group mt-2 flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 transition-all hover:gap-3 hover:bg-primary-50"
        >
          {banner.cta}
          <ArrowRight className="h-4 w-4" />
        </button>
        <div className="absolute bottom-5 right-6 flex gap-1.5">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Banner ${i + 1}`}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === index ? 'w-6 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80',
              )}
            />
          ))}
        </div>
        <div className="absolute right-6 top-5 hidden items-center gap-1 sm:flex">
          <button
            onClick={() => setIndex((index - 1 + banners.length) % banners.length)}
            className="rounded-full bg-white/15 p-2 backdrop-blur transition-colors hover:bg-white/30"
            aria-label="Anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setIndex((index + 1) % banners.length)}
            className="rounded-full bg-white/15 p-2 backdrop-blur transition-colors hover:bg-white/30"
            aria-label="Seguinte"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

function Shelf({
  title,
  subtitle,
  products,
  loading,
  action,
  grid,
}: {
  title: string;
  subtitle?: string;
  products: ReturnType<typeof toProduct>[];
  loading: boolean;
  action?: { label: string; onClick: () => void };
  grid?: string;
}) {
  if (!loading && products.length === 0) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-neutral-500">{subtitle}</p>}
        </div>
        {action && (
          <button
            onClick={action.onClick}
            className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-700 transition-colors hover:text-primary-600"
          >
            {action.label}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
      {loading ? (
        <div className={grid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className={grid}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}

function FlashDeal() {
  const { navigate } = useRouter();
  const { data } = useProducts({ onSale: true, perPage: 24 });
  const deals = useMemo(() => (data?.data ?? []).map(toProduct), [data]);
  const deal = deals.find((p) => p.oldPrice);

  if (!deal) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between gap-3 bg-error-500 px-5 py-3">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white">
          <Timer className="h-4 w-4" /> Oferta relâmpago
        </h2>
      </div>
      <div className="flex cursor-pointer items-center gap-5 p-5" onClick={() => navigate(`/produto/${deal.id}`)}>
        <img
          src={deal.images[0]}
          alt={deal.name}
          className="h-28 w-28 shrink-0 rounded-xl object-cover sm:h-36 sm:w-36"
        />
        <div className="min-w-0">
          <p className="line-clamp-2 font-semibold text-neutral-900">{deal.name}</p>
          <p className="mt-1 text-xs text-neutral-500">{deal.sellerName}</p>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <span className="text-2xl font-extrabold text-error-600">{formatPrice(deal.price)}</span>
            {deal.oldPrice && (
              <span className="text-sm text-neutral-400 line-through">{formatPrice(deal.oldPrice)}</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  const { navigate } = useRouter();
  const { data: apiCategories } = useCategories();
  const categories = apiCategories ?? [];

  const bestSellers = useProducts({ sort: 'popular', perPage: 6 });
  const newest = useProducts({ sort: 'newest', perPage: 6 });
  const deals = useProducts({ onSale: true, perPage: 6 });
  const recommended = useProducts({ sort: 'rating', perPage: 6 });

  const map = (q: { data?: { data: ApiProduct[] } }) => (q.data?.data ?? []).map(toProduct);
  const grid = 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 sm:gap-4';

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-6 sm:space-y-12">
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Hero />
        <div className="grid gap-4">
          <FlashDeal />
          <div className="grid grid-cols-2 gap-4">
            {categories.slice(0, 4).map((c) => (
              <button
                key={c.slug}
                onClick={() => navigate(`/produtos?cat=${c.slug}`)}
                className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-sm font-bold text-primary-700">
                  {c.name.charAt(0)}
                </span>
                <span className="text-sm font-semibold text-neutral-800">{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <Shelf
        title="Mais vendidos"
        subtitle="Os favoritos dos compradores Kikis"
        products={map(bestSellers)}
        loading={bestSellers.isPending}
        action={{ label: 'Ver tudo', onClick: () => navigate('/produtos?sort=popular') }}
        grid={grid}
      />

      <Shelf
        title="Ofertas e descontos"
        subtitle="Preços reduzidos por tempo limitado"
        products={map(deals)}
        loading={deals.isPending}
        action={{ label: 'Ver tudo', onClick: () => navigate('/produtos?sort=desconto') }}
        grid="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
      />

      <section className="rounded-2xl bg-primary-950 p-6 text-white sm:p-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <span className="flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" /> Vende no Kikis
            </span>
            <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Milhões de compradores à espera dos teus produtos
            </h2>
            <p className="mt-2 text-sm text-neutral-300">
              Cria a tua loja, publica produtos e acompanha as vendas num painel pensado para quem quer crescer.
            </p>
          </div>
          <button
            onClick={() => navigate('/vendedor')}
            className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-primary-950 transition-transform hover:scale-[1.02]"
          >
            Abrir a minha loja <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      <Shelf
        title="Novidades"
        subtitle="Adicionados recentemente pelos vendedores"
        products={map(newest)}
        loading={newest.isPending}
        action={{ label: 'Ver tudo', onClick: () => navigate('/produtos?sort=recentes') }}
        grid={grid}
      />

      <Shelf
        title="Recomendado para ti"
        subtitle="Produtos com melhor avaliação"
        products={map(recommended)}
        loading={recommended.isPending}
        grid={grid}
      />
    </div>
  );
}

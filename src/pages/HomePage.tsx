import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import {
  useProducts,
  useCategories,
  toProduct,
  type ApiProduct,
} from "@/lib/catalog-api";
import { useRouter } from "@/router";
import { useAuth } from "@/lib/auth";
import { Hero } from "@/components/Hero";
import { Shelf } from "@/components/Sheff";
import { FlashDeal } from "@/components/FlashDeal";
import { useEffect, useRef, useState } from "react";

export function HomePage() {
  const { navigate } = useRouter();
  const { user } = useAuth();
  const { data: apiCategories } = useCategories();
  const categories = apiCategories ?? [];

  const bestSellers = useProducts({ sort: "popular", perPage: 6 });
  const newest = useProducts({ sort: "newest", perPage: 6 });
  const deals = useProducts({ onSale: true, perPage: 6 });
  const recommended = useProducts({ sort: "rating", perPage: 6 });

  const map = (q: { data?: { data: ApiProduct[] } }) =>
    (q.data?.data ?? []).map(toProduct);
  const grid = "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4";

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false);

  const updateScrollState = (): void => {
    const el = scrollRef.current;
    if (!el) return;

    setCanScrollLeft(el.scrollLeft > 1);

    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };

  const scrollByAmount = (amount: number): void => {
    scrollRef.current?.scrollBy({
      left: amount,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollState();

    const observer = new ResizeObserver(() => {
      updateScrollState();
    });

    observer.observe(el);

    return () => observer.disconnect();
  }, [categories.length]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:space-y-12">
      <div className="grid gap-4 lg:grid-cols-[1fr_360px] items-start">
        <Hero />
        <div className="grid gap-4">
          <FlashDeal />
          <div className="flex items-center gap-2 overflow-hidden scrollbar-hide overflow-x-auto">
            <button
              className="shrink-0 rounded-full bg-white/15 w-8 h-8 flex items-center justify-center backdrop-blur transition-colors hover:bg-white/30 disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Anterior"
              disabled={!canScrollLeft}
              onClick={() => scrollByAmount(-150)}
            >
              <ChevronLeft className="size-4" />
            </button>
            <div
              ref={scrollRef}
              onScroll={updateScrollState}
              className="flex min-w-0 flex-1 gap-2 overflow-x-auto scrollbar-none"
            >
              {categories.map((c) => (
                <button
                  key={c.slug}
                  onClick={() => navigate(`/produtos?cat=${c.slug}`)}
                  className="shrink-0 sm:w-32 flex sm:flex-col items-center justify-center gap-2 sm:gap-4 rounded-xl border border-neutral-200 bg-white p-2 sm:p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary-50 text-sm font-bold text-primary-700">
                    {c.name.charAt(0)}
                  </span>

                  <p className="text-sm font-semibold text-neutral-800 line-clamp-1">
                    {c.name}
                  </p>
                </button>
              ))}
            </div>
            <button
              aria-label="Seguinte"
              className="shrink-0 rounded-full bg-white/15 w-8 h-8 flex items-center justify-center backdrop-blur transition-colors hover:bg-white/30 disabled:opacity-30 disabled:cursor-not-allowed"
              disabled={!canScrollRight}
              onClick={() => scrollByAmount(150)}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
      <Shelf
        title="Mais vendidos"
        subtitle="Os favoritos dos compradores Kikis"
        products={map(bestSellers)}
        loading={bestSellers.isPending}
        action={{
          label: "Ver tudo",
          onClick: () => navigate("/produtos?sort=popular"),
        }}
        grid={grid}
      />
      <Shelf
        title="Ofertas e descontos"
        subtitle="Preços reduzidos por tempo limitado"
        products={map(deals)}
        loading={deals.isPending}
        action={{
          label: "Ver tudo",
          onClick: () => navigate("/produtos?sort=desconto"),
        }}
        grid={grid}
      />
      <section className="rounded-2xl bg-primary-950 p-8 text-white sm:p-12">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-2">
            <span className="flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold">
              <Sparkles size="16" /> Vende no Kikis
            </span>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Vender no Kikis é para lojas dos polos comerciais
            </h2>
            <p className="text-sm text-neutral-300">
              Só vendem lojas de polos comerciais cadastrados e autorizados pela plataforma.
              Se a tua loja já foi autorizada, gere os produtos e as vendas no teu painel.
            </p>
          </div>
          {(user?.role === 'seller' || user?.role === 'admin') && (
            <button
              onClick={() => navigate("/vendedor")}
              className="flex items-center gap-2 rounded-full bg-white px-4 h-12 text-sm font-bold text-primary-950 transition-transform hover:scale-[1.02]"
            >
              Abrir o meu painel <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>
      <Shelf
        title="Novidades"
        subtitle="Adicionados recentemente pelos vendedores"
        products={map(newest)}
        loading={newest.isPending}
        action={{
          label: "Ver tudo",
          onClick: () => navigate("/produtos?sort=recentes"),
        }}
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

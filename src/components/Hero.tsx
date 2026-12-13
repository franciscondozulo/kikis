import { useRouter } from "@/router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/format";

const banners = [
  {
    kicker: "Campanha de Inverno",
    title: "Até 40% de desconto em eletrónica",
    text: "Smartphones, auscultadores e gadgets das melhores marcas.",
    cta: "Ver ofertas",
    href: "/produtos?on_sale=1",
    image:
      "https://images.pexels.com/photos/7989740/pexels-photo-7989740.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  },
  {
    kicker: "Novas tendências",
    title: "Moda que acompanha o teu ritmo",
    text: "Peças selecionadas das melhores lojas do país.",
    cta: "Explorar moda",
    href: "/produtos",
    image:
      "https://images.pexels.com/photos/19952453/pexels-photo-19952453.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  },
  {
    kicker: "Casa renovada",
    title: "Renova a tua casa este mês",
    text: "Decoração, iluminação e cozinha com Frete grátis.",
    cta: "Ver casa & decoração",
    href: "/produtos",
    image:
      "https://images.pexels.com/photos/40493746/pexels-photo-40493746.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  },
];

export const Hero = () => {
  const [index, setIndex] = useState(0);
  const { navigate } = useRouter();

  useEffect(() => {
    const t = window.setInterval(
      () => setIndex((i) => (i + 1) % banners.length),
      6000,
    );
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
      <div className="relative flex h-full flex-col justify-between gap-4 bg-gradient-to-r from-neutral-900/85 via-neutral-900/60 to-transparent p-4 sm:p-8 lg:p-12">
        <div className="flex justify-end gap-2">
          <button
            onClick={() =>
              setIndex((index - 1 + banners.length) % banners.length)
            }
            className="rounded-full bg-white/15 w-8 h-8 flex items-center justify-center backdrop-blur transition-colors hover:bg-white/30"
            aria-label="Anterior"
          >
            <ChevronLeft size="16" />
          </button>
          <button
            onClick={() => setIndex((index + 1) % banners.length)}
            className="rounded-full bg-white/15 w-8 h-8 flex items-center justify-center backdrop-blur transition-colors hover:bg-white/30"
            aria-label="Seguinte"
          >
            <ChevronRight size="16" />
          </button>
        </div>
        <div className="flex-1 flex flex-col justify-center gap-4">
          <span className="w-fit rounded-full bg-accent-500/90 px-4 h-8 flex items-center justify-center text-xs font-bold uppercase tracking-wide">
            {banner.kicker}
          </span>
          <h1 className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            {banner.title}
          </h1>
          <p className="max-w-md text-sm text-neutral-200 sm:text-base">
            {banner.text}
          </p>
          <button
            onClick={() => navigate(banner.href)}
            className="group flex w-fit items-center gap-2 rounded-full bg-white px-4 h-12 text-sm font-semibold text-neutral-900 transition-all hover:gap-3 hover:bg-primary-50"
          >
            {banner.cta}
            <ArrowRight size="16" />
          </button>
        </div>
        <div className="flex justify-end gap-1">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Banner ${i + 1}`}
              className={cn(
                "h-2 rounded-full transition-all",
                i === index
                  ? "w-6 bg-white"
                  : "w-2 bg-white/50 hover:bg-white/80",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
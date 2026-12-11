import { Headphones, Lock, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { useCategoryList } from '@/hooks/useCategoryList';
import { useRouter } from '@/router';

const benefits = [
  { icon: Truck, title: 'Entrega rápida', text: 'Em 24-72 horas em todo o país' },
  { icon: ShieldCheck, title: 'Compra protegida', text: 'Pagamento seguro e garantia Kikis' },
  { icon: RotateCcw, title: 'Devolução fácil', text: '14 dias para devolver sem custos' },
  { icon: Headphones, title: 'Apoio 24/7', text: 'Equipa de apoio sempre disponível' },
];

const footerNav: Record<string, string[]> = {
  'Sobre o Kikis': ['Quem somos', 'Trabalha connosco', 'Imprensa', 'Sustentabilidade'],
  'Ajuda': ['Centro de ajuda', 'Estado da encomenda', 'Devoluções e reembolsos', 'Contacta-nos'],
};

export function Footer() {
  const { navigate } = useRouter();
  const { categories } = useCategoryList();
  return (
    <footer className="mt-16 border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {benefits.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-neutral-900">{title}</p>
                <p className="text-xs leading-relaxed text-neutral-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-neutral-100">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <img src="/kikis-logo.svg" alt="Kikis" className="h-10 w-32 object-contain object-left" />
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              O marketplace onde vendedores e compradores se encontram. Explora, compara e compra com confiança.
            </p>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-neutral-400">
              <Lock className="h-3.5 w-3.5" /> Pagamentos seguros SSL
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-neutral-900">Categorias</h4>
            <ul className="mt-3 space-y-2">
              {categories.slice(0, 6).map((c) => (
                <li key={c.slug}>
                  <button
                    onClick={() => navigate(`/produtos?cat=${c.slug}`)}
                    className="text-sm text-neutral-500 transition-colors hover:text-primary-700"
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {Object.entries(footerNav).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold text-neutral-900">{title}</h4>
              <ul className="mt-3 space-y-2">
                {links.map((l) => (
                  <li key={l}>
                    <span className="cursor-pointer text-sm text-neutral-500 transition-colors hover:text-primary-700">
                      {l}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-neutral-100">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-neutral-400 sm:flex-row">
          <p>© 2026 Kikis Marketplace. Demonstração — os pagamentos não são reais.</p>
          <div className="flex gap-4">
            <span className="cursor-pointer hover:text-neutral-600">Termos</span>
            <span className="cursor-pointer hover:text-neutral-600">Privacidade</span>
            <span className="cursor-pointer hover:text-neutral-600">Cookies</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

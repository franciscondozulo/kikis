import { useState } from 'react';
import { CheckCircle2, CreditCard, Landmark, Package, Truck, Wallet, Zap } from 'lucide-react';
import { demoAddresses, products } from '@/data/catalog';
import type { Order } from '@/types';
import { useStore } from '@/store/StoreContext';
import { useRouter } from '@/router';
import { cn, formatPrice } from '@/lib/format';

const shippingOptions = [
  { id: 'standard', label: 'Entrega padrão', days: '3-5 dias úteis', cost: 0, icon: Truck },
  { id: 'express', label: 'Entrega expressa', days: '24 horas úteis', cost: 6.5, icon: Zap },
];

const paymentOptions = [
  { id: 'card', label: 'Cartão de crédito / débito', desc: 'Visa, Mastercard, AMEX', icon: CreditCard },
  { id: 'mbway', label: 'MB WAY', desc: 'Pagamento instantâneo por telemóvel', icon: Wallet },
  { id: 'reference', label: 'Referência Multibanco', desc: 'Gera referência após confirmação', icon: Landmark },
];

export function CheckoutPage() {
  const { cart, cartSubtotal, placeOrder, notify } = useStore();
  const { navigate } = useRouter();
  const [addressId, setAddressId] = useState(demoAddresses.find((a) => a.isDefault)!.id);
  const [shipping, setShipping] = useState('standard');
  const [payment, setPayment] = useState('card');
  const [placing, setPlacing] = useState(false);
  const [confirmed, setConfirmed] = useState<Order | null>(null);

  const shippingCost = shippingOptions.find((o) => o.id === shipping)!.cost;
  const total = cartSubtotal + shippingCost;

  if (confirmed) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-20 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-50">
          <CheckCircle2 className="h-10 w-10 text-primary-600" />
        </span>
        <h1 className="text-2xl font-bold">Encomenda confirmada!</h1>
        <p className="text-neutral-500">
          Obrigado pela tua compra. A encomenda <strong>{confirmed.id}</strong> foi registada e está em
          processamento. (Demonstração — nenhum pagamento foi efetuado.)
        </p>
        <p className="text-sm text-neutral-500">
          Total: <strong className="text-neutral-900">{formatPrice(confirmed.total)}</strong>
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => navigate('/conta/encomendas')}
            className="rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Ver as minhas encomendas
          </button>
          <button
            onClick={() => navigate('/produtos')}
            className="rounded-full border border-neutral-200 px-6 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
          >
            Continuar a comprar
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">O carrinho está vazio</h1>
        <button
          onClick={() => navigate('/produtos')}
          className="rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Explorar produtos
        </button>
      </div>
    );
  }

  const handleConfirm = () => {
    setPlacing(true);
    window.setTimeout(() => {
      const order = placeOrder();
      setPlacing(false);
      if (order) {
        setConfirmed(order);
      } else {
        notify('Não foi possível finalizar a encomenda', 'error');
      }
    }, 1200);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold">Finalizar compra</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">1</span>
              Endereço de entrega
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {demoAddresses.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setAddressId(a.id)}
                  className={cn(
                    'rounded-xl border-2 p-4 text-left transition-colors',
                    addressId === a.id ? 'border-primary-600 bg-primary-50/50' : 'border-neutral-200 hover:border-neutral-300',
                  )}
                >
                  <span className="flex items-center gap-2 text-sm font-bold">
                    {a.label}
                    {a.isDefault && <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-500">Predefinido</span>}
                  </span>
                  <span className="mt-1 block text-sm text-neutral-600">{a.name}</span>
                  <span className="block text-xs text-neutral-500">{a.line}</span>
                  <span className="block text-xs text-neutral-500">{a.city}</span>
                  <span className="block text-xs text-neutral-400">{a.phone}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-neutral-400">
              A gestão completa de endereços será ativada com autenticação real.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">2</span>
              Método de entrega
            </h2>
            <div className="flex flex-col gap-2.5">
              {shippingOptions.map((o) => (
                <button
                  key={o.id}
                  onClick={() => setShipping(o.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-colors',
                    shipping === o.id ? 'border-primary-600 bg-primary-50/50' : 'border-neutral-200 hover:border-neutral-300',
                  )}
                >
                  <o.icon className="h-5 w-5 text-primary-700" />
                  <span className="flex-1">
                    <span className="block text-sm font-bold">{o.label}</span>
                    <span className="text-xs text-neutral-500">{o.days}</span>
                  </span>
                  <span className="text-sm font-semibold">
                    {o.cost === 0 ? 'Grátis' : formatPrice(o.cost)}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">3</span>
              Método de pagamento
            </h2>
            <div className="flex flex-col gap-2.5">
              {paymentOptions.map((o) => (
                <button
                  key={o.id}
                  onClick={() => setPayment(o.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-colors',
                    payment === o.id ? 'border-primary-600 bg-primary-50/50' : 'border-neutral-200 hover:border-neutral-300',
                  )}
                >
                  <o.icon className="h-5 w-5 text-primary-700" />
                  <span className="flex-1">
                    <span className="block text-sm font-bold">{o.label}</span>
                    <span className="text-xs text-neutral-500">{o.desc}</span>
                  </span>
                  {payment === o.id && <CheckCircle2 className="h-5 w-5 text-primary-600" />}
                </button>
              ))}
            </div>
            <p className="mt-3 rounded-lg bg-neutral-50 px-3 py-2 text-xs text-neutral-500">
              Ambiente de demonstração — nenhum pagamento real é processado. A integração de pagamentos será feita numa fase futura.
            </p>
          </section>
        </div>

        <aside className="sticky top-32 rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-bold">Resumo da encomenda</h2>
          <ul className="mt-4 space-y-3">
            {cart.map((item) => {
              const p = products.find((pr) => pr.id === item.productId);
              if (!p) return null;
              return (
                <li key={`${item.productId}-${item.variant ?? ''}`} className="flex items-center gap-3">
                  <span className="relative shrink-0">
                    <img src={p.images[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-800 text-[10px] font-bold text-white">
                      {item.quantity}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium">{p.name}</span>
                    {item.variant && <span className="block text-[11px] text-neutral-400">{item.variant}</span>}
                  </span>
                  <span className="text-xs font-bold">{formatPrice(p.price * item.quantity)}</span>
                </li>
              );
            })}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-neutral-100 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-500">Subtotal</dt>
              <dd className="font-semibold">{formatPrice(cartSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">Entrega</dt>
              <dd className="font-semibold">{shippingCost === 0 ? 'Grátis' : formatPrice(shippingCost)}</dd>
            </div>
            <div className="flex justify-between border-t border-neutral-100 pt-2.5 text-base">
              <dt className="font-bold">Total</dt>
              <dd className="font-extrabold text-primary-700">{formatPrice(total)}</dd>
            </div>
          </dl>
          <button
            onClick={handleConfirm}
            disabled={placing}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-primary-600 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-700 disabled:opacity-70"
          >
            {placing ? (
              <>
                <Package className="h-4 w-4 animate-bounce" /> A processar...
              </>
            ) : (
              'Confirmar compra'
            )}
          </button>
        </aside>
      </div>
    </div>
  );
}

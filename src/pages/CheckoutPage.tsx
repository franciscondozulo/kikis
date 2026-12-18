import { useEffect, useMemo, useRef, useState } from 'react';
import { Banknote, CheckCircle2, Landmark, Loader2, Package } from 'lucide-react';
import type { Order } from '@/types';
import { AddressForm } from '@/components/AddressForm';
import { ApiError } from '@/lib/api';
import { useStore } from '@/store/StoreContext';
import { useAuth } from '@/lib/auth';
import { useAddresses } from '@/lib/query-hooks';
import { placeOrder as apiPlaceOrder, type PaymentMethod } from '@/lib/orders-api';
import { useProductsBySlugs } from '@/hooks/useProductsBySlugs';
import { useRouter } from '@/router';
import { cn, formatPrice } from '@/lib/format';

const paymentOptions: { id: PaymentMethod; label: string; desc: string; icon: typeof Landmark }[] = [
  { id: 'cash_on_delivery', label: 'Pagamento na entrega', desc: 'Paga em dinheiro quando receber', icon: Banknote },
  { id: 'bank_transfer', label: 'Transferência bancária', desc: 'Multicaixa Express ou transferência', icon: Landmark },
];

function newIdempotencyKey() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function CheckoutPage() {
  const { cart, clearCart, notify } = useStore();
  const { status } = useAuth();
  const { navigate } = useRouter();
  const { data: addresses, isPending: loadingAddresses } = useAddresses(status === 'authenticated');
  const { bySlug } = useProductsBySlugs(cart.map((item) => item.productId));

  const [addressId, setAddressId] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('cash_on_delivery');
  const [placing, setPlacing] = useState(false);
  const [confirmed, setConfirmed] = useState<Order | null>(null);
  const [addingAddress, setAddingAddress] = useState(false);
  // A mesma chave é reutilizada ao repetir o mesmo pedido.
  const attempt = useRef({ signature: '', key: '' });

  const userAddresses = addresses ?? [];

  useEffect(() => {
    if (userAddresses.length === 0) return;
    if (!userAddresses.some((a) => a.id === addressId)) {
      setAddressId(userAddresses.find((a) => a.is_default)?.id ?? userAddresses[0].id);
    }
  }, [userAddresses, addressId]);

  const cartSubtotal = useMemo(
    () => cart.reduce((total, item) => total + (bySlug[item.productId]?.price ?? 0) * item.quantity, 0),
    [cart, bySlug],
  );
  const total = cartSubtotal;

  if (confirmed) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-20 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-50">
          <CheckCircle2 className="h-10 w-10 text-primary-600" />
        </span>
        <h1 className="text-2xl font-bold">Encomenda confirmada!</h1>
        <p className="text-neutral-500">
          Obrigado pela tua compra. A encomenda <strong>{confirmed.id}</strong> foi registada e está em
          processamento.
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

  const handleConfirm = async () => {
    if (status !== 'authenticated') {
      notify('Entra na tua conta para finalizar a compra', 'info');
      navigate('/login');
      return;
    }
    if (!addressId) {
      notify('Escolhe uma morada de entrega', 'error');
      return;
    }
    setPlacing(true);
    try {
      const signature = JSON.stringify([addressId, payment, cart]);
      if (attempt.current.signature !== signature) attempt.current = { signature, key: newIdempotencyKey() };
      const order = await apiPlaceOrder({ payment_method: payment, address_id: addressId }, attempt.current.key);
      setConfirmed(order);
      clearCart();
    } catch (cause) {
      const message = cause instanceof ApiError ? Object.values(cause.fieldErrors())[0] ?? cause.message : null;
      notify(message ?? 'Não foi possível finalizar a encomenda. Tenta novamente.', 'error');
    } finally {
      setPlacing(false);
    }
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
            {status !== 'authenticated' ? (
              <div className="rounded-xl border border-dashed border-neutral-300 p-5 text-center">
                <p className="text-sm text-neutral-500">Entra na tua conta para usar as tuas moradas guardadas.</p>
                <button
                  onClick={() => navigate('/login')}
                  className="mt-3 rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                >
                  Entrar
                </button>
              </div>
            ) : loadingAddresses ? (
              <div className="flex items-center justify-center gap-2 py-8 text-sm text-neutral-400">
                <Loader2 className="h-4 w-4 animate-spin" /> A carregar moradas...
              </div>
            ) : userAddresses.length === 0 || addingAddress ? (
              <AddressForm
                onSaved={(id) => { setAddressId(id); setAddingAddress(false); }}
                onCancel={userAddresses.length > 0 ? () => setAddingAddress(false) : undefined}
              />
            ) : (
              <>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {userAddresses.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setAddressId(a.id)}
                    className={cn(
                      'rounded-xl border-2 p-4 text-left transition-colors',
                      addressId === a.id ? 'border-primary-600 bg-primary-50/50' : 'border-neutral-200 hover:border-neutral-300',
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm font-bold capitalize">
                      {a.recipient_name}
                      {a.is_default && <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-500">Predefinido</span>}
                    </span>
                    <span className="mt-1 block text-sm text-neutral-600">{a.street}</span>
                    <span className="block text-xs text-neutral-500">{a.municipality}, {a.province.name}</span>
                    <span className="block text-xs text-neutral-400">{a.phone}</span>
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setAddingAddress(true)} className="mt-3 text-sm font-semibold text-primary-700 hover:underline">
                Adicionar outra morada
              </button>
              </>
            )}
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">2</span>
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
            <p className="mt-3 rounded-lg bg-neutral-50 px-4 py-2 text-xs text-neutral-500">
              Os pagamentos são processados offline, na entrega ou por transferência. Pagamentos online chegarão numa fase futura.
            </p>
          </section>
        </div>

        <aside className="sticky top-32 rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-bold">Resumo da encomenda</h2>
          <ul className="mt-4 space-y-3">
            {cart.map((item) => {
              const p = bySlug[item.productId];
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
                    {item.variant && <span className="block text-xs text-neutral-400">{item.variant}</span>}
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
            <div className="flex justify-between border-t border-neutral-100 pt-2.5 text-base">
              <dt className="font-bold">Total</dt>
              <dd className="font-extrabold text-primary-700">{formatPrice(total)}</dd>
            </div>
          </dl>
          <button
            onClick={() => void handleConfirm()}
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

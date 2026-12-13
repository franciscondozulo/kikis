import { useState } from 'react';
import {
  Bike,
  CheckCircle2,
  ChevronRight,
  Clock,
  Loader2,
  Lock,
  MapPin,
  PackageCheck,
  Phone,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useCourierDeliveries } from '@/lib/query-hooks';
import { claimDelivery, confirmDelivery, pickupStop, type CourierDelivery, type DeliveryStatus } from '@/lib/orders-api';
import { useRouter } from '@/router';
import { useStore } from '@/store/StoreContext';
import { useQueryClient } from '@tanstack/react-query';
import { cn, formatPrice, formatDate } from '@/lib/format';

const statusLabels: Record<DeliveryStatus, string> = {
  awaiting_courier: 'À espera de estafeta',
  assigned: 'Atribuída a ti',
  in_transit: 'Em trânsito',
  delivered: 'Entregue',
  cancelled: 'Cancelada',
};

const statusStyles: Record<DeliveryStatus, string> = {
  awaiting_courier: 'bg-accent-50 text-accent-600',
  assigned: 'bg-primary-50 text-primary-700',
  in_transit: 'bg-primary-50 text-primary-700',
  delivered: 'bg-primary-50 text-primary-700',
  cancelled: 'bg-error-50 text-error-600',
};

function DeliveryCard({
  delivery,
  mine,
  onClaim,
  onPickup,
  onConfirm,
  busy,
}: {
  delivery: CourierDelivery;
  mine: boolean;
  onClaim: () => void;
  onPickup: (stopId: string) => void;
  onConfirm: (code: string) => void;
  busy: boolean;
}) {
  const [code, setCode] = useState('');
  const open = delivery.status === 'assigned' || delivery.status === 'in_transit';
  const canConfirm = delivery.status === 'in_transit' && !delivery.locked && delivery.attempts_left > 0;

  return (
    <article className="rounded-2xl border border-neutral-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
        <div>
          <p className="text-sm font-bold">{delivery.number}</p>
          <p className="text-xs text-neutral-400">
            {delivery.assigned_at ? `Atribuída em ${formatDate(delivery.assigned_at)}` : 'Disponível para reclamar'}
          </p>
        </div>
        <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', statusStyles[delivery.status])}>
          {statusLabels[delivery.status]}
        </span>
      </div>

      <div className="grid gap-3 py-3 sm:grid-cols-2">
        <div className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
          <div className="text-sm">
            <p className="font-semibold">
              {mine && delivery.destination.recipient_name ? delivery.destination.recipient_name : 'Destino'}
            </p>
            <p className="text-xs text-neutral-500">
              {delivery.destination.province ?? '—'}
              {delivery.destination.municipality ? `, ${delivery.destination.municipality}` : ''}
            </p>
            {mine && delivery.destination.street && (
              <p className="text-xs text-neutral-500">{delivery.destination.street}</p>
            )}
            {mine && delivery.destination.phone && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-neutral-400">
                <Phone className="h-3 w-3" /> {delivery.destination.phone}
              </p>
            )}
          </div>
        </div>

        {delivery.payment && (
          <div className="flex items-start gap-2.5">
            <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
            <div className="text-sm">
              <p className="font-semibold">
                {delivery.payment.method === 'cash_on_delivery' ? 'Cobrar na entrega' : 'Transferência'}
              </p>
              <p className="text-xs text-neutral-500">{formatPrice(delivery.payment.amount.amount)}</p>
            </div>
          </div>
        )}
      </div>

      <ul className="space-y-2 border-t border-neutral-100 pt-3">
        {delivery.stops.map((stop) => (
          <li key={stop.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neutral-50 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{stop.store.name}</p>
              <p className="truncate text-xs text-neutral-500">
                {stop.store.pickup_address ?? 'Recolha na loja'}
                {stop.items.length > 0 && ` · ${stop.items.reduce((total, item) => total + item.quantity, 0)} artigos`}
              </p>
            </div>
            {stop.status === 'pending' && mine && delivery.status !== 'awaiting_courier' ? (
              <button
                onClick={() => onPickup(stop.id)}
                disabled={busy}
                className="flex items-center gap-1.5 rounded-full bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
              >
                <PackageCheck className="h-3.5 w-3.5" /> Recolher
              </button>
            ) : stop.status === 'picked_up' ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-primary-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Recolhido
              </span>
            ) : (
              <span className="text-xs capitalize text-neutral-400">{stop.status.replace('_', ' ')}</span>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
        {delivery.locked && (
          <p className="flex items-center gap-1.5 text-xs text-error-600">
            <Lock className="h-3.5 w-3.5" /> Temporariamente bloqueada ({delivery.attempts_left} tentativas restantes)
          </p>
        )}
        {mine && canConfirm && (
          <div className="flex flex-1 items-center gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Código do cliente"
              inputMode="numeric"
              className="w-40 rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15"
            />
            <button
              onClick={() => onConfirm(code)}
              disabled={busy || code.length < 4}
              className="rounded-full bg-primary-600 px-4 py-2 text-xs font-bold text-white hover:bg-primary-700 disabled:opacity-60"
            >
              Confirmar entrega
            </button>
          </div>
        )}
        {!mine && delivery.status === 'awaiting_courier' && (
          <button
            onClick={onClaim}
            disabled={busy}
            className="flex items-center gap-1.5 rounded-full bg-primary-600 px-4 py-2 text-xs font-bold text-white hover:bg-primary-700 disabled:opacity-60"
          >
            <Bike className="h-3.5 w-3.5" /> Aceitar entrega
          </button>
        )}
      </div>
    </article>
  );
}

export function CourierPage() {
  const { status, user } = useAuth();
  const { notify } = useStore();
  const { navigate } = useRouter();
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useCourierDeliveries('both', status === 'authenticated');
  const [busy, setBusy] = useState(false);

  if (status === 'loading') {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
      </div>
    );
  }

  if (status === 'guest') {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-24 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-50">
          <Bike className="h-9 w-9 text-primary-600" />
        </span>
        <h1 className="text-2xl font-bold">Área do estafeta</h1>
        <p className="max-w-sm text-neutral-500">
          Entra na tua conta de estafeta para ver as entregas disponíveis e as atribuídas a ti.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="mt-2 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
        >
          Entrar
        </button>
      </div>
    );
  }

  const run = async (action: () => Promise<unknown>, message: string) => {
    setBusy(true);
    try {
      await action();
      notify(message);
      await queryClient.invalidateQueries({ queryKey: ['courier-deliveries'] });
    } catch {
      notify('Não foi possível concluir a operação. Tenta novamente.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const available = data?.available ?? [];
  const mine = data?.mine ?? [];
  const active = mine.filter((d) => d.status === 'assigned' || d.status === 'in_transit');
  const history = mine.filter((d) => d.status === 'delivered');

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Área do estafeta</h1>
          <p className="text-sm text-neutral-500">Olá, {user?.name.split(' ')[0] ?? 'estafeta'}. Aqui estão as tuas entregas de hoje.</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700">
          <Clock className="h-3.5 w-3.5" /> Actualiza automaticamente
        </span>
      </div>

      {isError ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-error-200 bg-error-50/40 py-16 text-center">
          <p className="text-neutral-500">Não foi possível carregar as entregas.</p>
          <button
            onClick={() => void refetch()}
            className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Tentar novamente
          </button>
        </div>
      ) : isPending ? (
        <div className="flex items-center gap-2 py-16 text-sm text-neutral-400">
          <Loader2 className="h-4 w-4 animate-spin" /> A carregar entregas...
        </div>
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-lg font-bold">
              As minhas entregas activas
              <span className="ml-2 text-sm font-normal text-neutral-400">({active.length})</span>
            </h2>
            {active.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-12 text-center text-sm text-neutral-500">
                Não tens entregas activas. Reclama uma das entregas disponíveis abaixo.
              </div>
            ) : (
              <div className="space-y-3">
                {active.map((delivery) => (
                  <DeliveryCard
                    key={delivery.number}
                    delivery={delivery}
                    mine
                    busy={busy}
                    onClaim={() => run(() => claimDelivery(delivery.number), 'Entrega aceite')}
                    onPickup={(stopId) => run(() => pickupStop(delivery.number, stopId), 'Recolha registada')}
                    onConfirm={(code) =>
                      run(
                        () => confirmDelivery(delivery.number, code),
                        'Entrega confirmada. Bom trabalho!',
                      )
                    }
                  />
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-lg font-bold">
              Entregas disponíveis
              <span className="ml-2 text-sm font-normal text-neutral-400">({available.length})</span>
            </h2>
            {available.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-12 text-center text-sm text-neutral-500">
                Não há entregas disponíveis neste momento. Volta mais tarde.
              </div>
            ) : (
              <div className="space-y-3">
                {available.map((delivery) => (
                  <DeliveryCard
                    key={delivery.number}
                    delivery={delivery}
                    mine={false}
                    busy={busy}
                    onClaim={() => run(() => claimDelivery(delivery.number), 'Entrega aceite')}
                    onPickup={() => undefined}
                    onConfirm={() => undefined}
                  />
                ))}
              </div>
            )}
          </section>

          {history.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Entregues hoje</h2>
              <div className="space-y-2">
                {history.map((delivery) => (
                  <div
                    key={delivery.number}
                    className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-4 w-4 text-primary-600" />
                      <div>
                        <p className="text-sm font-semibold">{delivery.number}</p>
                        {delivery.delivered_at && (
                          <p className="text-xs text-neutral-400">Concluída às {new Date(delivery.delivered_at).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}</p>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-neutral-300" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

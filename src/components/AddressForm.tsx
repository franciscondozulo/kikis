import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api';
import { createAddress, type AddressInput } from '@/lib/orders-api';
import { ADDRESSES_KEY, useProvinces } from '@/lib/query-hooks';

const empty: AddressInput = { recipient_name: '', phone: '', province: '', municipality: '', neighbourhood: '', street: '', reference: '' };

const fields: { name: 'recipient_name' | 'phone' | 'municipality' | 'neighbourhood' | 'street' | 'reference'; label: string; required?: boolean }[] = [
  { name: 'recipient_name', label: 'Quem recebe', required: true },
  { name: 'phone', label: 'Telefone', required: true },
  { name: 'municipality', label: 'Município', required: true },
  { name: 'neighbourhood', label: 'Bairro' },
  { name: 'street', label: 'Rua e número', required: true },
  { name: 'reference', label: 'Ponto de referência' },
];

const input = 'mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-600';

export function AddressForm({ onSaved, onCancel }: { onSaved: (id: string) => void; onCancel?: () => void }) {
  const client = useQueryClient();
  const { data: provinces, isError } = useProvinces();
  const [form, setForm] = useState<AddressInput>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage('');
    try {
      const address = await createAddress(form);
      await client.invalidateQueries({ queryKey: ADDRESSES_KEY });
      onSaved(address.id);
    } catch (cause) {
      if (cause instanceof ApiError) {
        setErrors(cause.fieldErrors());
        setMessage(cause.message);
      } else setMessage('Não foi possível guardar a morada.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-semibold text-neutral-700">
        Província
        <select required value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} className={input}>
          <option value="">Escolhe…</option>
          {provinces?.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
        </select>
        {(errors.province || isError) && <span className="text-xs text-error-600">{errors.province ?? 'Não foi possível carregar as províncias.'}</span>}
      </label>
      {fields.map((field) => (
        <label key={field.name} className="text-sm font-semibold text-neutral-700">
          {field.label}
          <input required={field.required} value={form[field.name] ?? ''} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })} className={input} />
          {errors[field.name] && <span className="text-xs text-error-600">{errors[field.name]}</span>}
        </label>
      ))}
      {message && <p className="text-sm text-error-600 sm:col-span-2">{message}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <button disabled={saving} className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {saving ? 'A guardar…' : 'Guardar morada'}
        </button>
        {onCancel && <button type="button" onClick={onCancel} className="text-sm font-semibold text-neutral-500">Cancelar</button>}
      </div>
    </form>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, X } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { useCategoryList } from '@/hooks/useCategoryList';
import { createSellerProduct, deleteSellerImage, setSellerCover, updateSellerProduct, uploadSellerImage, type SellerImage, type SellerProduct } from '@/lib/seller-api';
import { useStore } from '@/store/StoreContext';

const MAX_IMAGES = 6;
const MAX_BYTES = 3 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const input = 'mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-600';
const failure = (cause: unknown) => (cause instanceof ApiError ? Object.values(cause.fieldErrors())[0] ?? cause.message : 'Não foi possível concluir.');
// Os preços são guardados em unidades menores (Kz × 100).
const toKz = (amount: number | null | undefined) => (amount ? String(amount / 100) : '');
const toAmount = (kz: string) => Math.round(Number(kz.replace(',', '.')) * 100);

type Props = { storeId: string; product?: SellerProduct; onClose: () => void };

export function SellerProductForm({ storeId, product, onClose }: Props) {
  const { notify } = useStore();
  const client = useQueryClient();
  const { categories } = useCategoryList();
  const [form, setForm] = useState({
    name: product?.name ?? '', category: product?.category?.slug ?? '', description: product?.description ?? '', brand: product?.brand ?? '',
    condition: product?.condition ?? 'new', price: toKz(product?.price_amount), compareAt: toKz(product?.compare_at_amount), stock: '1',
  });
  const [saved, setSaved] = useState<SellerImage[]>(product?.images ?? []);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState('');
  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  const pick = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    for (const file of Array.from(list)) {
      if (!ACCEPTED.includes(file.type)) { setError(`${file.name}: usa JPG, PNG ou WebP.`); continue; }
      if (file.size > MAX_BYTES) { setError(`${file.name}: máximo de 3 MB por imagem.`); continue; }
      if (saved.length + next.length >= MAX_IMAGES) { setError(`No máximo ${MAX_IMAGES} imagens por produto.`); break; }
      next.push(file);
    }
    setFiles(next);
  };

  const removeSaved = useMutation({
    mutationFn: (image: SellerImage) => deleteSellerImage(storeId, product!.public_id, image.id).then(() => image.id),
    onSuccess: (id) => { setSaved((items) => items.filter((item) => item.id !== id)); void client.invalidateQueries({ queryKey: ['seller-products', storeId] }); },
    onError: (cause) => setError(failure(cause)),
  });

  const makeCover = useMutation({
    mutationFn: (image: SellerImage) => setSellerCover(storeId, product!.public_id, image.id),
    onSuccess: (images) => { setSaved(images); void client.invalidateQueries({ queryKey: ['seller-products', storeId] }); },
    onError: (cause) => setError(failure(cause)),
  });

  const save = useMutation({
    mutationFn: async () => {
      const price = toAmount(form.price);
      const compare = form.compareAt.trim() ? toAmount(form.compareAt) : null;
      if (!(price > 0)) throw new Error('Indica um preço válido.');
      if (compare !== null && compare <= price) throw new Error('O preço antigo tem de ser maior que o preço atual.');
      const base = { category: form.category, name: form.name.trim(), description: form.description.trim(), brand: form.brand.trim() || undefined, condition: form.condition, price_amount: price, compare_at_amount: compare };
      const saved = product
        ? await updateSellerProduct(storeId, product.public_id, base)
        : await createSellerProduct(storeId, { ...base, stock_total: Math.max(0, Math.floor(Number(form.stock) || 0)) });
      const failed: string[] = [];
      for (const file of files) {
        try { await uploadSellerImage(storeId, saved.public_id, file); } catch { failed.push(file.name); }
      }
      return failed;
    },
    onSuccess: (failed) => {
      void client.invalidateQueries({ queryKey: ['seller-products', storeId] });
      if (failed.length) { setFiles((current) => current.filter((file) => failed.includes(file.name))); setError(`Produto guardado, mas estas imagens falharam: ${failed.join(', ')}. Edita o produto para as enviar de novo.`); notify('Produto guardado, com imagens por enviar', 'info'); return; }
      notify(product ? 'Produto atualizado' : 'Produto criado como rascunho. Publica-o quando estiver pronto.');
      onClose();
    },
    onError: (cause) => setError(cause instanceof Error && !(cause instanceof ApiError) ? cause.message : failure(cause)),
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); setError(''); save.mutate(); }} className="mt-6 grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:grid-cols-2">
      <h2 className="text-base font-bold sm:col-span-2">{product ? 'Editar produto' : 'Novo produto'}</h2>
      <label className="text-sm font-semibold">Nome<input required maxLength={200} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} /></label>
      <label className="text-sm font-semibold">Categoria
        <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={input}>
          <option value="">Escolhe…</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold sm:col-span-2">Descrição<textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={input} /></label>
      <label className="text-sm font-semibold">Marca (opcional)<input maxLength={100} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className={input} /></label>
      <label className="text-sm font-semibold">Estado
        <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value as typeof form.condition })} className={input}>
          <option value="new">Novo</option><option value="used">Usado</option><option value="refurbished">Recondicionado</option>
        </select>
      </label>
      <label className="text-sm font-semibold">Preço (Kz)<input required inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={input} /></label>
      <label className="text-sm font-semibold">Preço antigo (Kz, opcional)<input inputMode="decimal" value={form.compareAt} onChange={(e) => setForm({ ...form, compareAt: e.target.value })} className={input} /></label>
      {!product && <label className="text-sm font-semibold">Stock inicial<input required type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className={input} /></label>}

      <div className="sm:col-span-2">
        <p className="text-sm font-semibold">Imagens <span className="font-normal text-neutral-500">(JPG, PNG ou WebP, até 3 MB, mínimo 200×200 px, máximo {MAX_IMAGES}; a primeira é a capa)</span></p>
        <div className="mt-2 flex flex-wrap gap-3">
          {saved.map((image, index) => (
            <div key={image.id} className="relative h-24 w-24 overflow-hidden rounded-xl border border-neutral-200">
              <img src={image.url} alt={image.alt ?? ''} className="h-full w-full object-cover" />
              {index === 0 ? (
                <span className="absolute bottom-0 left-0 right-0 bg-primary-600/90 py-0.5 text-center text-[10px] font-semibold text-white">Capa</span>
              ) : (
                <button type="button" disabled={makeCover.isPending} onClick={() => makeCover.mutate(image)} className="absolute bottom-0 left-0 right-0 bg-black/60 py-0.5 text-center text-[10px] font-semibold text-white">Definir capa</button>
              )}
              <button type="button" aria-label="Apagar imagem" disabled={removeSaved.isPending} onClick={() => removeSaved.mutate(image)} className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"><X className="h-3 w-3" /></button>
            </div>
          ))}
          {previews.map((url, index) => (
            <div key={url} className="relative h-24 w-24 overflow-hidden rounded-xl border border-dashed border-primary-600">
              <img src={url} alt="" className="h-full w-full object-cover" />
              <button type="button" aria-label="Remover imagem" onClick={() => setFiles(files.filter((_, i) => i !== index))} className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"><X className="h-3 w-3" /></button>
            </div>
          ))}
          {saved.length + files.length < MAX_IMAGES && (
            <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-neutral-300 text-xs text-neutral-500 hover:bg-neutral-50">
              <ImagePlus className="h-5 w-5" /> Adicionar
              <input type="file" accept={ACCEPTED.join(',')} multiple className="sr-only" onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
            </label>
          )}
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-error-600 sm:col-span-2">{error}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <button disabled={save.isPending} className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">{save.isPending ? 'A guardar…' : 'Guardar'}</button>
        <button type="button" onClick={onClose} className="text-sm font-semibold text-neutral-500">Fechar</button>
      </div>
    </form>
  );
}

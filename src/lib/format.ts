export function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('pt-AO', { maximumFractionDigits: 0 }).format(Math.round(value))} Kz`;
}

export function formatCompact(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toLocaleString('pt-PT', { maximumFractionDigits: 1 })}k`;
  }
  return value.toLocaleString('pt-PT');
}

export function discountPercent(price: number, oldPrice?: number): number | null {
  if (!oldPrice || oldPrice <= price) return null;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

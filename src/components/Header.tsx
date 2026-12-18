import { useEffect, useRef, useState } from 'react';
import {
  Bike,
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Store,
  User,
  X,
} from 'lucide-react';
import { useStore } from '@/store/StoreContext';
import { useAuth } from '@/lib/auth';
import { useRouter } from '@/router';
import { useCategoryList } from '@/hooks/useCategoryList';
import { cn } from '@/lib/format';

function SearchBar({ mobile = false }: { mobile?: boolean }) {
  const [query, setQuery] = useState('');
  const { navigate } = useRouter();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/produtos?q=${encodeURIComponent(query)}`);
  };
  return (
    <form onSubmit={submit} className={cn('relative flex-1', mobile ? 'w-full' : 'max-w-xl')}>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Pesquisar produtos, marcas e categorias..."
        className="w-full rounded-full border border-neutral-200 bg-neutral-100 py-2.5 pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-600/15"
      />
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
    </form>
  );
}

function AccountDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { navigate } = useRouter();
  const { user, status, logout } = useAuth();

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const items = [
    { label: 'A minha conta', icon: User, to: '/conta' },
    { label: 'Encomendas', icon: Package, to: '/conta/encomendas' },
    { label: 'Lista de desejos', icon: Heart, to: '/conta/favoritos' },
    { label: 'Definições', icon: Settings, to: '/conta/definicoes' },
    ...(status === 'authenticated' ? [
      ...(user?.role === 'seller' || user?.role === 'admin' ? [{ label: 'Área do vendedor', icon: Store, to: '/vendedor' }] : []),
      ...(user?.role === 'admin' ? [{ label: 'Administração', icon: ShieldCheck, to: '/administracao' }] : []),
      ...(user?.role === 'courier' ? [{ label: 'Área do estafeta', icon: Bike, to: '/entregador' }] : []),
    ] : []),
  ];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 rounded-full p-2 text-neutral-700 transition-colors hover:bg-neutral-100"
        aria-label="Conta"
      >
        <User className="h-5 w-5" />
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-56 animate-fade-in overflow-hidden rounded-xl border border-neutral-200 bg-white py-2 shadow-xl shadow-neutral-200/70">
          <div className="border-b border-neutral-100 px-4 py-2.5">
            {user ? (
              <>
                <p className="text-sm font-semibold">{user.name}</p>
                <p className="text-xs text-neutral-400">{user.email}</p>
              </>
            ) : (
              <button onClick={() => { setOpen(false); navigate('/login'); }} className="text-sm font-semibold text-primary-700">
                Entrar ou criar conta
              </button>
            )}
          </div>
          {items.map(({ label, icon: Icon, to }) => (
            <button
              key={to}
              onClick={() => {
                setOpen(false);
                navigate(to);
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              <Icon className="h-4 w-4 text-neutral-400" />
              {label}
            </button>
          ))}
          <div className="border-t border-neutral-100 pt-2">
            {user ? (
              <button
                onClick={() => { setOpen(false); void logout().then(() => navigate('/')); }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-neutral-700 transition-colors hover:bg-neutral-50"
              >
                <LogOut className="h-4 w-4 text-neutral-400" />
                Sair
              </button>
            ) : (
              <button
                onClick={() => { setOpen(false); navigate('/login'); }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-neutral-700 transition-colors hover:bg-neutral-50"
              >
                <LogOut className="h-4 w-4 text-neutral-400" />
                Entrar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { user } = useAuth();
  const { cartCount, wishlist } = useStore();
  const { navigate, path } = useRouter();
  const { categories } = useCategoryList();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-6">
        <button onClick={() => navigate('/')} className="flex items-center gap-2" aria-label="Kikis — Início">
          <img src="/kikis-logo.svg" alt="Kikis" className="h-9 w-28 object-contain object-left" />
        </button>

        <div className="hidden flex-1 justify-center md:flex">
          <SearchBar />
        </div>

        <nav className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <button
            onClick={() => navigate('/conta/favoritos')}
            className="relative rounded-full p-2.5 text-neutral-700 transition-colors hover:bg-neutral-100"
            aria-label="Lista de desejos"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-error-500 px-1 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </button>
          <button
            onClick={() => navigate('/carrinho')}
            className="relative rounded-full p-2.5 text-neutral-700 transition-colors hover:bg-neutral-100"
            aria-label="Carrinho"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-600 px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
          <div className="hidden sm:block">
            <AccountDropdown />
          </div>
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-full p-2.5 text-neutral-700 hover:bg-neutral-100 sm:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </div>

      <div className="border-t border-neutral-100 bg-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="hidden items-center gap-1 overflow-x-auto py-2 text-sm lg:flex">
            {categories.map((c) => (
              <button
                key={c.slug}
                onClick={() => navigate(`/produtos?cat=${c.slug}`)}
                className={cn(
                  'whitespace-nowrap rounded-full px-4 py-2 font-medium transition-colors',
                  path === `/produtos?cat=${c.slug}`
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
                )}
              >
                {c.name}
              </button>
            ))}
            <span className="ml-auto whitespace-nowrap rounded-full bg-accent-50 px-4 py-2 text-xs font-semibold text-accent-600">
              Campanha de Inverno — até 40% de desconto
            </span>
          </div>
          {mobileOpen && (
            <div className="flex flex-col gap-2 py-3 sm:hidden">
              <SearchBar mobile />
              <div className="grid grid-cols-2 gap-1.5">
                {categories.map((c) => (
                  <button
                    key={c.slug}
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(`/produtos?cat=${c.slug}`);
                    }}
                    className="rounded-lg bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-700 active:bg-neutral-200"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 border-t border-neutral-100 pt-2">
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    navigate('/conta');
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-neutral-100 py-2 text-sm font-medium"
                >
                  <User className="h-4 w-4" /> Conta
                </button>
                {(user?.role === 'seller' || user?.role === 'admin') && (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    navigate('/vendedor');
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-neutral-100 py-2 text-sm font-medium"
                >
                  <Store className="h-4 w-4" /> Vendedor
                </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 border-t border-neutral-100 px-4 py-2 text-xs text-neutral-500">
        <MapPin className="h-3.5 w-3.5" />
        Entregar em <span className="font-semibold text-neutral-700">Angola</span>
      </div>
    </header>
  );
}

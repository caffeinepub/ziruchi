import { useRouter, useLocation } from '@tanstack/react-router';
import { Home, ShoppingBag, ShoppingCart, Heart, User } from 'lucide-react';
import { useGetCart } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/shop', icon: ShoppingBag, label: 'Shop' },
  { path: '/cart', icon: ShoppingCart, label: 'Cart' },
  { path: '/account', icon: Heart, label: 'Wishlist', tab: 'wishlist' },
  { path: '/account', icon: User, label: 'Account' },
];

export default function BottomNav() {
  const router = useRouter();
  const location = useLocation();
  const { identity } = useInternetIdentity();
  const { data: cart } = useGetCart();

  const cartCount = identity ? (cart?.items?.length ?? 0) : 0;

  const navigate = (path: string) => {
    router.navigate({ to: path });
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-luxury-surface border-t border-gold-subtle z-50 bottom-nav-safe">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path) && !(item.path === '/account' && location.pathname === '/');
          const isCart = item.label === 'Cart';

          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] justify-center rounded-lg transition-all ${
                active ? 'text-gold' : 'text-muted-foreground hover:text-gold-light'
              }`}
            >
              <div className="relative">
                <Icon size={22} strokeWidth={active ? 2 : 1.5} />
                {isCart && cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-gold text-luxury-black text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center font-inter">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-inter ${active ? 'text-gold' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

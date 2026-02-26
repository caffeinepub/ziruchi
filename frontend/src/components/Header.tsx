import { Link } from '@tanstack/react-router';
import LoginButton from './LoginButton';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-luxury-black border-b border-gold-subtle">
      <div className="flex items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center">
          <img
            src="/assets/generated/ziruchi-logo.dim_400x120.png"
            alt="ZIRUCHI"
            className="h-8 w-auto object-contain"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const parent = target.parentElement;
              if (parent) {
                parent.innerHTML = '<span class="font-playfair text-xl font-bold gold-gradient-text tracking-widest">ZIRUCHI</span>';
              }
            }}
          />
        </Link>
        <LoginButton />
      </div>
    </header>
  );
}

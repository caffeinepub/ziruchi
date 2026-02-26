import { useRef } from 'react';
import { useRouter } from '@tanstack/react-router';
import { ChevronRight, Sparkles, Flame, Leaf, Star } from 'lucide-react';
import { useAllProducts, useFeaturedProducts } from '../hooks/useQueries';
import { ProductCategory } from '../backend';
import ProductCard from '../components/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';

function ProductRowSkeleton() {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2 px-4">
      {[1, 2, 3].map(i => (
        <div key={i} className="min-w-[160px]">
          <Skeleton className="h-40 w-full rounded-lg bg-luxury-surface" />
          <Skeleton className="h-4 w-3/4 mt-2 bg-luxury-surface" />
          <Skeleton className="h-3 w-1/2 mt-1 bg-luxury-surface" />
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const collectionsRef = useRef<HTMLDivElement>(null);
  const { data: allProducts, isLoading } = useAllProducts();
  const { data: featuredProducts, isLoading: featuredLoading } = useFeaturedProducts();

  const bestSellers = featuredProducts?.slice(0, 6) ?? [];
  const luxuryCollection = allProducts?.filter(p =>
    p.category === ProductCategory.luxuryAttar || p.price >= 100000n
  ) ?? [];
  const attars = allProducts?.filter(p => p.category === ProductCategory.luxuryAttar) ?? [];
  const newLaunches = allProducts?.filter(p => p.isLimitedEdition) ?? [];

  const scrollToCollections = () => {
    collectionsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const collections = [
    { title: 'Best Sellers', icon: Star, products: bestSellers, loading: featuredLoading },
    { title: 'Luxury Collection', icon: Sparkles, products: luxuryCollection, loading: isLoading },
    { title: 'Attars & Alcohol-Free', icon: Leaf, products: attars, loading: isLoading },
    { title: 'New Launches', icon: Flame, products: newLaunches, loading: isLoading, badge: 'new' as const },
  ];

  return (
    <div className="page-fade-in">
      {/* Hero Banner */}
      <section className="relative overflow-hidden">
        <div className="relative aspect-[2/1] min-h-[220px]">
          <img
            src="/assets/generated/hero-banner.dim_1200x600.png"
            alt="ZIRUCHI Hero"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80" />
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-6 px-6 text-center">
            <p className="font-inter text-[10px] tracking-[0.3em] text-gold uppercase mb-2">
              Premium Indian Fragrances
            </p>
            <h1 className="font-playfair text-xl font-bold text-white leading-tight mb-1">
              A Signature That
            </h1>
            <h1 className="font-playfair text-xl font-bold gold-gradient-text leading-tight mb-4">
              Speaks Without Words
            </h1>
            <div className="flex gap-3">
              <button
                onClick={() => router.navigate({ to: '/shop' })}
                className="btn-gold px-5 py-2 rounded text-xs font-inter font-semibold"
              >
                Shop Now
              </button>
              <button
                onClick={scrollToCollections}
                className="btn-gold-outline px-5 py-2 rounded text-xs font-inter font-semibold"
              >
                Explore Fragrances
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="px-4 py-3">
        <img
          src="/assets/generated/divider-gold.dim_800x40.png"
          alt=""
          className="w-full h-6 object-contain opacity-60"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>

      {/* Collections */}
      <div ref={collectionsRef} className="space-y-6 pb-4">
        {collections.map((collection) => {
          const Icon = collection.icon;
          return (
            <section key={collection.title}>
              <div className="flex items-center justify-between px-4 mb-3">
                <div className="flex items-center gap-2">
                  <Icon size={16} className="text-gold" />
                  <h2 className="font-playfair text-lg font-semibold text-foreground">
                    {collection.title}
                  </h2>
                </div>
                <button
                  onClick={() => router.navigate({ to: '/shop' })}
                  className="flex items-center gap-0.5 text-gold text-xs font-inter"
                >
                  View All <ChevronRight size={12} />
                </button>
              </div>

              {collection.loading ? (
                <ProductRowSkeleton />
              ) : collection.products.length === 0 ? (
                <p className="px-4 text-muted-foreground font-inter text-sm">No products available</p>
              ) : (
                <div className="flex gap-3 overflow-x-auto pb-2 px-4 scrollbar-hide">
                  {collection.products.map((product) => (
                    <div key={product.id.toString()} className="min-w-[160px] max-w-[160px]">
                      <ProductCard product={product} showBadge={collection.badge} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Special Features Banner */}
      <section className="mx-4 mb-6 rounded-lg overflow-hidden border border-gold-subtle bg-luxury-surface">
        <div className="p-4">
          <p className="font-inter text-[10px] tracking-widest text-gold uppercase mb-1">Discover More</p>
          <h3 className="font-playfair text-base font-semibold text-foreground mb-3">
            Explore Our Special Collections
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Limited Edition', path: '/limited-edition', emoji: '✨' },
              { label: 'Festival Combos', path: '/festival-combos', emoji: '🎁' },
              { label: 'Fragrance Quiz', path: '/quiz', emoji: '🧪' },
              { label: 'Subscribe & Save', path: '/subscription', emoji: '♾️' },
            ].map(item => (
              <button
                key={item.path}
                onClick={() => router.navigate({ to: item.path })}
                className="flex items-center gap-2 p-2.5 rounded bg-luxury-black border border-gold-subtle hover:border-gold/50 transition-all text-left"
              >
                <span className="text-base">{item.emoji}</span>
                <span className="font-inter text-xs text-gold-light font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gold-subtle px-4 py-6 text-center">
        <p className="font-playfair text-sm gold-gradient-text font-semibold mb-1">ZIRUCHI</p>
        <p className="font-inter text-xs text-muted-foreground mb-3">
          Luxury Fragrances · Made in India
        </p>
        <p className="font-inter text-[10px] text-muted-foreground">
          © {new Date().getFullYear()} ZIRUCHI. All rights reserved.
        </p>
        <p className="font-inter text-[10px] text-muted-foreground mt-1">
          Built with ❤️ using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'ziruchi-app')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}

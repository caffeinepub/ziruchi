import { useRouter } from '@tanstack/react-router';
import { Flame, Clock } from 'lucide-react';
import { useAllProducts } from '../hooks/useQueries';
import ProductCard from '../components/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';

export default function LimitedEdition() {
  const router = useRouter();
  const { data: allProducts, isLoading } = useAllProducts();

  const limitedProducts = allProducts?.filter(p => p.isLimitedEdition) ?? [];

  return (
    <div className="page-fade-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-luxury-surface border-b border-gold-subtle px-4 pt-6 pb-5">
        <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Flame size={18} className="text-gold animate-pulse" />
            <span className="font-inter text-[10px] tracking-[0.3em] text-gold uppercase">Exclusive Drops</span>
          </div>
          <h1 className="font-playfair text-2xl font-bold text-foreground mb-1">Limited Edition</h1>
          <p className="font-inter text-xs text-muted-foreground">
            Rare fragrances crafted for the discerning few. Once gone, they're gone forever.
          </p>
        </div>
      </div>

      {/* Urgency Banner */}
      <div className="mx-4 mt-4 mb-4 bg-gold/10 border border-gold/30 rounded-xl p-3 flex items-center gap-3">
        <Clock size={16} className="text-gold flex-shrink-0" />
        <div>
          <p className="font-inter text-xs font-semibold text-gold">Limited Stock Available</p>
          <p className="font-inter text-[10px] text-muted-foreground">
            These exclusive fragrances are available in limited quantities only.
          </p>
        </div>
      </div>

      {/* Products */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 px-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i}>
              <Skeleton className="aspect-square w-full rounded-lg bg-luxury-surface" />
              <Skeleton className="h-4 w-3/4 mt-2 bg-luxury-surface" />
            </div>
          ))}
        </div>
      ) : limitedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <Flame size={40} className="text-gold/30 mb-3" />
          <p className="font-playfair text-lg text-muted-foreground mb-2">No limited editions right now</p>
          <p className="font-inter text-sm text-muted-foreground mb-4">
            Check back soon for exclusive drops
          </p>
          <button
            onClick={() => router.navigate({ to: '/shop' })}
            className="btn-gold px-6 py-2.5 rounded font-inter font-semibold"
          >
            Browse All Fragrances
          </button>
        </div>
      ) : (
        <div className="px-4 pb-4">
          <p className="font-inter text-xs text-muted-foreground mb-3">
            {limitedProducts.length} exclusive fragrance{limitedProducts.length !== 1 ? 's' : ''} available
          </p>
          <div className="grid grid-cols-2 gap-3">
            {limitedProducts.map(product => (
              <div key={product.id.toString()} className="relative">
                <div className="absolute top-2 left-2 z-10 bg-gold text-luxury-black text-[9px] font-bold px-1.5 py-0.5 rounded font-inter tracking-wider">
                  LIMITED
                </div>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

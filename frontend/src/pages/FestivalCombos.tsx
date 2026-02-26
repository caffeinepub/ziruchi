import { useRouter } from '@tanstack/react-router';
import { Gift, Sparkles } from 'lucide-react';
import { useProductsByCategory } from '../hooks/useQueries';
import { ProductCategory } from '../backend';
import ProductCard from '../components/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';

export default function FestivalCombos() {
  const router = useRouter();
  const { data: combos, isLoading } = useProductsByCategory(ProductCategory.comboPack);

  return (
    <div className="page-fade-in">
      {/* Festive Header */}
      <div className="relative overflow-hidden bg-luxury-surface border-b border-gold-subtle px-4 pt-6 pb-5">
        <div className="absolute inset-0 bg-gradient-to-br from-luxury-brown/30 to-transparent" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Gift size={18} className="text-gold" />
            <span className="font-inter text-[10px] tracking-[0.3em] text-gold uppercase">Festive Gifting</span>
          </div>
          <h1 className="font-playfair text-2xl font-bold text-foreground mb-1">Festival Combos</h1>
          <p className="font-inter text-xs text-muted-foreground">
            Curated gift sets for every celebration. Perfect for Diwali, Eid, weddings, and more.
          </p>
        </div>
      </div>

      {/* Gold Divider */}
      <div className="px-4 py-3">
        <img
          src="/assets/generated/divider-gold.dim_800x40.png"
          alt=""
          className="w-full h-5 object-contain opacity-50"
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
      </div>

      {/* Festival Highlights */}
      <div className="px-4 mb-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            { emoji: '🪔', label: 'Diwali' },
            { emoji: '🌙', label: 'Eid' },
            { emoji: '💍', label: 'Wedding' },
          ].map(item => (
            <div
              key={item.label}
              className="card-luxury rounded-xl p-3 text-center border border-gold/20"
            >
              <span className="text-2xl">{item.emoji}</span>
              <p className="font-inter text-xs text-gold-light mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Combo Products */}
      <div className="px-4 pb-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={14} className="text-gold" />
          <h2 className="font-playfair text-lg font-semibold text-foreground">Gift Sets</h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i}>
                <Skeleton className="aspect-square w-full rounded-lg bg-luxury-surface" />
                <Skeleton className="h-4 w-3/4 mt-2 bg-luxury-surface" />
              </div>
            ))}
          </div>
        ) : combos && combos.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {combos.map(product => (
              <ProductCard key={product.id.toString()} product={product} />
            ))}
          </div>
        ) : (
          <div className="card-luxury rounded-xl p-8 text-center">
            <Gift size={32} className="text-gold/40 mx-auto mb-3" />
            <p className="font-playfair text-base text-muted-foreground mb-2">No combo packs available</p>
            <button
              onClick={() => router.navigate({ to: '/shop' })}
              className="btn-gold px-4 py-2 rounded font-inter text-sm font-semibold"
            >
              Browse All
            </button>
          </div>
        )}
      </div>

      {/* Why Gift ZIRUCHI */}
      <div className="mx-4 mb-6 card-luxury rounded-xl p-4">
        <h3 className="font-playfair text-base font-semibold text-foreground mb-3">Why Gift ZIRUCHI?</h3>
        <div className="space-y-2">
          {[
            { icon: '✨', text: 'Premium luxury packaging included' },
            { icon: '🎀', text: 'Elegant gift wrapping available' },
            { icon: '💌', text: 'Personalized message card' },
            { icon: '🚀', text: 'Express delivery for festivals' },
          ].map(item => (
            <div key={item.text} className="flex items-center gap-2">
              <span className="text-sm">{item.icon}</span>
              <p className="font-inter text-xs text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

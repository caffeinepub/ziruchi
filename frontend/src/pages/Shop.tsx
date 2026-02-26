import { useState } from 'react';
import { useAllProducts, useProductsByCategory, useFeaturedProducts } from '../hooks/useQueries';
import { ProductCategory } from '../backend';
import ProductCard from '../components/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { SlidersHorizontal } from 'lucide-react';

type FilterTab = 'all' | 'bestSellers' | 'luxury' | 'attars' | 'newLaunches' | 'bodyMist';

const filterTabs: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'bestSellers', label: 'Best Sellers' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'attars', label: 'Attars' },
  { id: 'newLaunches', label: 'New' },
  { id: 'bodyMist', label: 'Body Mist' },
];

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 px-4">
      {[1, 2, 3, 4, 5, 6].map(i => (
        <div key={i}>
          <Skeleton className="aspect-square w-full rounded-lg bg-luxury-surface" />
          <Skeleton className="h-4 w-3/4 mt-2 bg-luxury-surface" />
          <Skeleton className="h-3 w-1/2 mt-1 bg-luxury-surface" />
        </div>
      ))}
    </div>
  );
}

export default function Shop() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const { data: allProducts, isLoading: allLoading } = useAllProducts();
  const { data: featuredProducts, isLoading: featuredLoading } = useFeaturedProducts();
  const { data: attarProducts, isLoading: attarLoading } = useProductsByCategory(ProductCategory.luxuryAttar);
  const { data: bodyMistProducts, isLoading: bodyMistLoading } = useProductsByCategory(ProductCategory.bodyMist);

  const getProducts = () => {
    switch (activeFilter) {
      case 'bestSellers': return featuredProducts ?? [];
      case 'luxury': return (allProducts ?? []).filter(p => p.category === ProductCategory.luxuryAttar || p.price >= 100000n);
      case 'attars': return attarProducts ?? [];
      case 'newLaunches': return (allProducts ?? []).filter(p => p.isLimitedEdition);
      case 'bodyMist': return bodyMistProducts ?? [];
      default: return allProducts ?? [];
    }
  };

  const isLoading = allLoading || featuredLoading || attarLoading || bodyMistLoading;
  const products = getProducts();

  return (
    <div className="page-fade-in">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-foreground">Our Fragrances</h1>
          <p className="font-inter text-xs text-muted-foreground mt-0.5">
            {products.length} products
          </p>
        </div>
        <div className="w-9 h-9 rounded-full bg-luxury-surface border border-gold-subtle flex items-center justify-center">
          <SlidersHorizontal size={16} className="text-gold" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-hide">
        {filterTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-inter font-medium transition-all flex-shrink-0 ${
              activeFilter === tab.id
                ? 'btn-gold'
                : 'bg-luxury-surface border border-gold-subtle text-muted-foreground hover:text-gold-light hover:border-gold/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {isLoading ? (
        <GridSkeleton />
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <p className="font-playfair text-lg text-muted-foreground mb-2">No products found</p>
          <p className="font-inter text-sm text-muted-foreground">Try a different filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-4 pb-4">
          {products.map(product => (
            <ProductCard key={product.id.toString()} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

import { useRouter } from '@tanstack/react-router';
import { ShoppingCart, Clock, Loader2 } from 'lucide-react';
import { Product } from '../backend';
import { getProductImage, getCategoryLabel, formatPrice } from '../utils/productImages';
import { useAddToCart } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
  showBadge?: 'limited' | 'new' | 'featured';
}

export default function ProductCard({ product, showBadge }: ProductCardProps) {
  const router = useRouter();
  const { identity } = useInternetIdentity();
  const addToCart = useAddToCart();

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!identity) {
      toast.error('Please login to add items to cart');
      return;
    }
    try {
      await addToCart.mutateAsync({ productId: product.id, quantity: 1n });
      toast.success(`${product.name} added to cart!`);
    } catch (err: unknown) {
      const error = err as Error;
      toast.error(error?.message || 'Failed to add to cart');
    }
  };

  const handleCardClick = () => {
    router.navigate({ to: '/product/$id', params: { id: product.id.toString() } });
  };

  const fragranceLabel = product.fragranceType.charAt(0).toUpperCase() + product.fragranceType.slice(1);

  return (
    <div
      onClick={handleCardClick}
      className="card-luxury product-card-hover rounded-lg overflow-hidden cursor-pointer"
    >
      {/* Image */}
      <div className="relative aspect-square bg-luxury-black overflow-hidden">
        <img
          src={getProductImage(product.category)}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isLimitedEdition && (
            <span className="bg-gold text-luxury-black text-[9px] font-bold px-1.5 py-0.5 rounded font-inter tracking-wider">
              LIMITED
            </span>
          )}
          {showBadge === 'new' && (
            <span className="bg-luxury-brown text-gold-light text-[9px] font-bold px-1.5 py-0.5 rounded font-inter tracking-wider border border-gold-subtle">
              NEW
            </span>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-gold font-inter font-medium tracking-wider uppercase">
            {fragranceLabel}
          </span>
          <span className="text-[10px] text-muted-foreground font-inter flex items-center gap-0.5">
            <Clock size={10} />
            {product.longevity}
          </span>
        </div>

        <h3 className="font-playfair text-sm font-semibold text-foreground mb-1 leading-tight">
          {product.name}
        </h3>

        <p className="text-[10px] text-muted-foreground font-inter mb-2">
          {getCategoryLabel(product.category)}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-gold font-inter font-bold text-sm">
            {formatPrice(product.price)}
          </span>
          <button
            onClick={handleAddToCart}
            disabled={addToCart.isPending}
            className="btn-gold text-[10px] px-2 py-1.5 rounded flex items-center gap-1 min-h-[32px]"
          >
            {addToCart.isPending ? (
              <Loader2 size={10} className="animate-spin" />
            ) : (
              <ShoppingCart size={10} />
            )}
            Add
          </button>
        </div>
      </div>
    </div>
  );
}

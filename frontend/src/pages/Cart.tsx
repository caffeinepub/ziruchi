import { useState } from 'react';
import { useRouter } from '@tanstack/react-router';
import { Trash2, Tag, Loader2, ShoppingBag } from 'lucide-react';
import { useGetCart, useRemoveFromCart, useAllProducts, useApplyCoupon, useAddToCart } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { formatPrice } from '../utils/productImages';
import QuantityStepper from '../components/QuantityStepper';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export default function Cart() {
  const router = useRouter();
  const { identity } = useInternetIdentity();
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: bigint } | null>(null);

  const { data: cart, isLoading: cartLoading } = useGetCart();
  const { data: allProducts } = useAllProducts();
  const removeFromCart = useRemoveFromCart();
  const addToCart = useAddToCart();
  const applyCoupon = useApplyCoupon();

  if (!identity) {
    return (
      <div className="page-fade-in flex flex-col items-center justify-center py-16 px-4 text-center">
        <ShoppingBag size={48} className="text-gold/40 mb-4" />
        <h2 className="font-playfair text-xl font-bold text-foreground mb-2">Your Cart</h2>
        <p className="font-inter text-sm text-muted-foreground mb-6">Please login to view your cart</p>
        <button
          onClick={() => router.navigate({ to: '/account' })}
          className="btn-gold px-6 py-2.5 rounded font-inter font-semibold"
        >
          Login
        </button>
      </div>
    );
  }

  if (cartLoading) {
    return (
      <div className="page-fade-in px-4 pt-4 space-y-3">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-24 w-full bg-luxury-surface rounded-lg" />
        ))}
      </div>
    );
  }

  const cartItems = cart?.items ?? [];

  if (cartItems.length === 0) {
    return (
      <div className="page-fade-in flex flex-col items-center justify-center py-16 px-4 text-center">
        <ShoppingBag size={48} className="text-gold/40 mb-4" />
        <h2 className="font-playfair text-xl font-bold text-foreground mb-2">Your cart is empty</h2>
        <p className="font-inter text-sm text-muted-foreground mb-6">
          Discover our luxurious fragrances and add them to your cart
        </p>
        <button
          onClick={() => router.navigate({ to: '/shop' })}
          className="btn-gold px-6 py-2.5 rounded font-inter font-semibold"
        >
          Shop Now
        </button>
      </div>
    );
  }

  const getProduct = (productId: bigint) => allProducts?.find(p => p.id === productId);

  const subtotal = cartItems.reduce((sum, item) => {
    const product = getProduct(item.productId);
    return sum + (product ? product.price * item.quantity : 0n);
  }, 0n);

  const discount = appliedCoupon?.discount ?? 0n;
  const total = subtotal > discount ? subtotal - discount : 0n;

  const handleRemove = async (productId: bigint) => {
    try {
      await removeFromCart.mutateAsync(productId);
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to remove item');
    }
  };

  const handleQuantityChange = async (productId: bigint, newQty: number) => {
    try {
      await addToCart.mutateAsync({ productId, quantity: BigInt(newQty) });
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to update quantity');
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const discountAmount = await applyCoupon.mutateAsync({
        totalAmount: subtotal,
        couponCode: couponCode.trim().toUpperCase(),
      });
      setAppliedCoupon({ code: couponCode.trim().toUpperCase(), discount: discountAmount });
      toast.success(`Coupon applied! You save ${formatPrice(discountAmount)}`);
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Invalid coupon code');
    }
  };

  const handleProceedToCheckout = () => {
    // Store coupon info in sessionStorage for checkout page
    sessionStorage.setItem('checkout_discount', discount.toString());
    sessionStorage.setItem('checkout_coupon', appliedCoupon?.code ?? '');
    router.navigate({ to: '/checkout' });
  };

  return (
    <div className="page-fade-in">
      <div className="px-4 pt-4 pb-2">
        <h1 className="font-playfair text-2xl font-bold text-foreground">Your Cart</h1>
        <p className="font-inter text-xs text-muted-foreground">
          {cartItems.length} item{cartItems.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Cart Items */}
      <div className="px-4 space-y-3 mb-4">
        {cartItems.map(item => {
          const product = getProduct(item.productId);
          if (!product) return null;
          const lineTotal = product.price * item.quantity;
          const imgKey =
            product.category === 'eauDeParfum'
              ? 'edp'
              : product.category === 'eauDeToilette'
              ? 'edt'
              : product.category === 'luxuryAttar'
              ? 'attar'
              : product.category === 'bodyMist'
              ? 'bodymist'
              : 'combo';

          return (
            <div key={item.productId.toString()} className="card-luxury rounded-xl p-3 flex gap-3">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-luxury-black flex-shrink-0">
                <img
                  src={`/assets/generated/product-${imgKey}.dim_600x600.png`}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-playfair text-sm font-semibold text-foreground truncate">
                      {product.name}
                    </p>
                    <p className="font-inter text-xs text-muted-foreground">
                      {formatPrice(product.price)} each
                    </p>
                  </div>
                  <button
                    onClick={() => handleRemove(item.productId)}
                    className="text-muted-foreground hover:text-destructive transition-colors ml-2 flex-shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <QuantityStepper
                    quantity={Number(item.quantity)}
                    onChange={qty => handleQuantityChange(item.productId, qty)}
                    max={Number(product.stock)}
                  />
                  <p className="font-inter font-bold text-sm text-gold">{formatPrice(lineTotal)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Coupon */}
      <div className="px-4 mb-4">
        <div className="card-luxury rounded-xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <Tag size={14} className="text-gold" />
            <p className="font-inter text-sm font-medium text-foreground">Apply Coupon</p>
          </div>
          {appliedCoupon ? (
            <div className="flex items-center justify-between bg-green-400/10 border border-green-400/30 rounded-lg px-3 py-2">
              <p className="font-inter text-sm text-green-400 font-medium">{appliedCoupon.code} applied!</p>
              <button
                onClick={() => {
                  setAppliedCoupon(null);
                  setCouponCode('');
                }}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                value={couponCode}
                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="bg-luxury-black border-gold-subtle text-foreground placeholder:text-muted-foreground text-sm flex-1"
                onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
              />
              <button
                onClick={handleApplyCoupon}
                disabled={applyCoupon.isPending || !couponCode.trim()}
                className="btn-gold px-4 py-2 rounded font-inter text-sm font-semibold flex items-center gap-1.5 flex-shrink-0"
              >
                {applyCoupon.isPending ? <Loader2 size={14} className="animate-spin" /> : null}
                Apply
              </button>
            </div>
          )}
          <p className="font-inter text-[10px] text-muted-foreground mt-1.5">
            Try: ZIRUCHI10, WELCOME15, FESTIVE20
          </p>
        </div>
      </div>

      {/* Order Summary */}
      <div className="px-4 mb-4">
        <div className="card-luxury rounded-xl p-4 space-y-2">
          <h3 className="font-playfair text-base font-semibold text-foreground mb-3">Order Summary</h3>
          <div className="flex justify-between">
            <span className="font-inter text-sm text-muted-foreground">Subtotal</span>
            <span className="font-inter text-sm text-foreground">{formatPrice(subtotal)}</span>
          </div>
          {discount > 0n && (
            <div className="flex justify-between">
              <span className="font-inter text-sm text-green-400">Discount</span>
              <span className="font-inter text-sm text-green-400">-{formatPrice(discount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="font-inter text-sm text-muted-foreground">Delivery</span>
            <span className="font-inter text-sm text-green-400">FREE</span>
          </div>
          <div className="border-t border-gold-subtle pt-2 flex justify-between">
            <span className="font-inter font-bold text-foreground">Total</span>
            <span className="font-playfair font-bold text-lg text-gold">{formatPrice(total)}</span>
          </div>
        </div>
      </div>

      {/* Checkout Button */}
      <div className="px-4 pb-4">
        <button
          onClick={handleProceedToCheckout}
          className="btn-gold w-full py-3.5 rounded-xl font-inter font-bold text-base"
        >
          Proceed to Checkout · {formatPrice(total)}
        </button>
      </div>
    </div>
  );
}

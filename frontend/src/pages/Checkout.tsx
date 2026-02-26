import { useState } from 'react';
import { useRouter } from '@tanstack/react-router';
import { MapPin, Plus, Loader2 } from 'lucide-react';
import {
  useGetCart,
  useAllProducts,
  useGetCallerUserProfile,
  usePlaceOrder,
  useAddAddress,
} from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { PaymentMethod, OrderItem } from '../backend';
import { formatPrice } from '../utils/productImages';
import PaymentMethodSelector from '../components/PaymentMethodSelector';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function Checkout() {
  const router = useRouter();
  const { identity } = useInternetIdentity();

  // Read coupon info stored by Cart page
  const discountAmount = BigInt(sessionStorage.getItem('checkout_discount') ?? '0');
  const couponCode = sessionStorage.getItem('checkout_coupon') ?? '';

  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [newAddress, setNewAddress] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.upi);

  const { data: cart } = useGetCart();
  const { data: allProducts } = useAllProducts();
  const { data: profile } = useGetCallerUserProfile();
  const placeOrder = usePlaceOrder();
  const addAddress = useAddAddress();

  if (!identity) {
    return (
      <div className="page-fade-in flex flex-col items-center justify-center py-16 px-4 text-center">
        <p className="font-playfair text-xl text-foreground mb-4">Please login to checkout</p>
        <button
          onClick={() => router.navigate({ to: '/account' })}
          className="btn-gold px-6 py-2.5 rounded font-inter font-semibold"
        >
          Login
        </button>
      </div>
    );
  }

  const cartItems = cart?.items ?? [];
  const getProduct = (productId: bigint) => allProducts?.find(p => p.id === productId);

  const subtotal = cartItems.reduce((sum, item) => {
    const product = getProduct(item.productId);
    return sum + (product ? product.price * item.quantity : 0n);
  }, 0n);

  const total = subtotal > discountAmount ? subtotal - discountAmount : 0n;

  const handleAddAddress = async () => {
    if (!newAddress.trim()) return;
    try {
      await addAddress.mutateAsync(newAddress.trim());
      setSelectedAddress(newAddress.trim());
      setNewAddress('');
      setShowAddressForm(false);
      toast.success('Address saved!');
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to save address');
    }
  };

  const handlePlaceOrder = async () => {
    const addresses = profile?.savedAddresses ?? [];
    const address = selectedAddress || addresses[0];
    if (!address) {
      toast.error('Please add a delivery address');
      return;
    }
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    const orderItems: OrderItem[] = cartItems
      .map(item => {
        const product = getProduct(item.productId);
        if (!product) return null;
        return {
          productId: item.productId,
          productName: product.name,
          price: product.price,
          quantity: item.quantity,
          subtotal: product.price * item.quantity,
        };
      })
      .filter((x): x is OrderItem => x !== null);

    try {
      const result = await placeOrder.mutateAsync({
        items: orderItems,
        totalAmount: subtotal,
        couponApplied: couponCode || null,
        discountAmount,
        paymentMethod,
      });
      // Clear checkout session data
      sessionStorage.removeItem('checkout_discount');
      sessionStorage.removeItem('checkout_coupon');
      toast.success('Order placed successfully!');
      router.navigate({
        to: '/order-confirmation/$orderId',
        params: { orderId: result.orderId.toString() },
      });
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to place order');
    }
  };

  const addresses = profile?.savedAddresses ?? [];
  const activeAddress = selectedAddress ?? addresses[0] ?? null;

  return (
    <div className="page-fade-in">
      <div className="px-4 pt-4 pb-3">
        <h1 className="font-playfair text-2xl font-bold text-foreground">Checkout</h1>
      </div>

      {/* Delivery Address */}
      <div className="px-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <MapPin size={16} className="text-gold" />
          <h2 className="font-inter font-semibold text-sm text-foreground">Delivery Address</h2>
        </div>

        {addresses.length > 0 && (
          <div className="space-y-2 mb-3">
            {addresses.map((addr, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedAddress(addr)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  activeAddress === addr
                    ? 'border-gold bg-gold/10'
                    : 'border-gold-subtle bg-luxury-surface hover:border-gold/50'
                }`}
              >
                <p className="font-inter text-sm text-foreground">{addr}</p>
              </button>
            ))}
          </div>
        )}

        {showAddressForm ? (
          <div className="space-y-2">
            <Input
              value={newAddress}
              onChange={e => setNewAddress(e.target.value)}
              placeholder="Enter full delivery address"
              className="bg-luxury-black border-gold-subtle text-foreground placeholder:text-muted-foreground text-sm"
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddAddress}
                disabled={addAddress.isPending}
                className="btn-gold flex-1 py-2 rounded font-inter text-sm font-semibold flex items-center justify-center gap-1.5"
              >
                {addAddress.isPending && <Loader2 size={14} className="animate-spin" />}
                Save Address
              </button>
              <button
                onClick={() => setShowAddressForm(false)}
                className="btn-gold-outline flex-1 py-2 rounded font-inter text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAddressForm(true)}
            className="flex items-center gap-2 text-gold text-sm font-inter font-medium"
          >
            <Plus size={14} />
            Add New Address
          </button>
        )}
      </div>

      {/* Payment Method */}
      <div className="px-4 mb-4">
        <h2 className="font-inter font-semibold text-sm text-foreground mb-3">Payment Method</h2>
        <PaymentMethodSelector selected={paymentMethod} onChange={setPaymentMethod} />
      </div>

      {/* Order Summary */}
      <div className="px-4 mb-4">
        <div className="card-luxury rounded-xl p-4">
          <h3 className="font-playfair text-base font-semibold text-foreground mb-3">Order Summary</h3>
          <div className="space-y-2">
            {cartItems.map(item => {
              const product = getProduct(item.productId);
              if (!product) return null;
              return (
                <div key={item.productId.toString()} className="flex justify-between">
                  <span className="font-inter text-sm text-muted-foreground">
                    {product.name} × {item.quantity.toString()}
                  </span>
                  <span className="font-inter text-sm text-foreground">
                    {formatPrice(product.price * item.quantity)}
                  </span>
                </div>
              );
            })}
            <div className="border-t border-gold-subtle pt-2 space-y-1">
              <div className="flex justify-between">
                <span className="font-inter text-sm text-muted-foreground">Subtotal</span>
                <span className="font-inter text-sm text-foreground">{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0n && (
                <div className="flex justify-between">
                  <span className="font-inter text-sm text-green-400">
                    Discount {couponCode ? `(${couponCode})` : ''}
                  </span>
                  <span className="font-inter text-sm text-green-400">-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="font-inter text-sm text-muted-foreground">Delivery</span>
                <span className="font-inter text-sm text-green-400">FREE</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="font-inter font-bold text-foreground">Total</span>
                <span className="font-playfair font-bold text-lg text-gold">{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Place Order */}
      <div className="px-4 pb-4">
        <button
          onClick={handlePlaceOrder}
          disabled={placeOrder.isPending || cartItems.length === 0}
          className="btn-gold w-full py-3.5 rounded-xl font-inter font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {placeOrder.isPending && <Loader2 size={18} className="animate-spin" />}
          {placeOrder.isPending ? 'Placing Order...' : `Place Order · ${formatPrice(total)}`}
        </button>
      </div>
    </div>
  );
}

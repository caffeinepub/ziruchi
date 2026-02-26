import { useParams, useRouter } from '@tanstack/react-router';
import { CheckCircle, Package, ShoppingBag, Star } from 'lucide-react';
import { useOrder } from '../hooks/useQueries';
import { formatPrice } from '../utils/productImages';
import { Skeleton } from '@/components/ui/skeleton';

const paymentLabels: Record<string, string> = {
  upi: 'UPI',
  debitCard: 'Debit Card',
  creditCard: 'Credit Card',
  netBanking: 'Net Banking',
};

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrderConfirmation() {
  const { orderId } = useParams({ from: '/order-confirmation/$orderId' });
  const router = useRouter();
  const { data: order, isLoading } = useOrder(BigInt(orderId));

  if (isLoading) {
    return (
      <div className="page-fade-in px-4 pt-8 space-y-4">
        <Skeleton className="h-20 w-20 rounded-full mx-auto bg-luxury-surface" />
        <Skeleton className="h-8 w-3/4 mx-auto bg-luxury-surface" />
        <Skeleton className="h-40 w-full bg-luxury-surface rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="page-fade-in flex flex-col items-center justify-center py-16 px-4 text-center">
        <p className="font-playfair text-xl text-muted-foreground mb-4">Order not found</p>
        <button
          onClick={() => router.navigate({ to: '/shop' })}
          className="btn-gold px-6 py-2.5 rounded font-inter font-semibold"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  const date = new Date(Number(order.createdAt) / 1_000_000);
  const formattedDate = date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="page-fade-in px-4 pt-6 pb-4">
      {/* Success Icon */}
      <div className="flex flex-col items-center text-center mb-6">
        <div className="w-20 h-20 rounded-full bg-green-400/10 border-2 border-green-400/40 flex items-center justify-center mb-4 animate-pulse-gold">
          <CheckCircle size={40} className="text-green-400" />
        </div>
        <h1 className="font-playfair text-2xl font-bold text-foreground mb-1">Order Confirmed!</h1>
        <p className="font-inter text-sm text-muted-foreground">
          Thank you for your purchase. Your fragrance is on its way!
        </p>
      </div>

      {/* Order ID Card */}
      <div className="card-luxury rounded-xl p-4 mb-4 text-center border border-gold/30">
        <p className="font-inter text-xs text-muted-foreground uppercase tracking-wider mb-1">Order ID</p>
        <p className="font-playfair text-xl font-bold text-gold">#{order.id.toString()}</p>
        <p className="font-inter text-xs text-muted-foreground mt-1">{formattedDate}</p>
      </div>

      {/* Items */}
      <div className="card-luxury rounded-xl p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Package size={16} className="text-gold" />
          <h2 className="font-inter font-semibold text-sm text-foreground">Items Ordered</h2>
        </div>
        <div className="space-y-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center">
              <div>
                <p className="font-inter text-sm text-foreground">{item.productName}</p>
                <p className="font-inter text-xs text-muted-foreground">Qty: {item.quantity.toString()}</p>
              </div>
              <p className="font-inter text-sm text-gold-light">{formatPrice(item.subtotal)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-gold-subtle mt-3 pt-3 space-y-1">
          {order.discountAmount > 0n && (
            <div className="flex justify-between">
              <span className="font-inter text-xs text-green-400">
                Discount {order.couponApplied ? `(${order.couponApplied})` : ''}
              </span>
              <span className="font-inter text-xs text-green-400">-{formatPrice(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="font-inter font-bold text-sm text-foreground">Total Paid</span>
            <span className="font-playfair font-bold text-base text-gold">{formatPrice(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Payment & Status */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="card-luxury rounded-xl p-3 text-center">
          <p className="font-inter text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Payment</p>
          <p className="font-inter text-sm font-semibold text-foreground">
            {paymentLabels[order.paymentMethod] ?? order.paymentMethod}
          </p>
        </div>
        <div className="card-luxury rounded-xl p-3 text-center">
          <p className="font-inter text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Status</p>
          <p className="font-inter text-sm font-semibold text-amber-400">
            {statusLabels[order.status] ?? order.status}
          </p>
        </div>
      </div>

      {/* Delivery Info */}
      <div className="card-luxury rounded-xl p-4 mb-6 flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Star size={14} className="text-gold" />
        </div>
        <div>
          <p className="font-inter text-sm font-semibold text-foreground mb-0.5">Estimated Delivery</p>
          <p className="font-inter text-xs text-muted-foreground">
            Your order will be delivered in 5–7 business days. You will receive updates on your order status.
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="space-y-3">
        <button
          onClick={() => router.navigate({ to: '/account' })}
          className="btn-gold-outline w-full py-3 rounded-xl font-inter font-semibold text-sm"
        >
          View Order History
        </button>
        <button
          onClick={() => router.navigate({ to: '/shop' })}
          className="btn-gold w-full py-3 rounded-xl font-inter font-semibold text-sm flex items-center justify-center gap-2"
        >
          <ShoppingBag size={16} />
          Continue Shopping
        </button>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { ChevronDown, ChevronUp, Package } from 'lucide-react';
import { AppOrder, OrderStatus } from '../backend';
import { formatPrice } from '../utils/productImages';

interface OrderHistoryItemProps {
  order: AppOrder;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  [OrderStatus.pending]: { label: 'Pending', color: 'text-amber-400 bg-amber-400/10 border-amber-400/30' },
  [OrderStatus.processing]: { label: 'Processing', color: 'text-blue-400 bg-blue-400/10 border-blue-400/30' },
  [OrderStatus.shipped]: { label: 'Shipped', color: 'text-purple-400 bg-purple-400/10 border-purple-400/30' },
  [OrderStatus.delivered]: { label: 'Delivered', color: 'text-green-400 bg-green-400/10 border-green-400/30' },
  [OrderStatus.cancelled]: { label: 'Cancelled', color: 'text-red-400 bg-red-400/10 border-red-400/30' },
};

export default function OrderHistoryItem({ order }: OrderHistoryItemProps) {
  const [expanded, setExpanded] = useState(false);
  const date = new Date(Number(order.createdAt) / 1_000_000);
  const formattedDate = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const statusInfo = statusConfig[order.status] || { label: order.status, color: 'text-muted-foreground' };

  return (
    <div className="card-luxury rounded-lg overflow-hidden">
      <div
        className="p-4 flex items-center justify-between cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gold/10 flex items-center justify-center">
            <Package size={16} className="text-gold" />
          </div>
          <div>
            <p className="font-inter font-semibold text-sm text-foreground">
              Order #{order.id.toString()}
            </p>
            <p className="font-inter text-xs text-muted-foreground">{formattedDate}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="font-inter font-bold text-sm text-gold">{formatPrice(order.totalAmount)}</p>
            <span className={`text-[10px] font-inter font-medium px-1.5 py-0.5 rounded border ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
          </div>
          {expanded ? <ChevronUp size={16} className="text-muted-foreground" /> : <ChevronDown size={16} className="text-muted-foreground" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gold-subtle px-4 pb-4 pt-3 space-y-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center">
              <div>
                <p className="font-inter text-sm text-foreground">{item.productName}</p>
                <p className="font-inter text-xs text-muted-foreground">Qty: {item.quantity.toString()}</p>
              </div>
              <p className="font-inter text-sm text-gold-light">{formatPrice(item.subtotal)}</p>
            </div>
          ))}
          {order.couponApplied && (
            <div className="flex justify-between items-center pt-1 border-t border-gold-subtle/50">
              <p className="font-inter text-xs text-green-400">Coupon: {order.couponApplied}</p>
              <p className="font-inter text-xs text-green-400">-{formatPrice(order.discountAmount)}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

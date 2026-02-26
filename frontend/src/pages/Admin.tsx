import { useState } from 'react';
import { Package, ShoppingBag, BarChart3, Plus, Edit2, Trash2, Loader2, AlertTriangle } from 'lucide-react';
import {
  useIsCallerAdmin,
  useAllProducts,
  useAllOrders,
  useInventorySummary,
  useUpdateOrderStatus,
  useDeleteProduct,
} from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { OrderStatus, Product } from '../backend';
import { formatPrice } from '../utils/productImages';
import AccessDeniedScreen from '../components/AccessDeniedScreen';
import ProductFormModal from '../components/ProductFormModal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

type AdminTab = 'products' | 'orders' | 'inventory';

const statusOptions = [
  { value: OrderStatus.pending, label: 'Pending' },
  { value: OrderStatus.processing, label: 'Processing' },
  { value: OrderStatus.shipped, label: 'Shipped' },
  { value: OrderStatus.delivered, label: 'Delivered' },
  { value: OrderStatus.cancelled, label: 'Cancelled' },
];

const statusColors: Record<string, string> = {
  [OrderStatus.pending]: 'text-amber-400',
  [OrderStatus.processing]: 'text-blue-400',
  [OrderStatus.shipped]: 'text-purple-400',
  [OrderStatus.delivered]: 'text-green-400',
  [OrderStatus.cancelled]: 'text-red-400',
};

export default function Admin() {
  const { identity } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);

  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: allProducts, isLoading: productsLoading } = useAllProducts();
  const { data: allOrders, isLoading: ordersLoading } = useAllOrders();
  const { data: inventory, isLoading: inventoryLoading } = useInventorySummary();

  const updateOrderStatus = useUpdateOrderStatus();
  const deleteProduct = useDeleteProduct();

  if (!identity) {
    return (
      <div className="page-fade-in flex flex-col items-center justify-center py-16 px-4 text-center">
        <p className="font-playfair text-xl text-foreground mb-4">Please login to access admin panel</p>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div className="page-fade-in px-4 pt-4 space-y-4">
        <Skeleton className="h-12 w-full bg-luxury-surface rounded-xl" />
        <Skeleton className="h-40 w-full bg-luxury-surface rounded-xl" />
      </div>
    );
  }

  if (!isAdmin) {
    return <AccessDeniedScreen />;
  }

  const handleUpdateStatus = async (orderId: bigint, status: OrderStatus) => {
    try {
      await updateOrderStatus.mutateAsync({ orderId, status });
      toast.success('Order status updated');
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to update status');
    }
  };

  const handleDeleteProduct = async (productId: bigint, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct.mutateAsync(productId);
      toast.success('Product deleted');
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to delete product');
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductModalOpen(true);
  };

  const handleAddProduct = () => {
    setEditingProduct(undefined);
    setProductModalOpen(true);
  };

  const tabs: { id: AdminTab; label: string; icon: typeof Package }[] = [
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'inventory', label: 'Inventory', icon: BarChart3 },
  ];

  return (
    <div className="page-fade-in">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-gold-subtle">
        <p className="font-inter text-[10px] tracking-widest text-gold uppercase mb-0.5">Admin Panel</p>
        <h1 className="font-playfair text-2xl font-bold text-foreground">Dashboard</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-4 py-3 border-b border-gold-subtle">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-inter font-medium transition-all flex-shrink-0 ${
                activeTab === tab.id
                  ? 'btn-gold'
                  : 'bg-luxury-surface border border-gold-subtle text-muted-foreground hover:text-gold-light'
              }`}
            >
              <Icon size={12} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Product Management */}
      {activeTab === 'products' && (
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-inter font-semibold text-sm text-foreground">
              All Products ({allProducts?.length ?? 0})
            </h2>
            <button
              onClick={handleAddProduct}
              className="btn-gold px-3 py-1.5 rounded font-inter text-xs font-semibold flex items-center gap-1"
            >
              <Plus size={12} />
              Add Product
            </button>
          </div>

          {productsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full bg-luxury-surface rounded-lg" />)}
            </div>
          ) : (
            <div className="space-y-2">
              {(allProducts ?? []).map(product => (
                <div key={product.id.toString()} className="card-luxury rounded-xl p-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-inter text-sm font-semibold text-foreground truncate">{product.name}</p>
                      {product.isLimitedEdition && (
                        <span className="bg-gold/20 text-gold text-[9px] font-bold px-1 py-0.5 rounded font-inter">LTD</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-inter text-xs text-gold">{formatPrice(product.price)}</span>
                      <span className="font-inter text-xs text-muted-foreground">·</span>
                      <span className="font-inter text-xs text-muted-foreground">Stock: {product.stock.toString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleEditProduct(product)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-gold/10 text-gold hover:bg-gold/20 transition-colors"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id, product.name)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Order Tracking */}
      {activeTab === 'orders' && (
        <div className="px-4 py-4">
          <h2 className="font-inter font-semibold text-sm text-foreground mb-3">
            All Orders ({allOrders?.length ?? 0})
          </h2>

          {ordersLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full bg-luxury-surface rounded-lg" />)}
            </div>
          ) : (allOrders ?? []).length === 0 ? (
            <div className="card-luxury rounded-xl p-8 text-center">
              <ShoppingBag size={32} className="text-gold/40 mx-auto mb-2" />
              <p className="font-inter text-sm text-muted-foreground">No orders yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(allOrders ?? []).map(order => {
                const date = new Date(Number(order.createdAt) / 1_000_000);
                const formattedDate = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                return (
                  <div key={order.id.toString()} className="card-luxury rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-inter text-sm font-semibold text-foreground">
                          Order #{order.id.toString()}
                        </p>
                        <p className="font-inter text-xs text-muted-foreground">{formattedDate} · {formatPrice(order.totalAmount)}</p>
                      </div>
                      <span className={`font-inter text-xs font-semibold ${statusColors[order.status] ?? 'text-muted-foreground'}`}>
                        {order.status}
                      </span>
                    </div>
                    <Select
                      value={order.status}
                      onValueChange={val => handleUpdateStatus(order.id, val as OrderStatus)}
                    >
                      <SelectTrigger className="h-8 bg-luxury-black border-gold-subtle text-foreground text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-luxury-surface border-gold-subtle">
                        {statusOptions.map(opt => (
                          <SelectItem key={opt.value} value={opt.value} className="text-foreground text-xs">
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Inventory */}
      {activeTab === 'inventory' && (
        <div className="px-4 py-4">
          <h2 className="font-inter font-semibold text-sm text-foreground mb-3">
            Inventory Summary
          </h2>

          {inventoryLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-full bg-luxury-surface rounded-lg" />)}
            </div>
          ) : (
            <div className="space-y-2">
              {(inventory ?? []).map(item => {
                const isLowStock = Number(item.currentStock) < 10;
                return (
                  <div
                    key={item.productId.toString()}
                    className={`rounded-xl p-3 flex items-center justify-between border ${
                      isLowStock
                        ? 'bg-amber-400/5 border-amber-400/30'
                        : 'card-luxury'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {isLowStock && <AlertTriangle size={14} className="text-amber-400 flex-shrink-0" />}
                      <p className="font-inter text-sm text-foreground">{item.productName}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-inter font-bold text-sm ${isLowStock ? 'text-amber-400' : 'text-foreground'}`}>
                        {item.currentStock.toString()} units
                      </p>
                      {isLowStock && (
                        <p className="font-inter text-[10px] text-amber-400">Low stock!</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Product Form Modal */}
      <ProductFormModal
        open={productModalOpen}
        onClose={() => { setProductModalOpen(false); setEditingProduct(undefined); }}
        mode={editingProduct ? 'edit' : 'create'}
        product={editingProduct}
      />
    </div>
  );
}

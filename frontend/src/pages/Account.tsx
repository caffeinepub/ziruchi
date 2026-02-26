import { useState } from 'react';
import { useRouter } from '@tanstack/react-router';
import { User, Package, Heart, MapPin, Star, LogIn, Edit2, Plus, Trash2, Loader2, Check, X } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import {
  useGetCallerUserProfile,
  useMyOrders,
  useAllProducts,
  useAddToCart,
  useRemoveFromWishlist,
  useUpdateUserName,
  useAddAddress,
  useRemoveAddress,
} from '../hooks/useQueries';
import { formatPrice, getProductImage } from '../utils/productImages';
import ProfileSetupModal from '../components/ProfileSetupModal';
import OrderHistoryItem from '../components/OrderHistoryItem';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

type AccountTab = 'profile' | 'orders' | 'wishlist' | 'addresses' | 'loyalty';

const tabs: { id: AccountTab; label: string; icon: typeof User }[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'loyalty', label: 'Loyalty', icon: Star },
];

export default function Account() {
  const router = useRouter();
  const { identity, clear, loginStatus, login } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<AccountTab>('profile');
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);

  const { data: profile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const { data: orders, isLoading: ordersLoading } = useMyOrders();
  const { data: allProducts } = useAllProducts();

  const updateUserName = useUpdateUserName();
  const addAddress = useAddAddress();
  const removeAddress = useRemoveAddress();
  const addToCart = useAddToCart();
  const removeFromWishlist = useRemoveFromWishlist();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && profile === null;

  const handleLogin = () => {
    try {
      login();
    } catch (err: unknown) {
      const error = err as Error;
      if (error?.message === 'User is already authenticated') {
        clear();
        setTimeout(() => login(), 300);
      }
    }
  };

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const handleSaveName = async () => {
    if (!newName.trim()) return;
    try {
      await updateUserName.mutateAsync(newName.trim());
      toast.success('Name updated!');
      setEditingName(false);
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to update name');
    }
  };

  const handleAddAddress = async () => {
    if (!newAddress.trim()) return;
    try {
      await addAddress.mutateAsync(newAddress.trim());
      setNewAddress('');
      setShowAddressForm(false);
      toast.success('Address added!');
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to add address');
    }
  };

  const handleRemoveAddress = async (addr: string) => {
    try {
      await removeAddress.mutateAsync(addr);
      toast.success('Address removed');
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to remove address');
    }
  };

  const handleAddToCart = async (productId: bigint) => {
    try {
      await addToCart.mutateAsync({ productId, quantity: 1n });
      toast.success('Added to cart!');
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to add to cart');
    }
  };

  const handleRemoveFromWishlist = async (productId: bigint) => {
    try {
      await removeFromWishlist.mutateAsync(productId);
      toast.success('Removed from wishlist');
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to remove');
    }
  };

  // Not authenticated
  if (!isAuthenticated) {
    return (
      <div className="page-fade-in flex flex-col items-center justify-center py-16 px-6 text-center">
        <div className="w-20 h-20 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mb-4">
          <User size={36} className="text-gold" />
        </div>
        <h1 className="font-playfair text-2xl font-bold text-foreground mb-2">My Account</h1>
        <p className="font-inter text-sm text-muted-foreground mb-6 max-w-xs">
          Login to access your orders, wishlist, loyalty points, and more.
        </p>
        <button
          onClick={handleLogin}
          disabled={isLoggingIn}
          className="btn-gold px-8 py-3 rounded-xl font-inter font-semibold flex items-center gap-2"
        >
          {isLoggingIn ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />}
          {isLoggingIn ? 'Logging in...' : 'Login'}
        </button>
      </div>
    );
  }

  // Loading profile
  if (profileLoading) {
    return (
      <div className="page-fade-in px-4 pt-4 space-y-4">
        <Skeleton className="h-16 w-full bg-luxury-surface rounded-xl" />
        <Skeleton className="h-10 w-full bg-luxury-surface rounded-xl" />
        <Skeleton className="h-40 w-full bg-luxury-surface rounded-xl" />
      </div>
    );
  }

  const wishlistProducts = (profile?.wishlist ?? [])
    .map(id => allProducts?.find(p => p.id === id))
    .filter((p): p is NonNullable<typeof p> => p !== undefined);

  const loyaltyPoints = Number(profile?.loyaltyPoints ?? 0n);
  const pointsToNextTier = 100 - (loyaltyPoints % 100);
  const currentTier = Math.floor(loyaltyPoints / 100);
  const tierNames = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];
  const tierName = tierNames[Math.min(currentTier, tierNames.length - 1)];

  return (
    <div className="page-fade-in">
      {/* Profile Setup Modal */}
      <ProfileSetupModal open={showProfileSetup} onClose={() => {}} />

      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-foreground">
            {profile?.name ?? 'My Account'}
          </h1>
          <p className="font-inter text-xs text-muted-foreground mt-0.5">
            {tierName} Member · {loyaltyPoints} pts
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="btn-gold-outline px-3 py-1.5 rounded text-xs font-inter font-medium"
        >
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto px-4 pb-3 scrollbar-hide">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-inter font-medium transition-all flex-shrink-0 ${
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

      {/* Tab Content */}
      <div className="px-4 pb-4">
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-4">
            <div className="card-luxury rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-inter font-semibold text-sm text-foreground">Personal Info</h2>
                {!editingName && (
                  <button
                    onClick={() => { setEditingName(true); setNewName(profile?.name ?? ''); }}
                    className="text-gold"
                  >
                    <Edit2 size={14} />
                  </button>
                )}
              </div>
              {editingName ? (
                <div className="space-y-2">
                  <Input
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="Your name"
                    className="bg-luxury-black border-gold-subtle text-foreground text-sm"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveName}
                      disabled={updateUserName.isPending}
                      className="btn-gold flex-1 py-1.5 rounded font-inter text-xs font-semibold flex items-center justify-center gap-1"
                    >
                      {updateUserName.isPending ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                      Save
                    </button>
                    <button
                      onClick={() => setEditingName(false)}
                      className="btn-gold-outline flex-1 py-1.5 rounded font-inter text-xs font-semibold flex items-center justify-center gap-1"
                    >
                      <X size={12} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="font-inter text-xs text-muted-foreground">Name</p>
                  <p className="font-inter text-sm text-foreground mt-0.5">{profile?.name ?? 'Not set'}</p>
                </div>
              )}
            </div>

            <div className="card-luxury rounded-xl p-4">
              <h2 className="font-inter font-semibold text-sm text-foreground mb-2">Subscription</h2>
              <div className="flex items-center justify-between">
                <p className="font-inter text-sm text-muted-foreground">Monthly Delivery</p>
                <span className={`font-inter text-xs font-semibold px-2 py-0.5 rounded-full ${
                  profile?.subscriptionActive
                    ? 'bg-green-400/10 text-green-400 border border-green-400/30'
                    : 'bg-muted text-muted-foreground border border-border'
                }`}>
                  {profile?.subscriptionActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <button
                onClick={() => router.navigate({ to: '/subscription' })}
                className="mt-2 text-gold text-xs font-inter font-medium"
              >
                Manage Subscription →
              </button>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-3">
            {ordersLoading ? (
              [1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full bg-luxury-surface rounded-xl" />)
            ) : !orders || orders.length === 0 ? (
              <div className="card-luxury rounded-xl p-8 text-center">
                <Package size={32} className="text-gold/40 mx-auto mb-3" />
                <p className="font-playfair text-base text-muted-foreground mb-2">No orders yet</p>
                <button
                  onClick={() => router.navigate({ to: '/shop' })}
                  className="btn-gold px-4 py-2 rounded font-inter text-sm font-semibold"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              orders.map(order => <OrderHistoryItem key={order.id.toString()} order={order} />)
            )}
          </div>
        )}

        {/* Wishlist Tab */}
        {activeTab === 'wishlist' && (
          <div>
            {wishlistProducts.length === 0 ? (
              <div className="card-luxury rounded-xl p-8 text-center">
                <Heart size={32} className="text-gold/40 mx-auto mb-3" />
                <p className="font-playfair text-base text-muted-foreground mb-2">Your wishlist is empty</p>
                <button
                  onClick={() => router.navigate({ to: '/shop' })}
                  className="btn-gold px-4 py-2 rounded font-inter text-sm font-semibold"
                >
                  Explore Fragrances
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {wishlistProducts.map(product => (
                  <div key={product.id.toString()} className="card-luxury rounded-xl overflow-hidden">
                    <div
                      className="aspect-square bg-luxury-black cursor-pointer"
                      onClick={() => router.navigate({ to: '/product/$id', params: { id: product.id.toString() } })}
                    >
                      <img
                        src={getProductImage(product.category)}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="font-playfair text-xs font-semibold text-foreground truncate">{product.name}</p>
                      <p className="font-inter text-xs text-gold mt-0.5">{formatPrice(product.price)}</p>
                      <div className="flex gap-1.5 mt-2">
                        <button
                          onClick={() => handleAddToCart(product.id)}
                          className="btn-gold flex-1 py-1 rounded text-[10px] font-inter font-semibold"
                        >
                          Add to Cart
                        </button>
                        <button
                          onClick={() => handleRemoveFromWishlist(product.id)}
                          className="w-7 h-7 flex items-center justify-center rounded border border-gold-subtle text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Addresses Tab */}
        {activeTab === 'addresses' && (
          <div className="space-y-3">
            {(profile?.savedAddresses ?? []).map((addr, idx) => (
              <div key={idx} className="card-luxury rounded-xl p-3 flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 flex-1 min-w-0">
                  <MapPin size={14} className="text-gold mt-0.5 flex-shrink-0" />
                  <p className="font-inter text-sm text-foreground">{addr}</p>
                </div>
                <button
                  onClick={() => handleRemoveAddress(addr)}
                  className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            {showAddressForm ? (
              <div className="space-y-2">
                <Input
                  value={newAddress}
                  onChange={e => setNewAddress(e.target.value)}
                  placeholder="Enter full delivery address"
                  className="bg-luxury-black border-gold-subtle text-foreground placeholder:text-muted-foreground text-sm"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleAddAddress}
                    disabled={addAddress.isPending}
                    className="btn-gold flex-1 py-2 rounded font-inter text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    {addAddress.isPending && <Loader2 size={14} className="animate-spin" />}
                    Save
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
        )}

        {/* Loyalty Tab */}
        {activeTab === 'loyalty' && (
          <div className="space-y-4">
            <div className="card-luxury rounded-xl p-4 text-center border border-gold/30">
              <p className="font-inter text-xs text-muted-foreground uppercase tracking-wider mb-1">Your Points</p>
              <p className="font-playfair text-4xl font-bold text-gold">{loyaltyPoints}</p>
              <p className="font-inter text-xs text-muted-foreground mt-1">{tierName} Member</p>
            </div>

            <div className="card-luxury rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <p className="font-inter text-sm text-foreground">Progress to next tier</p>
                <p className="font-inter text-xs text-gold">{pointsToNextTier} pts to go</p>
              </div>
              <Progress
                value={((loyaltyPoints % 100) / 100) * 100}
                className="h-2 bg-luxury-black"
              />
              <div className="flex justify-between mt-1">
                <span className="font-inter text-[10px] text-muted-foreground">{tierName}</span>
                <span className="font-inter text-[10px] text-muted-foreground">
                  {tierNames[Math.min(currentTier + 1, tierNames.length - 1)]}
                </span>
              </div>
            </div>

            <div className="card-luxury rounded-xl p-4">
              <h3 className="font-inter font-semibold text-sm text-foreground mb-3">How to Earn Points</h3>
              <div className="space-y-2">
                {[
                  { action: 'Every ₹10 spent', points: '1 point' },
                  { action: 'First purchase', points: 'Bonus points' },
                  { action: 'Subscribe to delivery', points: 'Extra rewards' },
                ].map(item => (
                  <div key={item.action} className="flex justify-between items-center">
                    <p className="font-inter text-xs text-muted-foreground">{item.action}</p>
                    <span className="font-inter text-xs text-gold font-medium">{item.points}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-luxury rounded-xl p-4">
              <h3 className="font-inter font-semibold text-sm text-foreground mb-3">Tier Benefits</h3>
              <div className="space-y-2">
                {tierNames.map((tier, idx) => (
                  <div
                    key={tier}
                    className={`flex items-center justify-between p-2 rounded-lg ${
                      idx === Math.min(currentTier, tierNames.length - 1)
                        ? 'bg-gold/10 border border-gold/30'
                        : 'opacity-50'
                    }`}
                  >
                    <span className="font-inter text-xs text-foreground">{tier}</span>
                    <span className="font-inter text-xs text-gold">{idx * 100}+ pts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

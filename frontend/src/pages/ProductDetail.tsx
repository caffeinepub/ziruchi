import { useState } from 'react';
import { useParams, useRouter } from '@tanstack/react-router';
import { Heart, HeartOff, Star, ShoppingCart, Zap, Clock, Loader2, ArrowLeft } from 'lucide-react';
import { useProduct, useProductReviews, useHasUserReviewed, useAddToCart, useAddToWishlist, useRemoveFromWishlist, useGetCallerUserProfile, useSubmitReview } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { getProductImage, getCategoryLabel, formatPrice } from '../utils/productImages';
import QuantityStepper from '../components/QuantityStepper';
import ReviewCard from '../components/ReviewCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

function StarRating({ rating, onRate }: { rating: number; onRate?: (r: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          onClick={() => onRate?.(star)}
          className={onRate ? 'cursor-pointer' : 'cursor-default'}
        >
          <Star
            size={onRate ? 24 : 14}
            className={star <= rating ? 'text-gold fill-gold' : 'text-muted-foreground'}
            fill={star <= rating ? '#C9A84C' : 'none'}
          />
        </button>
      ))}
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams({ from: '/product/$id' });
  const router = useRouter();
  const { identity } = useInternetIdentity();
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);

  const productId = BigInt(id);
  const { data: product, isLoading } = useProduct(productId);
  const { data: reviewData, isLoading: reviewsLoading } = useProductReviews(productId);
  const { data: hasReviewed } = useHasUserReviewed(productId);
  const { data: profile } = useGetCallerUserProfile();

  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const submitReview = useSubmitReview();

  const isInWishlist = profile?.wishlist?.some(id => id === productId) ?? false;

  const handleAddToCart = async () => {
    if (!identity) { toast.error('Please login to add items to cart'); return; }
    try {
      await addToCart.mutateAsync({ productId, quantity: BigInt(quantity) });
      toast.success(`${product?.name} added to cart!`);
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to add to cart');
    }
  };

  const handleBuyNow = async () => {
    if (!identity) { toast.error('Please login to continue'); return; }
    try {
      await addToCart.mutateAsync({ productId, quantity: BigInt(quantity) });
      router.navigate({ to: '/checkout' });
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to proceed');
    }
  };

  const handleWishlist = async () => {
    if (!identity) { toast.error('Please login to manage wishlist'); return; }
    try {
      if (isInWishlist) {
        await removeFromWishlist.mutateAsync(productId);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist.mutateAsync(productId);
        toast.success('Added to wishlist!');
      }
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to update wishlist');
    }
  };

  const handleSubmitReview = async () => {
    if (!identity) { toast.error('Please login to submit a review'); return; }
    if (!reviewComment.trim()) { toast.error('Please write a comment'); return; }
    try {
      await submitReview.mutateAsync({ productId, rating: BigInt(reviewRating), comment: reviewComment });
      toast.success('Review submitted!');
      setReviewComment('');
      setShowReviewForm(false);
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to submit review');
    }
  };

  if (isLoading) {
    return (
      <div className="page-fade-in px-4 pt-4 space-y-4">
        <Skeleton className="aspect-square w-full rounded-lg bg-luxury-surface" />
        <Skeleton className="h-8 w-3/4 bg-luxury-surface" />
        <Skeleton className="h-4 w-1/2 bg-luxury-surface" />
        <Skeleton className="h-12 w-full bg-luxury-surface" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <p className="font-playfair text-lg text-muted-foreground">Product not found</p>
        <button onClick={() => router.navigate({ to: '/shop' })} className="btn-gold mt-4 px-6 py-2 rounded font-inter text-sm">
          Back to Shop
        </button>
      </div>
    );
  }

  const avgRating = reviewData ? Number(reviewData.averageRating) : 0;
  const reviews = reviewData?.reviews ?? [];

  return (
    <div className="page-fade-in pb-4">
      {/* Back Button */}
      <button
        onClick={() => router.history.back()}
        className="flex items-center gap-1.5 px-4 pt-4 pb-2 text-muted-foreground hover:text-gold transition-colors"
      >
        <ArrowLeft size={16} />
        <span className="font-inter text-sm">Back</span>
      </button>

      {/* Product Image */}
      <div className="relative mx-4 rounded-xl overflow-hidden bg-luxury-black aspect-square mb-4">
        <img
          src={getProductImage(product.category)}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        <button
          onClick={handleWishlist}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 flex items-center justify-center backdrop-blur-sm border border-gold-subtle"
        >
          {isInWishlist ? (
            <Heart size={16} className="text-gold fill-gold" />
          ) : (
            <HeartOff size={16} className="text-muted-foreground" />
          )}
        </button>
        {product.isLimitedEdition && (
          <div className="absolute top-3 left-3 bg-gold text-luxury-black text-[10px] font-bold px-2 py-1 rounded font-inter tracking-wider">
            LIMITED EDITION
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="px-4 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-gold font-inter font-medium tracking-wider uppercase">
              {product.fragranceType} · {getCategoryLabel(product.category)}
            </span>
            <div className="flex items-center gap-1">
              <StarRating rating={avgRating} />
              <span className="text-xs text-muted-foreground font-inter">({reviews.length})</span>
            </div>
          </div>
          <h1 className="font-playfair text-2xl font-bold text-foreground">{product.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Clock size={12} className="text-muted-foreground" />
            <span className="font-inter text-xs text-muted-foreground">{product.longevity}</span>
          </div>
        </div>

        {/* Usage Tags */}
        {product.usageTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {product.usageTags.map(tag => (
              <span key={tag} className="px-2.5 py-1 rounded-full bg-luxury-surface border border-gold-subtle text-[10px] font-inter text-gold-light capitalize">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Fragrance Notes */}
        <div className="card-luxury rounded-xl p-4 space-y-3">
          <h3 className="font-playfair text-sm font-semibold text-foreground">Fragrance Notes</h3>
          {[
            { label: 'Top Notes', notes: product.topNotes },
            { label: 'Heart Notes', notes: product.heartNotes },
            { label: 'Base Notes', notes: product.baseNotes },
          ].map(({ label, notes }) => (
            notes.length > 0 && (
              <div key={label}>
                <p className="font-inter text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">{label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {notes.map(note => (
                    <span key={note} className="px-2 py-0.5 rounded-full bg-gold/10 border border-gold/30 text-[10px] font-inter text-gold capitalize">
                      {note}
                    </span>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>

        {/* Price & Quantity */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-inter text-xs text-muted-foreground">Price</p>
            <p className="font-playfair text-2xl font-bold text-gold">{formatPrice(product.price)}</p>
          </div>
          <QuantityStepper quantity={quantity} onChange={setQuantity} max={Number(product.stock)} />
        </div>

        {/* Stock indicator */}
        {Number(product.stock) < 10 && (
          <p className="font-inter text-xs text-amber-400">
            ⚠️ Only {product.stock.toString()} left in stock!
          </p>
        )}

        {/* CTA Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleAddToCart}
            disabled={addToCart.isPending}
            className="flex-1 btn-gold-outline py-3 rounded-lg font-inter font-semibold text-sm flex items-center justify-center gap-2"
          >
            {addToCart.isPending ? <Loader2 size={16} className="animate-spin" /> : <ShoppingCart size={16} />}
            Add to Cart
          </button>
          <button
            onClick={handleBuyNow}
            disabled={addToCart.isPending}
            className="flex-1 btn-gold py-3 rounded-lg font-inter font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Zap size={16} />
            Buy Now
          </button>
        </div>

        {/* Reviews Section */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-playfair text-lg font-semibold text-foreground">
              Reviews {reviews.length > 0 && `(${reviews.length})`}
            </h2>
            {identity && !hasReviewed && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="text-gold text-xs font-inter font-medium"
              >
                Write Review
              </button>
            )}
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <div className="card-luxury rounded-xl p-4 mb-4 space-y-3">
              <p className="font-inter text-sm text-gold-light font-medium">Your Review</p>
              <StarRating rating={reviewRating} onRate={setReviewRating} />
              <Textarea
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                placeholder="Share your experience with this fragrance..."
                className="bg-luxury-black border-gold-subtle text-foreground placeholder:text-muted-foreground text-sm resize-none"
                rows={3}
              />
              <button
                onClick={handleSubmitReview}
                disabled={submitReview.isPending}
                className="btn-gold w-full py-2 rounded font-inter font-semibold text-sm flex items-center justify-center gap-2"
              >
                {submitReview.isPending && <Loader2 size={14} className="animate-spin" />}
                Submit Review
              </button>
            </div>
          )}

          {reviewsLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => <Skeleton key={i} className="h-20 w-full bg-luxury-surface rounded-lg" />)}
            </div>
          ) : reviews.length === 0 ? (
            <div className="card-luxury rounded-xl p-6 text-center">
              <p className="font-inter text-sm text-muted-foreground">No reviews yet. Be the first to review!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map(review => (
                <ReviewCard key={review.id.toString()} review={review} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

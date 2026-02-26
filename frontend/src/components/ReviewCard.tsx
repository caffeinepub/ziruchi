import { Star } from 'lucide-react';
import { Review } from '../backend';

interface ReviewCardProps {
  review: Review;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={12}
          className={star <= rating ? 'text-gold fill-gold' : 'text-muted-foreground'}
          fill={star <= rating ? '#C9A84C' : 'none'}
        />
      ))}
    </div>
  );
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const date = new Date(Number(review.createdAt) / 1_000_000);
  const formattedDate = date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const principalStr = review.userId.toString();
  const shortId = principalStr.slice(0, 8) + '...';

  return (
    <div className="card-luxury rounded-lg p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="text-gold-light font-inter font-medium text-sm">
            {shortId}
          </p>
          <StarRating rating={Number(review.rating)} />
        </div>
        <span className="text-muted-foreground font-inter text-xs">{formattedDate}</span>
      </div>
      <p className="text-foreground font-inter text-sm leading-relaxed">{review.comment}</p>
    </div>
  );
}

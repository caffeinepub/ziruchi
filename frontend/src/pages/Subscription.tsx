import { useRouter } from '@tanstack/react-router';
import { CheckCircle, Loader2, LogIn, Bell, Tag, Zap, Package } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useToggleSubscription } from '../hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

const benefits = [
  { icon: Tag, title: 'Exclusive Discounts', desc: 'Up to 20% off on every monthly delivery' },
  { icon: Bell, title: 'Early Access', desc: 'Be first to know about new launches and limited drops' },
  { icon: Package, title: 'Monthly Delivery', desc: 'Curated fragrance delivered to your door every month' },
  { icon: Zap, title: 'Priority Support', desc: 'Dedicated customer care for subscribers' },
];

export default function Subscription() {
  const router = useRouter();
  const { identity, login, loginStatus } = useInternetIdentity();
  const { data: profile, isLoading } = useGetCallerUserProfile();
  const toggleSubscription = useToggleSubscription();

  const isLoggingIn = loginStatus === 'logging-in';
  const isSubscribed = profile?.subscriptionActive ?? false;

  const handleToggle = async () => {
    try {
      const newStatus = await toggleSubscription.mutateAsync();
      toast.success(newStatus ? 'Subscription activated! 🎉' : 'Subscription cancelled');
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to update subscription');
    }
  };

  if (!identity) {
    return (
      <div className="page-fade-in flex flex-col items-center justify-center py-16 px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mb-4">
          <Package size={28} className="text-gold" />
        </div>
        <h1 className="font-playfair text-2xl font-bold text-foreground mb-2">Subscribe & Save</h1>
        <p className="font-inter text-sm text-muted-foreground mb-6 max-w-xs">
          Login to manage your monthly fragrance subscription and enjoy exclusive benefits.
        </p>
        <button
          onClick={() => login()}
          disabled={isLoggingIn}
          className="btn-gold px-8 py-3 rounded-xl font-inter font-semibold flex items-center gap-2"
        >
          {isLoggingIn ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />}
          {isLoggingIn ? 'Logging in...' : 'Login to Subscribe'}
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="page-fade-in px-4 pt-4 space-y-4">
        <Skeleton className="h-32 w-full bg-luxury-surface rounded-xl" />
        <Skeleton className="h-48 w-full bg-luxury-surface rounded-xl" />
      </div>
    );
  }

  return (
    <div className="page-fade-in">
      {/* Header */}
      <div className="px-4 pt-6 pb-4 text-center">
        <p className="font-inter text-[10px] tracking-[0.3em] text-gold uppercase mb-2">Monthly Plan</p>
        <h1 className="font-playfair text-2xl font-bold text-foreground">Subscribe & Save</h1>
        <p className="font-inter text-sm text-muted-foreground mt-1">
          Get premium fragrances delivered every month
        </p>
      </div>

      {/* Status Card */}
      <div className="mx-4 mb-4">
        <div
          className={`rounded-2xl p-5 text-center border-2 transition-all ${
            isSubscribed
              ? 'bg-green-400/5 border-green-400/40'
              : 'bg-luxury-surface border-gold/30'
          }`}
        >
          <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 ${
            isSubscribed ? 'bg-green-400/10' : 'bg-gold/10'
          }`}>
            {isSubscribed ? (
              <CheckCircle size={28} className="text-green-400" />
            ) : (
              <Package size={28} className="text-gold" />
            )}
          </div>
          <p className="font-inter text-xs text-muted-foreground uppercase tracking-wider mb-1">
            Subscription Status
          </p>
          <p className={`font-playfair text-xl font-bold mb-3 ${
            isSubscribed ? 'text-green-400' : 'text-foreground'
          }`}>
            {isSubscribed ? 'Active' : 'Inactive'}
          </p>
          <button
            onClick={handleToggle}
            disabled={toggleSubscription.isPending}
            className={`px-8 py-2.5 rounded-xl font-inter font-semibold text-sm flex items-center justify-center gap-2 mx-auto ${
              isSubscribed ? 'btn-gold-outline' : 'btn-gold'
            }`}
          >
            {toggleSubscription.isPending && <Loader2 size={14} className="animate-spin" />}
            {isSubscribed ? 'Cancel Subscription' : 'Activate Subscription'}
          </button>
        </div>
      </div>

      {/* Benefits */}
      <div className="px-4 mb-4">
        <h2 className="font-playfair text-lg font-semibold text-foreground mb-3">Subscriber Benefits</h2>
        <div className="space-y-3">
          {benefits.map(benefit => {
            const Icon = benefit.icon;
            return (
              <div key={benefit.title} className="card-luxury rounded-xl p-3 flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0">
                  <Icon size={16} className="text-gold" />
                </div>
                <div>
                  <p className="font-inter text-sm font-semibold text-foreground">{benefit.title}</p>
                  <p className="font-inter text-xs text-muted-foreground mt-0.5">{benefit.desc}</p>
                </div>
                {isSubscribed && (
                  <CheckCircle size={14} className="text-green-400 flex-shrink-0 mt-0.5 ml-auto" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Pricing */}
      <div className="mx-4 mb-6 card-luxury rounded-xl p-4 border border-gold/20">
        <h3 className="font-playfair text-base font-semibold text-foreground mb-3">How It Works</h3>
        <div className="space-y-2">
          {[
            { step: '1', text: 'Activate your subscription' },
            { step: '2', text: 'We curate a fragrance for you monthly' },
            { step: '3', text: 'Enjoy exclusive subscriber pricing' },
            { step: '4', text: 'Cancel anytime, no questions asked' },
          ].map(item => (
            <div key={item.step} className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                <span className="font-inter text-[10px] font-bold text-gold">{item.step}</span>
              </div>
              <p className="font-inter text-xs text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Browse CTA */}
      <div className="px-4 pb-4">
        <button
          onClick={() => router.navigate({ to: '/shop' })}
          className="btn-gold-outline w-full py-3 rounded-xl font-inter font-semibold text-sm"
        >
          Browse Our Fragrances
        </button>
      </div>
    </div>
  );
}

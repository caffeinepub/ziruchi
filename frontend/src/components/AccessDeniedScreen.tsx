import { useRouter } from '@tanstack/react-router';
import { ShieldX } from 'lucide-react';

export default function AccessDeniedScreen() {
  const router = useRouter();
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center page-fade-in">
      <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
        <ShieldX size={32} className="text-destructive" />
      </div>
      <h2 className="font-playfair text-2xl font-bold text-foreground mb-2">Access Denied</h2>
      <p className="font-inter text-sm text-muted-foreground mb-6 max-w-xs">
        This page is restricted to administrators only. Please contact support if you believe this is an error.
      </p>
      <button
        onClick={() => router.navigate({ to: '/' })}
        className="btn-gold px-6 py-2.5 rounded font-inter font-semibold"
      >
        Return Home
      </button>
    </div>
  );
}

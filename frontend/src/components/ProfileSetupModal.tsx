import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles } from 'lucide-react';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { toast } from 'sonner';

interface ProfileSetupModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ProfileSetupModal({ open, onClose }: ProfileSetupModalProps) {
  const [name, setName] = useState('');
  const saveProfile = useSaveCallerUserProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await saveProfile.mutateAsync({
        name: name.trim(),
        savedAddresses: [],
        wishlist: [],
        loyaltyPoints: 0n,
        subscriptionActive: false,
      });
      toast.success('Welcome to ZIRUCHI!');
      onClose();
    } catch (err: unknown) {
      const error = err as Error;
      toast.error(error?.message || 'Failed to save profile');
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="bg-luxury-surface border border-gold-subtle max-w-sm mx-4">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles size={18} className="text-gold" />
            <DialogTitle className="font-playfair text-xl text-foreground">
              Welcome to ZIRUCHI
            </DialogTitle>
          </div>
          <DialogDescription className="text-muted-foreground font-inter text-sm">
            Tell us your name to personalize your luxury fragrance experience.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label htmlFor="name" className="text-gold-light font-inter text-sm">
              Your Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="mt-1.5 bg-luxury-black border-gold-subtle text-foreground placeholder:text-muted-foreground focus:border-gold"
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={!name.trim() || saveProfile.isPending}
            className="btn-gold w-full py-2.5 rounded font-inter font-semibold flex items-center justify-center gap-2"
          >
            {saveProfile.isPending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : null}
            Begin Your Journey
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

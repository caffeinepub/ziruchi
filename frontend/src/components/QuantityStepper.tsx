import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
  min?: number;
  max?: number;
}

export default function QuantityStepper({ quantity, onChange, min = 1, max = 99 }: QuantityStepperProps) {
  return (
    <div className="flex items-center gap-0">
      <button
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={quantity <= min}
        className="w-9 h-9 flex items-center justify-center bg-luxury-surface border border-gold-subtle rounded-l text-gold hover:bg-gold hover:text-luxury-black transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Minus size={14} />
      </button>
      <div className="w-12 h-9 flex items-center justify-center bg-luxury-black border-t border-b border-gold-subtle text-foreground font-inter font-semibold text-sm">
        {quantity}
      </div>
      <button
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
        className="w-9 h-9 flex items-center justify-center bg-luxury-surface border border-gold-subtle rounded-r text-gold hover:bg-gold hover:text-luxury-black transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

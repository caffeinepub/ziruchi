import { Smartphone, CreditCard, Building2, Wallet } from 'lucide-react';
import { PaymentMethod } from '../backend';

interface PaymentMethodSelectorProps {
  selected: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

const methods = [
  { value: PaymentMethod.upi, label: 'UPI', icon: Smartphone, desc: 'Pay via UPI apps' },
  { value: PaymentMethod.debitCard, label: 'Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, RuPay' },
  { value: PaymentMethod.creditCard, label: 'Credit Card', icon: Wallet, desc: 'All major cards accepted' },
  { value: PaymentMethod.netBanking, label: 'Net Banking', icon: Building2, desc: 'All major banks' },
];

export default function PaymentMethodSelector({ selected, onChange }: PaymentMethodSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {methods.map((method) => {
        const Icon = method.icon;
        const isSelected = selected === method.value;
        return (
          <button
            key={method.value}
            onClick={() => onChange(method.value)}
            className={`p-3 rounded-lg border text-left transition-all ${
              isSelected
                ? 'border-gold bg-gold/10 shadow-gold-glow'
                : 'border-gold-subtle bg-luxury-surface hover:border-gold/50'
            }`}
          >
            <Icon size={18} className={isSelected ? 'text-gold' : 'text-muted-foreground'} />
            <p className={`font-inter font-semibold text-xs mt-1.5 ${isSelected ? 'text-gold' : 'text-foreground'}`}>
              {method.label}
            </p>
            <p className="font-inter text-[10px] text-muted-foreground mt-0.5">{method.desc}</p>
          </button>
        );
      })}
    </div>
  );
}

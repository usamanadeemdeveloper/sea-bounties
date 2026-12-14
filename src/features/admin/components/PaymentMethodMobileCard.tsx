import { CreditCard, Pencil } from 'lucide-react';
import type { PaymentMethodOption } from '@/features/catalog/types/catalog.types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';

interface PaymentMethodMobileCardProps {
  method: PaymentMethodOption;
  onEdit: (method: PaymentMethodOption) => void;
}

export function PaymentMethodMobileCard({
  method,
  onEdit,
}: PaymentMethodMobileCardProps) {
  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-bold text-ocean-950">
              <CreditCard className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
              <span className="truncate">{method.label}</span>
            </p>
            {method.accountNumber && (
              <p className="mt-0.5 truncate text-xs text-ocean-900/70">
                {method.accountTitle ? `${method.accountTitle} · ` : ''}
                {method.accountNumber}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Badge variant={method.requiresProof ? 'ocean' : 'sand'}>
              {method.requiresProof ? 'AI Proof' : 'COD / No Proof'}
            </Badge>
            <Badge variant={method.isActive !== false ? 'ocean' : 'coral'}>
              {method.isActive !== false ? 'Active' : 'Paused'}
            </Badge>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(method)}
          className="h-11 w-full"
        >
          <Pencil className="h-4 w-4" />
          Edit Payment Method
        </Button>
      </CardContent>
    </Card>
  );
}

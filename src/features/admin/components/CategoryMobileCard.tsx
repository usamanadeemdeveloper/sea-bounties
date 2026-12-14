import { Pencil } from 'lucide-react';
import type { CategoryInfo } from '@/features/catalog/types/catalog.types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';

interface CategoryMobileCardProps {
  category: CategoryInfo;
  onEdit: (category: CategoryInfo) => void;
}

export function CategoryMobileCard({ category, onEdit }: CategoryMobileCardProps) {
  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ocean-950">{category.name}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-ocean-900/65">
              {category.description || 'No description'}
            </p>
          </div>
          <Badge variant={category.isActive ? 'ocean' : 'coral'} className="shrink-0">
            {category.isActive ? 'Active' : 'Paused'}
          </Badge>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(category)}
          className="h-11 w-full"
        >
          <Pencil className="h-4 w-4" />
          Edit Category
        </Button>
      </CardContent>
    </Card>
  );
}

import { Pencil } from 'lucide-react';
import type { SpeciesInfo } from '@/features/catalog/types/catalog.types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import { ImageLightbox } from '@/components/ui/ImageLightbox';

interface SpeciesMobileCardProps {
  species: SpeciesInfo;
  onEdit: (species: SpeciesInfo) => void;
}

export function SpeciesMobileCard({ species, onEdit }: SpeciesMobileCardProps) {
  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center gap-3">
          <ImageLightbox
            src={species.imageUrl}
            alt={species.name}
            compact
            sizes="56px"
            className="h-14 w-14 shrink-0 rounded-xl border border-sand-200 bg-sand-100"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ocean-950">{species.name}</p>
            <p className="truncate text-xs text-ocean-900/65">{species.localName}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge variant="ocean">{species.categoryName}</Badge>
              <Badge variant="sand">{species.allowedCutIds?.length ?? 1} cuts</Badge>
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(species)}
          className="h-11 w-full"
        >
          <Pencil className="h-4 w-4" />
          Edit Species
        </Button>
      </CardContent>
    </Card>
  );
}

'use client';

import { Languages } from 'lucide-react';
import type { SpeciesInfo } from '@/features/catalog/types/catalog.types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface SpeciesTranslationFieldsProps {
  species: SpeciesInfo | null;
}

export function SpeciesTranslationFields({ species }: SpeciesTranslationFieldsProps) {
  return (
    <Accordion className="rounded-xl border border-sand-200 bg-sand-50/60 px-3">
      <AccordionItem value="translations" className="border-b-0">
        <AccordionTrigger className="py-3 text-xs font-semibold text-ocean-900 hover:no-underline">
          <span className="flex flex-1 items-center justify-between gap-2 pr-2">
            <span className="flex items-center gap-1.5">
              <Languages className="h-3.5 w-3.5 text-ocean-600" />
              Urdu &amp; Roman Urdu Translations
            </span>
            <span className="text-[11px] font-normal text-ocean-900/60">
              Auto-filled on save if blank
            </span>
          </span>
        </AccordionTrigger>
        <AccordionContent keepMounted className="pb-3">
          <div className="space-y-3 border-t border-sand-200/80 pt-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-ocean-900/80">
              Urdu Name (اردو نام)
            </Label>
            <Input
              name="ur_name"
              dir="rtl"
              defaultValue={species?.translations?.ur?.name ?? ''}
              placeholder="Auto-filled on save"
              className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-ocean-900/80">
              Roman Urdu Name
            </Label>
            <Input
              name="roman_name"
              defaultValue={species?.translations?.roman?.name ?? ''}
              placeholder="Auto-filled on save"
              className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-ocean-900/80">
              Urdu Local Name
            </Label>
            <Input
              name="ur_localName"
              dir="rtl"
              defaultValue={species?.translations?.ur?.localName ?? ''}
              placeholder="Auto-filled on save"
              className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-ocean-900/80">
              Roman Local Name
            </Label>
            <Input
              name="roman_localName"
              defaultValue={species?.translations?.roman?.localName ?? ''}
              placeholder="Auto-filled on save"
              className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-ocean-900/80">
              Urdu Origin Waters
            </Label>
            <Input
              name="ur_originWaters"
              dir="rtl"
              defaultValue={species?.translations?.ur?.originWaters ?? ''}
              placeholder="Auto-filled on save"
              className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-ocean-900/80">
              Roman Origin Waters
            </Label>
            <Input
              name="roman_originWaters"
              defaultValue={species?.translations?.roman?.originWaters ?? ''}
              placeholder="Auto-filled on save"
              className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-ocean-900/80">
              Urdu Taste Profile
            </Label>
            <Input
              name="ur_tasteProfile"
              dir="rtl"
              defaultValue={species?.translations?.ur?.tasteProfile ?? ''}
              placeholder="Auto-filled on save"
              className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-ocean-900/80">
              Roman Taste Profile
            </Label>
            <Input
              name="roman_tasteProfile"
              defaultValue={species?.translations?.roman?.tasteProfile ?? ''}
              placeholder="Auto-filled on save"
              className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-ocean-900/80">
              Urdu Description
            </Label>
            <Textarea
              name="ur_description"
              dir="rtl"
              rows={2}
              defaultValue={species?.translations?.ur?.description ?? ''}
              placeholder="Auto-filled on save"
              className="rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-ocean-900/80">
              Roman Description
            </Label>
            <Textarea
              name="roman_description"
              rows={2}
              defaultValue={species?.translations?.roman?.description ?? ''}
              placeholder="Auto-filled on save"
              className="rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
            />
          </div>
        </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

'use client';

import { Languages } from 'lucide-react';
import type { LocaleTranslationsMap } from '@/features/catalog/types/catalog.types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export interface TranslatableFieldConfig {
  key: string;
  label: string;
  multiline?: boolean;
}

interface TranslationOverrideFieldsProps {
  fields: readonly TranslatableFieldConfig[];
  translations?: LocaleTranslationsMap;
}

export function TranslationOverrideFields({
  fields,
  translations,
}: TranslationOverrideFieldsProps) {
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
        {fields.map((field) => {
          const urDefault = translations?.ur?.[field.key] ?? '';
          const romanDefault = translations?.roman?.[field.key] ?? '';

          return (
            <div key={field.key} className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-[11px] font-semibold text-ocean-900/80">
                  Urdu {field.label}
                </Label>
                {field.multiline ? (
                  <Textarea
                    name={`ur_${field.key}`}
                    dir="rtl"
                    rows={2}
                    defaultValue={urDefault}
                    placeholder="Auto-filled on save"
                    className="rounded-lg border-sand-200 bg-white text-base text-ocean-950 sm:text-xs"
                  />
                ) : (
                  <Input
                    name={`ur_${field.key}`}
                    dir="rtl"
                    defaultValue={urDefault}
                    placeholder="Auto-filled on save"
                    className="h-10 rounded-lg border-sand-200 bg-white text-base text-ocean-950 sm:h-9 sm:text-xs"
                  />
                )}
              </div>

              <div className="space-y-1">
                <Label className="text-[11px] font-semibold text-ocean-900/80">
                  Roman {field.label}
                </Label>
                {field.multiline ? (
                  <Textarea
                    name={`roman_${field.key}`}
                    rows={2}
                    defaultValue={romanDefault}
                    placeholder="Auto-filled on save"
                    className="rounded-lg border-sand-200 bg-white text-base text-ocean-950 sm:text-xs"
                  />
                ) : (
                  <Input
                    name={`roman_${field.key}`}
                    defaultValue={romanDefault}
                    placeholder="Auto-filled on save"
                    className="h-10 rounded-lg border-sand-200 bg-white text-base text-ocean-950 sm:h-9 sm:text-xs"
                  />
                )}
              </div>
            </div>
          );
        })}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

'use client';

import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface FilterSelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface FilterSelectProps<T extends string = string> {
  value: T;
  onValueChange: (value: T) => void;
  options: FilterSelectOption<T>[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function FilterSelect<T extends string = string>({
  value,
  onValueChange,
  options,
  placeholder,
  ariaLabel,
  className,
}: FilterSelectProps<T>) {
  return (
    <Select
      value={value}
      onValueChange={(next) => next && onValueChange(next as T)}
      items={options}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className={cn(
          'h-10 w-full rounded-xl border-sand-200 bg-white px-3 text-xs font-semibold text-ocean-950',
          className
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

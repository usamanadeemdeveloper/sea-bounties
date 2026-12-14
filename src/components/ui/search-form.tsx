'use client';

import Form from 'next/form';
import { type SubmitEvent, useState } from 'react';
import { Search, X } from 'lucide-react';
import { MAX_SEARCH_LENGTH, sanitizeSearchQuery } from '@/lib/security/search';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface SearchFormProps {
  value: string;
  onSearch?: (sanitizedQuery: string) => void;
  onClear?: () => void;
  action?: string;
  paramName?: string;
  hiddenParams?: Record<string, string | undefined>;
  placeholder: string;
  submitLabel?: string;
  clearLabel?: string;
  className?: string;
  inputClassName?: string;
}

export function SearchForm({
  value,
  onSearch,
  onClear,
  action,
  paramName = 'q',
  hiddenParams,
  placeholder,
  submitLabel = 'Search',
  clearLabel = 'Clear search',
  className,
  inputClassName,
}: SearchFormProps) {
  const [draft, setDraft] = useState(value);
  const [prevValue, setPrevValue] = useState(value);

  if (value !== prevValue) {
    setPrevValue(value);
    setDraft(value);
  }

  const handleClientSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const sanitized = sanitizeSearchQuery(draft);
    setDraft(sanitized);
    onSearch?.(sanitized);
  };

  const handleActionSubmit = () => {
    const sanitized = sanitizeSearchQuery(draft);
    setDraft(sanitized);
    onSearch?.(sanitized);
  };

  const handleClear = () => {
    setDraft('');
    if (onClear) {
      onClear();
    } else {
      onSearch?.('');
    }
  };

  const innerFields = (
    <>
      {hiddenParams &&
        Object.entries(hiddenParams).map(([key, val]) =>
          val ? <input key={key} type="hidden" name={key} value={val} /> : null
        )}

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="submit"
              variant="ghost"
              size="icon-sm"
              aria-label={submitLabel}
              className="absolute inset-s-1.5 top-1/2 h-7 w-7 -translate-y-1/2 text-ocean-900/55 hover:text-ocean-950"
            >
              <Search className="h-4 w-4" />
              <span className="sr-only">{submitLabel}</span>
            </Button>
          }
        />
        <TooltipContent>{submitLabel}</TooltipContent>
      </Tooltip>

      <Input
        type="text"
        name={paramName}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        maxLength={MAX_SEARCH_LENGTH}
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          'h-10 rounded-xl border-sand-200 bg-white ps-10 pe-8 text-sm text-ocean-950',
          inputClassName
        )}
      />

      {draft && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={handleClear}
                aria-label={clearLabel}
                className="absolute inset-e-2 top-1/2 -translate-y-1/2 rounded-full text-ocean-900/50 hover:text-ocean-950"
              >
                <X className="h-3.5 w-3.5" />
                <span className="sr-only">{clearLabel}</span>
              </Button>
            }
          />
          <TooltipContent>{clearLabel}</TooltipContent>
        </Tooltip>
      )}
    </>
  );

  if (action) {
    return (
      <Form
        action={action}
        scroll={false}
        onSubmit={handleActionSubmit}
        role="search"
        className={cn('relative', className)}
      >
        {innerFields}
      </Form>
    );
  }

  return (
    <form
      onSubmit={handleClientSubmit}
      role="search"
      className={cn('relative', className)}
    >
      {innerFields}
    </form>
  );
}

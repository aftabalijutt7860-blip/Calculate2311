import { FormEvent, useRef, useState } from 'react';
import { Check, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import {
  formatNumber,
  isTenEntry,
  LiveTotals,
  parseEntryInput,
} from '../utils/bakeryLogic';

interface CalculatorCardProps {
  category: string;
  entries: number[];
  totals: LiveTotals;
  canDeleteCategory: boolean;
  onAddEntry: (value: number) => void;
  onRemoveEntry: (index: number) => void;
  onUndo: () => void;
  onClear: () => void;
  onSaveTotal: () => void;
  onRequestDeleteCategory: () => void;
  saveFeedback: string | null;
}

export function CalculatorCard({
  category,
  entries,
  totals,
  canDeleteCategory,
  onAddEntry,
  onRemoveEntry,
  onUndo,
  onClear,
  onSaveTotal,
  onRequestDeleteCategory,
  saveFeedback,
}: CalculatorCardProps) {
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseEntryInput(inputValue);
    if (!parsed.valid) {
      setError(parsed.error);
      inputRef.current?.focus();
      return;
    }
    setError(null);
    onAddEntry(parsed.value);
    setInputValue('');
    inputRef.current?.focus();
  };

  const handleQuickAdd = (value: number) => {
    setError(null);
    onAddEntry(value);
  };

  const handleSave = () => {
    if (entries.length === 0 || totals.total <= 0) {
      setError('Save karne se pehle kam az kam ek number add karein.');
      inputRef.current?.focus();
      return;
    }
    setError(null);
    onSaveTotal();
  };

  return (
    <section
      aria-label={`${category} calculator`}
      className="bg-bakery-surface border border-bakery-border rounded-2xl p-5 flex flex-col gap-5"
    >
      {/* Smart Dual Display */}
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 divide-x divide-bakery-border bg-bakery-surface-alt rounded-xl py-4">
          <div className="px-4 text-center flex flex-col gap-1">
            <span className="text-xs font-medium text-bakery-muted">10s Alag</span>
            <span
              data-testid="tens-total"
              className="font-display tabular-nums text-4xl font-bold text-bakery-accent leading-tight"
            >
              {formatNumber(totals.tens)}
            </span>
            <span className="text-xs text-bakery-subtle tabular-nums">
              {totals.tensCount === 0
                ? 'No 10s'
                : `${totals.tensCount} ${totals.tensCount === 1 ? 'entry' : 'entries'}`}
            </span>
          </div>

          <div className="px-4 text-center flex flex-col gap-1">
            <span className="text-xs font-medium text-bakery-muted">Normal (Baqi)</span>
            <span
              data-testid="normal-total"
              className="font-display tabular-nums text-4xl font-bold text-bakery-text leading-tight"
            >
              {formatNumber(totals.normal)}
            </span>
            <span className="text-xs text-bakery-subtle tabular-nums">
              {totals.normalCount === 0
                ? 'No normal'
                : `${totals.normalCount} ${totals.normalCount === 1 ? 'entry' : 'entries'}`}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 bg-gradient-to-br from-[#2b221c] to-[#201916] border border-bakery-accent-dark/70 rounded-xl px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-medium text-bakery-muted truncate">
                {category} Total
              </h2>
              {canDeleteCategory && (
                <button
                  type="button"
                  onClick={onRequestDeleteCategory}
                  aria-label={`Delete ${category} category`}
                  className="text-xs text-bakery-subtle hover:text-bakery-red transition-colors underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Remove
                </button>
              )}
            </div>
            <p className="text-xs text-bakery-subtle mt-0.5 tabular-nums">
              {entries.length === 0
                ? 'Ready for count'
                : `${entries.length} ${entries.length === 1 ? 'item' : 'items'} added`}
            </p>
          </div>
          <span
            data-testid="grand-total"
            className="font-display tabular-nums text-4xl font-bold text-bakery-accent leading-none shrink-0"
          >
            {formatNumber(totals.total)}
          </span>
        </div>
      </div>

      {/* Live Entry Log */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-bakery-muted">Current Entries</span>
          {entries.length > 0 && (
            <span className="text-xs text-bakery-subtle">Tap any number to remove</span>
          )}
        </div>

        <div
          data-testid="entries-list"
          className="min-h-[40px] flex flex-wrap items-center gap-2"
        >
          {entries.length === 0 ? (
            <p className="text-sm text-bakery-subtle py-1">
              Numbers add karein — 10 ke multiples alag aur baqi alag jama honge.
            </p>
          ) : (
            entries.map((num, idx) => {
              const ten = isTenEntry(num);
              return (
                <button
                  key={`${idx}-${num}`}
                  type="button"
                  onClick={() => onRemoveEntry(idx)}
                  aria-label={`Remove entry ${formatNumber(num)}`}
                  className={`min-h-[36px] px-2.5 py-1 rounded-lg text-sm font-display tabular-nums font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-accent ${
                    ten
                      ? 'bg-bakery-accent/10 border-bakery-accent/60 text-bakery-accent hover:bg-bakery-accent/20'
                      : 'bg-bakery-surface-alt border-bakery-border text-bakery-text hover:bg-bakery-surface-hover'
                  }`}
                >
                  <span>{formatNumber(num)}</span>
                  <X className="w-3.5 h-3.5 opacity-65" aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Manual Number Input */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2" noValidate>
        <label htmlFor="bakery-number-input" className="sr-only">
          Add count for {category}
        </label>
        <div className="flex gap-2.5">
          <input
            ref={inputRef}
            id="bakery-number-input"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Number likhein (10, 5, 12)"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'entry-input-error' : undefined}
            className="flex-1 min-w-0 min-h-[48px] bg-bakery-bg border border-bakery-border rounded-xl px-4 py-3 text-base text-bakery-text placeholder:text-bakery-subtle placeholder:font-sans placeholder:text-sm font-display font-medium tabular-nums focus:outline-none focus:border-bakery-accent focus:ring-1 focus:ring-bakery-accent transition-colors"
          />
          <button
            type="submit"
            className="min-h-[48px] px-5 py-3 rounded-xl bg-bakery-accent hover:bg-bakery-accent-hover text-bakery-bg font-bold text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-transform active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bakery-surface"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>

        {error && (
          <p id="entry-input-error" role="alert" className="text-xs font-medium text-bakery-red">
            {error}
          </p>
        )}
      </form>

      {/* Quick Action Row */}
      <div className="grid grid-cols-5 gap-2">
        <button
          type="button"
          onClick={() => handleQuickAdd(1)}
          className="min-h-[46px] rounded-xl bg-bakery-surface-alt border border-bakery-border text-bakery-text font-display tabular-nums font-semibold text-sm hover:bg-bakery-surface-hover active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-accent"
        >
          +1
        </button>
        <button
          type="button"
          onClick={() => handleQuickAdd(5)}
          className="min-h-[46px] rounded-xl bg-bakery-surface-alt border border-bakery-border text-bakery-text font-display tabular-nums font-semibold text-sm hover:bg-bakery-surface-hover active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-accent"
        >
          +5
        </button>
        <button
          type="button"
          onClick={() => handleQuickAdd(10)}
          className="min-h-[46px] rounded-xl bg-bakery-surface-alt border border-bakery-accent/50 text-bakery-accent font-display tabular-nums font-semibold text-sm hover:bg-bakery-accent/15 active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-accent"
        >
          +10
        </button>
        <button
          type="button"
          onClick={onUndo}
          disabled={entries.length === 0}
          aria-label="Undo last entry"
          className="min-h-[46px] rounded-xl bg-bakery-surface-alt border border-bakery-border text-bakery-text font-semibold text-xs sm:text-sm hover:bg-bakery-surface-hover disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97] transition-all cursor-pointer flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-accent"
        >
          <RotateCcw className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
          <span>Undo</span>
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={entries.length === 0}
          aria-label="Clear current entries"
          className="min-h-[46px] rounded-xl bg-bakery-red-bg border border-bakery-red-border text-bakery-red font-semibold text-xs sm:text-sm hover:bg-bakery-red/25 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97] transition-all cursor-pointer flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-red"
        >
          <Trash2 className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>

      {/* Primary Save Action */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={handleSave}
          className="w-full min-h-[48px] rounded-xl bg-bakery-green hover:bg-bakery-green-hover text-white font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-green focus-visible:ring-offset-2 focus-visible:ring-offset-bakery-surface"
        >
          <Check className="w-5 h-5" aria-hidden="true" />
          <span>Save Total</span>
        </button>

        {saveFeedback && (
          <p role="status" className="text-xs font-medium text-bakery-green text-center">
            {saveFeedback}
          </p>
        )}
      </div>
    </section>
  );
}

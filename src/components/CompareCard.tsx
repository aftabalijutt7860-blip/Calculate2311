import { CompareMode, ComparisonSummary, formatNumber } from '../utils/bakeryLogic';

interface CompareCardProps {
  category: string;
  comparison: ComparisonSummary;
  compareMode: CompareMode;
  recordCount: number;
  onModeChange: (mode: CompareMode) => void;
}

export function CompareCard({
  category,
  comparison,
  compareMode,
  recordCount,
  onModeChange,
}: CompareCardProps) {
  return (
    <section
      aria-label={`Pehle plus Abhi comparison for ${category}`}
      className="bg-bakery-surface border border-bakery-border rounded-2xl p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-bakery-accent truncate">
          Pehle + Abhi ({category})
        </h2>

        <div
          role="group"
          aria-label="Baseline saved mode"
          className="inline-flex items-center bg-bakery-bg border border-bakery-border rounded-lg p-0.5 shrink-0"
        >
          <button
            type="button"
            onClick={() => onModeChange('latest')}
            aria-pressed={compareMode === 'latest'}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              compareMode === 'latest'
                ? 'bg-bakery-surface-hover text-bakery-text'
                : 'text-bakery-subtle hover:text-bakery-text'
            }`}
          >
            Last
          </button>
          <button
            type="button"
            onClick={() => onModeChange('all')}
            aria-pressed={compareMode === 'all'}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              compareMode === 'all'
                ? 'bg-bakery-surface-hover text-bakery-text'
                : 'text-bakery-subtle hover:text-bakery-text'
            }`}
          >
            All ({recordCount})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 divide-x divide-bakery-border bg-bakery-surface-alt rounded-xl py-3.5">
        <div className="px-2 text-center flex flex-col gap-1">
          <span className="text-xs text-bakery-muted">
            {compareMode === 'latest' ? 'Pehle Saved' : 'All Saved'}
          </span>
          <span
            data-testid="prev-saved-val"
            className="font-display tabular-nums text-2xl font-bold text-bakery-text"
          >
            {formatNumber(comparison.prevSaved)}
          </span>
        </div>

        <div className="px-2 text-center flex flex-col gap-1">
          <span className="text-xs text-bakery-muted">Abhi Live</span>
          <span
            data-testid="now-live-val"
            className="font-display tabular-nums text-2xl font-bold text-bakery-text"
          >
            {formatNumber(comparison.liveTotal)}
          </span>
        </div>

        <div className="px-2 text-center flex flex-col gap-1">
          <span className="text-xs text-bakery-muted">Dono +</span>
          <span
            data-testid="combined-val"
            className="font-display tabular-nums text-2xl font-bold text-bakery-accent"
          >
            {formatNumber(comparison.combined)}
          </span>
        </div>
      </div>
    </section>
  );
}

import { BakeryState, formatNumber, getCategorySummary } from '../utils/bakeryLogic';

interface CategoryOverviewStripProps {
  state: BakeryState;
  onSelect: (category: string) => void;
}

export function CategoryOverviewStrip({ state, onSelect }: CategoryOverviewStripProps) {
  return (
    <section
      aria-label="Category totals overview"
      className="hidden md:grid bg-bakery-surface border border-bakery-border rounded-2xl overflow-hidden"
      style={{
        gridTemplateColumns: `repeat(${Math.min(state.categories.length, 6)}, minmax(0, 1fr))`,
      }}
    >
      {state.categories.map((cat, idx) => {
        const summary = getCategorySummary(state, cat);
        const isActive = cat === state.activeCategory;
        const showRightDivider = (idx + 1) % Math.min(state.categories.length, 6) !== 0;

        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelect(cat)}
            className={`px-4 py-3.5 text-left transition-colors cursor-pointer flex flex-col gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bakery-accent ${
              showRightDivider ? 'border-r border-bakery-border' : ''
            } ${
              idx >= 6 ? 'border-t border-bakery-border' : ''
            } ${
              isActive
                ? 'bg-bakery-surface-alt'
                : 'hover:bg-bakery-surface-hover/60'
            }`}
          >
            <span
              className={`text-xs font-medium truncate ${
                isActive ? 'text-bakery-accent' : 'text-bakery-muted'
              }`}
            >
              {cat}
            </span>
            <span className="font-display tabular-nums text-2xl font-bold text-bakery-text leading-tight">
              {formatNumber(summary.combinedTotal)}
            </span>
            <span className="text-xs text-bakery-subtle tabular-nums truncate">
              {summary.savedTotal > 0 ? `Saved ${formatNumber(summary.savedTotal)}` : 'No saved'}
              {summary.liveTotal > 0 ? ` · Live ${formatNumber(summary.liveTotal)}` : ''}
            </span>
          </button>
        );
      })}
    </section>
  );
}

import { useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import { BakeryState, formatNumber, getCategorySummary } from '../utils/bakeryLogic';

interface CategoryTabsProps {
  state: BakeryState;
  onSelect: (category: string) => void;
  onOpenAddModal: () => void;
}

export function CategoryTabs({ state, onSelect, onOpenAddModal }: CategoryTabsProps) {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const activeEl = tabRefs.current[state.activeCategory];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [state.activeCategory]);

  return (
    <nav aria-label="Bakery categories" className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
      <div role="tablist" aria-label="Item categories" className="flex items-center gap-2 shrink-0">
        {state.categories.map((cat) => {
          const isActive = cat === state.activeCategory;
          const summary = getCategorySummary(state, cat);
          const hasLive = summary.liveTotal > 0;

          return (
            <button
              key={cat}
              ref={(el) => {
                tabRefs.current[cat] = el;
              }}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => onSelect(cat)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bakery-bg ${
                isActive
                  ? 'bg-bakery-accent text-bakery-bg'
                  : 'bg-bakery-surface text-bakery-muted border border-bakery-border hover:bg-bakery-surface-hover hover:text-bakery-text'
              }`}
            >
              <span>{cat}</span>
              {hasLive && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-bakery-bg/80' : 'text-bakery-accent'
                  }`}
                >
                  {formatNumber(summary.liveTotal)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onOpenAddModal}
        aria-label="Add new category"
        className="min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 border border-dashed border-bakery-border-strong text-bakery-accent bg-transparent hover:bg-bakery-surface transition-colors cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bakery-bg"
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
        <span>Add</span>
      </button>
    </nav>
  );
}

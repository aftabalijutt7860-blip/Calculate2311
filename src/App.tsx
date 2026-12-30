import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BakeryState,
  calculateTotals,
  CompareMode,
  createHistoryRecord,
  DEFAULT_CATEGORIES,
  formatNumber,
  getAllCategoriesSummary,
  getCombinedComparison,
  normalizeLoadedState,
  STORAGE_KEY,
} from './utils/bakeryLogic';
import { CategoryTabs } from './components/CategoryTabs';
import { CalculatorCard } from './components/CalculatorCard';
import { CompareCard } from './components/CompareCard';
import { HistoryCard } from './components/HistoryCard';
import { CategoryOverviewStrip } from './components/CategoryOverviewStrip';
import { AddCategoryModal, ConfirmModal, EditRecordModal } from './components/Modals';

function readInitialState(): BakeryState {
  try {
    return normalizeLoadedState(localStorage.getItem(STORAGE_KEY));
  } catch {
    return normalizeLoadedState(null);
  }
}

export default function App() {
  const [state, setState] = useState<BakeryState>(readInitialState);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isAddCatOpen, setIsAddCatOpen] = useState(false);
  const [isClearHistoryOpen, setIsClearHistoryOpen] = useState(false);
  const [isDeleteCatOpen, setIsDeleteCatOpen] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const flashSaveFeedback = (msg: string) => {
    setSaveFeedback(msg);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setSaveFeedback(null);
    }, 2800);
  };

  const activeCategory = state.activeCategory;
  const activeEntries = state.entries[activeCategory] || [];
  const activeHistory = state.history[activeCategory] || [];
  const liveTotals = useMemo(() => calculateTotals(activeEntries), [activeEntries]);
  const comparison = useMemo(
    () => getCombinedComparison(activeHistory, activeEntries, state.compareMode),
    [activeHistory, activeEntries, state.compareMode],
  );
  const overallSummary = useMemo(() => getAllCategoriesSummary(state), [state]);

  const isDefaultCategory = (DEFAULT_CATEGORIES as readonly string[]).some(
    (c) => c.toLowerCase() === activeCategory.toLowerCase(),
  );
  const canDeleteCategory = !isDefaultCategory && state.categories.length > 1;

  const editingRecord = editingIndex !== null ? activeHistory[editingIndex] ?? null : null;

  const handleSelectCategory = (category: string) => {
    setState((prev) => ({ ...prev, activeCategory: category }));
    setEditingIndex(null);
    setSaveFeedback(null);
  };

  const handleAddCategory = (name: string) => {
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, name],
      activeCategory: name,
      entries: { ...prev.entries, [name]: [] },
      history: { ...prev.history, [name]: [] },
    }));
    setIsAddCatOpen(false);
    setSaveFeedback(null);
  };

  const handleDeleteActiveCategory = () => {
    setState((prev) => {
      const remaining = prev.categories.filter((c) => c !== prev.activeCategory);
      const nextEntries = { ...prev.entries };
      const nextHistory = { ...prev.history };
      delete nextEntries[prev.activeCategory];
      delete nextHistory[prev.activeCategory];
      return {
        ...prev,
        categories: remaining,
        activeCategory: remaining[0] || 'Cakes',
        entries: nextEntries,
        history: nextHistory,
      };
    });
    setIsDeleteCatOpen(false);
    setEditingIndex(null);
  };

  const handleAddEntry = (value: number) => {
    setSaveFeedback(null);
    setState((prev) => ({
      ...prev,
      entries: {
        ...prev.entries,
        [prev.activeCategory]: [...(prev.entries[prev.activeCategory] || []), value],
      },
    }));
  };

  const handleRemoveEntry = (index: number) => {
    setState((prev) => {
      const current = prev.entries[prev.activeCategory] || [];
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [prev.activeCategory]: current.filter((_, i) => i !== index),
        },
      };
    });
  };

  const handleUndo = () => {
    setState((prev) => {
      const current = prev.entries[prev.activeCategory] || [];
      if (current.length === 0) return prev;
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [prev.activeCategory]: current.slice(0, -1),
        },
      };
    });
  };

  const handleClearCurrent = () => {
    setState((prev) => ({
      ...prev,
      entries: {
        ...prev.entries,
        [prev.activeCategory]: [],
      },
    }));
    setSaveFeedback(null);
  };

  const handleSaveTotal = () => {
    const record = createHistoryRecord(activeEntries);
    setState((prev) => ({
      ...prev,
      entries: {
        ...prev.entries,
        [prev.activeCategory]: [],
      },
      history: {
        ...prev.history,
        [prev.activeCategory]: [record, ...(prev.history[prev.activeCategory] || [])],
      },
    }));
    flashSaveFeedback(`Saved ${formatNumber(record.total)} to ${activeCategory} history.`);
  };

  const handleCompareModeChange = (mode: CompareMode) => {
    setState((prev) => ({ ...prev, compareMode: mode }));
  };

  const handleSaveEditedRecord = (tens: number, normal: number, total: number) => {
    if (editingIndex === null) return;
    setState((prev) => {
      const list = [...(prev.history[prev.activeCategory] || [])];
      if (!list[editingIndex]) return prev;
      list[editingIndex] = { ...list[editingIndex], tens, normal, total };
      return {
        ...prev,
        history: {
          ...prev.history,
          [prev.activeCategory]: list,
        },
      };
    });
    setEditingIndex(null);
  };

  const handleDeleteRecord = (index: number) => {
    setState((prev) => {
      const list = prev.history[prev.activeCategory] || [];
      return {
        ...prev,
        history: {
          ...prev.history,
          [prev.activeCategory]: list.filter((_, i) => i !== index),
        },
      };
    });
  };

  const handleClearCategoryHistory = () => {
    setState((prev) => ({
      ...prev,
      history: {
        ...prev.history,
        [prev.activeCategory]: [],
      },
    }));
    setIsClearHistoryOpen(false);
  };

  return (
    <div className="min-h-screen bg-bakery-bg text-bakery-text">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-14 flex flex-col gap-5">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-1">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-bakery-accent tracking-tight">
              Bakery Total Calculator
            </h1>
            <p className="text-xs sm:text-sm text-bakery-muted mt-0.5">
              10s Alag
              <span className="mx-1.5" aria-hidden="true">·</span>
              Normal Alag
              <span className="mx-1.5" aria-hidden="true">·</span>
              Pehle + Abhi Saved History
            </p>
          </div>

          <div className="flex items-baseline gap-2 text-xs sm:text-sm text-bakery-muted tabular-nums">
            <span>All Categories Total</span>
            <span className="font-display text-xl sm:text-2xl font-bold text-bakery-text">
              {formatNumber(overallSummary.grandTotal)}
            </span>
          </div>
        </header>

        {/* Category Tabs */}
        <CategoryTabs
          state={state}
          onSelect={handleSelectCategory}
          onOpenAddModal={() => setIsAddCatOpen(true)}
        />

        {/* Desktop Overview Strip across all categories */}
        <CategoryOverviewStrip state={state} onSelect={handleSelectCategory} />

        {/* Main Responsive Workspace: single column on mobile, balanced 2-column on desktop */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7">
            <CalculatorCard
              category={activeCategory}
              entries={activeEntries}
              totals={liveTotals}
              canDeleteCategory={canDeleteCategory}
              onAddEntry={handleAddEntry}
              onRemoveEntry={handleRemoveEntry}
              onUndo={handleUndo}
              onClear={handleClearCurrent}
              onSaveTotal={handleSaveTotal}
              onRequestDeleteCategory={() => setIsDeleteCatOpen(true)}
              saveFeedback={saveFeedback}
            />
          </div>

          <div className="lg:col-span-5 flex flex-col gap-5">
            <CompareCard
              category={activeCategory}
              comparison={comparison}
              compareMode={state.compareMode}
              recordCount={activeHistory.length}
              onModeChange={handleCompareModeChange}
            />

            <HistoryCard
              category={activeCategory}
              records={activeHistory}
              onEditRecord={(idx) => setEditingIndex(idx)}
              onDeleteRecord={handleDeleteRecord}
              onRequestClearAll={() => setIsClearHistoryOpen(true)}
            />
          </div>
        </main>
      </div>

      {/* Modals */}
      <EditRecordModal
        record={editingRecord}
        onClose={() => setEditingIndex(null)}
        onSave={handleSaveEditedRecord}
      />

      <AddCategoryModal
        open={isAddCatOpen}
        existingCategories={state.categories}
        onClose={() => setIsAddCatOpen(false)}
        onAdd={handleAddCategory}
      />

      <ConfirmModal
        open={isClearHistoryOpen}
        title={`Clear all ${activeCategory} records?`}
        description={`Yeh action ${activeCategory} ki saari (${activeHistory.length}) saved history entries delete kar dega. Live count mehfooz rahega.`}
        confirmLabel="Clear All"
        onCancel={() => setIsClearHistoryOpen(false)}
        onConfirm={handleClearCategoryHistory}
      />

      <ConfirmModal
        open={isDeleteCatOpen}
        title={`Remove "${activeCategory}" category?`}
        description={`"${activeCategory}" category aur uska saara live aur saved data delete ho jayega.`}
        confirmLabel="Remove Category"
        onCancel={() => setIsDeleteCatOpen(false)}
        onConfirm={handleDeleteActiveCategory}
      />
    </div>
  );
}

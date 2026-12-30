export const STORAGE_KEY = 'bakery_calc_v2';
export const DEFAULT_CATEGORIES = ['Cakes', 'Sundaes', 'Brownies', 'Cupcakes'] as const;

export type CompareMode = 'latest' | 'all';

export interface HistoryRecord {
  id: string;
  tens: number;
  normal: number;
  total: number;
  date: string;
  entries?: number[];
}

export interface BakeryState {
  categories: string[];
  activeCategory: string;
  entries: Record<string, number[]>;
  history: Record<string, HistoryRecord[]>;
  compareMode: CompareMode;
}

export interface LiveTotals {
  tens: number;
  normal: number;
  total: number;
  tensCount: number;
  normalCount: number;
}

export interface ComparisonSummary {
  prevSaved: number;
  liveTotal: number;
  combined: number;
  liveBreakdown: LiveTotals;
}

export interface CategorySummary {
  liveTotal: number;
  savedTotal: number;
  latestSaved: number;
  combinedTotal: number;
  recordCount: number;
}

export function roundAmount(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = roundAmount(value);
  return rounded.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  });
}

/**
 * Classifies positive whole multiples of 10 (10, 20, 30...) as "10s Alag".
 * All other positive values (e.g., 1, 5, 12, 15) go to "Normal (Baqi)".
 */
export function isTenEntry(value: number): boolean {
  return Number.isFinite(value) && value > 0 && Number.isInteger(value) && value % 10 === 0;
}

export function calculateTotals(entries: number[]): LiveTotals {
  let tens = 0;
  let normal = 0;
  let tensCount = 0;
  let normalCount = 0;

  for (const item of entries) {
    if (!Number.isFinite(item) || item <= 0) continue;
    if (isTenEntry(item)) {
      tens = roundAmount(tens + item);
      tensCount += 1;
    } else {
      normal = roundAmount(normal + item);
      normalCount += 1;
    }
  }

  return {
    tens,
    normal,
    total: roundAmount(tens + normal),
    tensCount,
    normalCount,
  };
}

export function getSavedBaseline(records: HistoryRecord[], mode: CompareMode): number {
  if (!Array.isArray(records) || records.length === 0) return 0;
  if (mode === 'latest') {
    return roundAmount(records[0].total);
  }
  return roundAmount(records.reduce((sum, rec) => sum + (Number.isFinite(rec.total) ? rec.total : 0), 0));
}

export function getCombinedComparison(
  records: HistoryRecord[],
  entries: number[],
  mode: CompareMode,
): ComparisonSummary {
  const liveBreakdown = calculateTotals(entries);
  const prevSaved = getSavedBaseline(records, mode);
  return {
    prevSaved,
    liveTotal: liveBreakdown.total,
    combined: roundAmount(prevSaved + liveBreakdown.total),
    liveBreakdown,
  };
}

export function getCategorySummary(state: BakeryState, category: string): CategorySummary {
  const liveEntries = state.entries[category] || [];
  const records = state.history[category] || [];
  const liveTotal = calculateTotals(liveEntries).total;
  const savedTotal = getSavedBaseline(records, 'all');
  const latestSaved = getSavedBaseline(records, 'latest');

  return {
    liveTotal,
    savedTotal,
    latestSaved,
    combinedTotal: roundAmount(savedTotal + liveTotal),
    recordCount: records.length,
  };
}

export function getAllCategoriesSummary(state: BakeryState): {
  liveTotal: number;
  savedTotal: number;
  grandTotal: number;
  recordCount: number;
} {
  let liveTotal = 0;
  let savedTotal = 0;
  let recordCount = 0;

  for (const cat of state.categories) {
    const summary = getCategorySummary(state, cat);
    liveTotal = roundAmount(liveTotal + summary.liveTotal);
    savedTotal = roundAmount(savedTotal + summary.savedTotal);
    recordCount += summary.recordCount;
  }

  return {
    liveTotal,
    savedTotal,
    grandTotal: roundAmount(liveTotal + savedTotal),
    recordCount,
  };
}

export function parseEntryInput(
  raw: string,
): { valid: true; value: number } | { valid: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Pehle koi number likhein.' };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num <= 0) {
    return { valid: false, error: '0 se bara sahi number likhein.' };
  }
  if (num > 1_000_000) {
    return { valid: false, error: 'Number bohot bara hai (max 1,000,000).' };
  }
  return { valid: true, value: roundAmount(num) };
}

export function validateCategoryName(
  raw: string,
  existingCategories: string[],
): { valid: true; name: string } | { valid: false; error: string } {
  const clean = raw.trim().replace(/\s+/g, ' ');
  if (!clean) {
    return { valid: false, error: 'Category ka naam likhna zaroori hai.' };
  }
  if (clean.length > 28) {
    return { valid: false, error: 'Naam 28 characters se chhota rakhein.' };
  }
  const exists = existingCategories.some((c) => c.toLowerCase() === clean.toLowerCase());
  if (exists) {
    return { valid: false, error: `"${clean}" category pehle se maujood hai.` };
  }
  return { valid: true, name: clean };
}

export function parseEditedRecord(
  rawTens: string,
  rawNormal: string,
): { valid: true; tens: number; normal: number; total: number } | { valid: false; error: string } {
  const tensStr = rawTens.trim() === '' ? '0' : rawTens.trim();
  const normalStr = rawNormal.trim() === '' ? '0' : rawNormal.trim();

  const tens = Number(tensStr);
  const normal = Number(normalStr);

  if (!Number.isFinite(tens) || tens < 0 || !Number.isFinite(normal) || normal < 0) {
    return { valid: false, error: '0 ya 0 se baray sahi numbers likhein.' };
  }
  const cleanTens = roundAmount(tens);
  const cleanNormal = roundAmount(normal);
  const total = roundAmount(cleanTens + cleanNormal);
  if (total <= 0) {
    return { valid: false, error: 'Kam az kam ek value 0 se bari honi chahiye.' };
  }

  return { valid: true, tens: cleanTens, normal: cleanNormal, total };
}

export function formatRecordDate(date: Date = new Date()): string {
  const day = date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${day} · ${time}`;
}

export function createRecordId(now: Date = new Date()): string {
  return `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createHistoryRecord(entries: number[], now: Date = new Date()): HistoryRecord {
  const totals = calculateTotals(entries);
  return {
    id: createRecordId(now),
    tens: totals.tens,
    normal: totals.normal,
    total: totals.total,
    date: formatRecordDate(now),
    entries: [...entries],
  };
}

export function createDefaultState(): BakeryState {
  const categories = [...DEFAULT_CATEGORIES];
  const entries: Record<string, number[]> = {};
  const history: Record<string, HistoryRecord[]> = {};

  for (const cat of categories) {
    entries[cat] = [];
    history[cat] = [];
  }

  return {
    categories,
    activeCategory: 'Cakes',
    entries,
    history,
    compareMode: 'latest',
  };
}

function sanitizeEntries(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => Number(item))
    .filter((num) => Number.isFinite(num) && num > 0 && num <= 1_000_000)
    .map((num) => roundAmount(num));
}

function sanitizeHistory(value: unknown, cat: string): HistoryRecord[] {
  if (!Array.isArray(value)) return [];
  const results: HistoryRecord[] = [];

  value.forEach((raw, idx) => {
    if (!raw || typeof raw !== 'object') return;
    const item = raw as Record<string, unknown>;
    const tens = Number(item.tens);
    const normal = Number(item.normal);
    const cleanTens = Number.isFinite(tens) && tens >= 0 ? roundAmount(tens) : 0;
    const cleanNormal = Number.isFinite(normal) && normal >= 0 ? roundAmount(normal) : 0;
    const rawTotal = Number(item.total);
    const total =
      Number.isFinite(rawTotal) && rawTotal >= 0
        ? roundAmount(rawTotal)
        : roundAmount(cleanTens + cleanNormal);
    const date = typeof item.date === 'string' && item.date.trim() ? item.date : 'Saved record';
    const id = typeof item.id === 'string' && item.id.trim() ? item.id : `legacy-${cat}-${idx}`;
    const entries = Array.isArray(item.entries) ? sanitizeEntries(item.entries) : undefined;

    results.push({
      id,
      tens: cleanTens,
      normal: cleanNormal,
      total,
      date,
      ...(entries && entries.length > 0 ? { entries } : {}),
    });
  });

  return results;
}

/**
 * Loads and migrates saved state from localStorage (`bakery_calc_v2`).
 * Preserves compatibility with the legacy HTML prototype (drops "Donuts", ensures "Cupcakes").
 */
export function normalizeLoadedState(raw: string | null): BakeryState {
  const data = createDefaultState();
  if (!raw) return data;

  try {
    const parsed = JSON.parse(raw) as Partial<BakeryState> & Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return data;

    if (Array.isArray(parsed.categories)) {
      const seen = new Set<string>();
      const cleaned: string[] = [];

      for (const item of parsed.categories) {
        if (typeof item !== 'string') continue;
        const name = item.trim();
        if (!name || name.toLowerCase() === 'donuts') continue;
        const key = name.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        cleaned.push(name);
      }

      if (cleaned.length > 0) {
        data.categories = cleaned;
      }
    }

    if (!data.categories.some((c) => c.toLowerCase() === 'cupcakes')) {
      data.categories.push('Cupcakes');
    }

    if (
      typeof parsed.activeCategory === 'string' &&
      data.categories.includes(parsed.activeCategory)
    ) {
      data.activeCategory = parsed.activeCategory;
    } else {
      data.activeCategory = data.categories[0] || 'Cakes';
    }

    if (parsed.compareMode === 'all' || parsed.compareMode === 'latest') {
      data.compareMode = parsed.compareMode;
    }

    const rawEntries =
      parsed.entries && typeof parsed.entries === 'object'
        ? (parsed.entries as Record<string, unknown>)
        : {};
    const rawHistory =
      parsed.history && typeof parsed.history === 'object'
        ? (parsed.history as Record<string, unknown>)
        : {};

    data.entries = {};
    data.history = {};

    for (const cat of data.categories) {
      data.entries[cat] = sanitizeEntries(rawEntries[cat]);
      data.history[cat] = sanitizeHistory(rawHistory[cat], cat);
    }
  } catch {
    return createDefaultState();
  }

  return data;
}

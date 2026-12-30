import { Pencil, Trash2 } from 'lucide-react';
import { formatNumber, HistoryRecord } from '../utils/bakeryLogic';

interface HistoryCardProps {
  category: string;
  records: HistoryRecord[];
  onEditRecord: (index: number) => void;
  onDeleteRecord: (index: number) => void;
  onRequestClearAll: () => void;
}

export function HistoryCard({
  category,
  records,
  onEditRecord,
  onDeleteRecord,
  onRequestClearAll,
}: HistoryCardProps) {
  const totalSaved = records.reduce((sum, r) => sum + r.total, 0);

  return (
    <section
      aria-label={`Saved records for ${category}`}
      className="bg-bakery-surface border border-bakery-border rounded-2xl p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-bakery-text truncate">
            Saved Records ({category})
          </h2>
          {records.length > 0 && (
            <p className="text-xs text-bakery-subtle mt-0.5 tabular-nums">
              {records.length} {records.length === 1 ? 'record' : 'records'}
              <span className="mx-1.5" aria-hidden="true">·</span>
              Total {formatNumber(totalSaved)}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onRequestClearAll}
          disabled={records.length === 0}
          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-bakery-red-bg border border-bakery-red-border text-bakery-red text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-bakery-red/25 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-red"
        >
          Clear All
        </button>
      </div>

      {records.length === 0 ? (
        <div className="py-8 text-center flex flex-col gap-1">
          <p className="text-sm font-medium text-bakery-muted">
            Abhi koi record save nahi hua.
          </p>
          <p className="text-xs text-bakery-subtle">
            Numbers add karke &ldquo;Save Total&rdquo; dabayein to yahan history mehfooz hogi.
          </p>
        </div>
      ) : (
        <ul data-testid="history-list" className="divide-y divide-bakery-border -mx-1">
          {records.map((rec, idx) => (
            <li
              key={rec.id}
              className="py-3.5 px-1 first:pt-1 last:pb-1 flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-xs text-bakery-muted">{rec.date}</span>
                  <div className="text-sm text-bakery-subtle tabular-nums">
                    <span>10s: </span>
                    <span className="text-bakery-text font-medium">{formatNumber(rec.tens)}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>Normal: </span>
                    <span className="text-bakery-text font-medium">{formatNumber(rec.normal)}</span>
                  </div>
                </div>

                <span className="font-display tabular-nums text-2xl font-bold text-bakery-accent shrink-0 leading-none pt-0.5">
                  {formatNumber(rec.total)}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => onEditRecord(idx)}
                  aria-label={`Edit record ${formatNumber(rec.total)} from ${rec.date}`}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-bakery-surface-alt border border-bakery-border text-bakery-text text-xs font-semibold hover:bg-bakery-surface-hover transition-colors cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-accent"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRecord(idx)}
                  aria-label={`Delete record ${formatNumber(rec.total)} from ${rec.date}`}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-bakery-red-bg border border-bakery-red-border text-bakery-red text-xs font-semibold hover:bg-bakery-red/25 transition-colors cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bakery-red"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

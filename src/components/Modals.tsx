import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  formatNumber,
  HistoryRecord,
  parseEditedRecord,
  validateCategoryName,
} from '../utils/bakeryLogic';

interface EditRecordModalProps {
  record: HistoryRecord | null;
  onClose: () => void;
  onSave: (tens: number, normal: number, total: number) => void;
}

export function EditRecordModal({ record, onClose, onSave }: EditRecordModalProps) {
  const [tens, setTens] = useState('');
  const [normal, setNormal] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (record) {
      setTens(String(record.tens));
      setNormal(String(record.normal));
      setError(null);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [record]);

  useEffect(() => {
    if (!record) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [record, onClose]);

  if (!record) return null;

  const previewTens = Number(tens || 0);
  const previewNormal = Number(normal || 0);
  const previewTotal =
    Number.isFinite(previewTens) && Number.isFinite(previewNormal) && previewTens >= 0 && previewNormal >= 0
      ? previewTens + previewNormal
      : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseEditedRecord(tens, normal);
    if (!parsed.valid) {
      setError(parsed.error);
      return;
    }
    onSave(parsed.tens, parsed.normal, parsed.total);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-bakery-surface border border-bakery-border rounded-2xl p-5 w-full max-w-sm flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 id="edit-modal-title" className="text-lg font-display font-bold text-bakery-accent">
            Record Edit Karein
          </h3>
          <span className="text-xs text-bakery-subtle">{record.date}</span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-tens-input" className="text-xs font-medium text-bakery-muted">
              10s Alag
            </label>
            <input
              ref={inputRef}
              id="edit-tens-input"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={tens}
              onChange={(e) => {
                setTens(e.target.value);
                if (error) setError(null);
              }}
              className="w-full min-h-[44px] bg-bakery-bg border border-bakery-border rounded-xl px-3.5 py-2.5 text-base font-display tabular-nums text-bakery-text focus:outline-none focus:border-bakery-accent"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-normal-input" className="text-xs font-medium text-bakery-muted">
              Normal (Baqi)
            </label>
            <input
              id="edit-normal-input"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={normal}
              onChange={(e) => {
                setNormal(e.target.value);
                if (error) setError(null);
              }}
              className="w-full min-h-[44px] bg-bakery-bg border border-bakery-border rounded-xl px-3.5 py-2.5 text-base font-display tabular-nums text-bakery-text focus:outline-none focus:border-bakery-accent"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-bakery-border">
            <span className="text-xs text-bakery-muted">Updated Total</span>
            <span className="font-display tabular-nums text-lg font-bold text-bakery-accent">
              {previewTotal === null ? '—' : formatNumber(previewTotal)}
            </span>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-bakery-red">
              {error}
            </p>
          )}

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] rounded-xl bg-bakery-surface-alt border border-bakery-border text-bakery-text text-sm font-semibold hover:bg-bakery-surface-hover transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] rounded-xl bg-bakery-accent hover:bg-bakery-accent-hover text-bakery-bg text-sm font-bold transition-colors cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface AddCategoryModalProps {
  open: boolean;
  existingCategories: string[];
  onClose: () => void;
  onAdd: (name: string) => void;
}

export function AddCategoryModal({
  open,
  existingCategories,
  onClose,
  onAdd,
}: AddCategoryModalProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setError(null);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateCategoryName(name, existingCategories);
    if (!result.valid) {
      setError(result.error);
      return;
    }
    onAdd(result.name);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-cat-title"
      onClick={onClose}
    >
      <div
        className="bg-bakery-surface border border-bakery-border rounded-2xl p-5 w-full max-w-sm flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="add-cat-title" className="text-lg font-display font-bold text-bakery-accent">
          Nayi Category Add Karein
        </h3>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="new-category-input" className="text-xs font-medium text-bakery-muted">
              Category Name
            </label>
            <input
              ref={inputRef}
              id="new-category-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Pastries, Biscuits, Rusks"
              maxLength={28}
              className="w-full min-h-[44px] bg-bakery-bg border border-bakery-border rounded-xl px-3.5 py-2.5 text-base text-bakery-text placeholder:text-bakery-subtle focus:outline-none focus:border-bakery-accent"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-bakery-red">
              {error}
            </p>
          )}

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] rounded-xl bg-bakery-surface-alt border border-bakery-border text-bakery-text text-sm font-semibold hover:bg-bakery-surface-hover transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] rounded-xl bg-bakery-accent hover:bg-bakery-accent-hover text-bakery-bg text-sm font-bold transition-colors cursor-pointer"
            >
              Add Category
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        className="bg-bakery-surface border border-bakery-border rounded-2xl p-5 w-full max-w-sm flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-1.5">
          <h3 id="confirm-modal-title" className="text-lg font-display font-bold text-bakery-text">
            {title}
          </h3>
          <p className="text-sm text-bakery-muted leading-relaxed">{description}</p>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[44px] rounded-xl bg-bakery-surface-alt border border-bakery-border text-bakery-text text-sm font-semibold hover:bg-bakery-surface-hover transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 min-h-[44px] rounded-xl bg-bakery-red text-white text-sm font-bold hover:bg-bakery-red/90 transition-colors cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

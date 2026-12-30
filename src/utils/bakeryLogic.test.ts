import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTotals,
  createDefaultState,
  createHistoryRecord,
  getAllCategoriesSummary,
  getCombinedComparison,
  getSavedBaseline,
  isTenEntry,
  normalizeLoadedState,
  parseEditedRecord,
  parseEntryInput,
  validateCategoryName,
} from './bakeryLogic';

test('isTenEntry separates positive multiples of 10 from normal entries', () => {
  assert.equal(isTenEntry(10), true);
  assert.equal(isTenEntry(20), true);
  assert.equal(isTenEntry(100), true);
  assert.equal(isTenEntry(1), false);
  assert.equal(isTenEntry(5), false);
  assert.equal(isTenEntry(12), false);
  assert.equal(isTenEntry(15), false);
  assert.equal(isTenEntry(0), false);
  assert.equal(isTenEntry(-10), false);
  assert.equal(isTenEntry(10.5), false);
});

test('calculateTotals splits 10s Alag and Normal (Baqi) accurately', () => {
  const result = calculateTotals([10, 5, 12, 20, 1]);
  assert.deepEqual(result, {
    tens: 30,
    normal: 18,
    total: 48,
    tensCount: 2,
    normalCount: 3,
  });
});

test('calculateTotals handles empty list and decimal entries safely', () => {
  assert.deepEqual(calculateTotals([]), {
    tens: 0,
    normal: 0,
    total: 0,
    tensCount: 0,
    normalCount: 0,
  });

  const decimals = calculateTotals([10, 1.1, 2.2]);
  assert.equal(decimals.tens, 10);
  assert.equal(decimals.normal, 3.3);
  assert.equal(decimals.total, 13.3);
});

test('getSavedBaseline and getCombinedComparison support latest and all modes', () => {
  const records = [
    { id: 'r2', tens: 20, normal: 5, total: 25, date: '30 Dec · 2:00 PM' },
    { id: 'r1', tens: 10, normal: 7, total: 17, date: '30 Dec · 10:00 AM' },
  ];

  assert.equal(getSavedBaseline(records, 'latest'), 25);
  assert.equal(getSavedBaseline(records, 'all'), 42);

  const latestComp = getCombinedComparison(records, [10, 3], 'latest');
  assert.equal(latestComp.prevSaved, 25);
  assert.equal(latestComp.liveTotal, 13);
  assert.equal(latestComp.combined, 38);

  const allComp = getCombinedComparison(records, [10, 3], 'all');
  assert.equal(allComp.prevSaved, 42);
  assert.equal(allComp.liveTotal, 13);
  assert.equal(allComp.combined, 55);
});

test('parseEntryInput validates positive numbers and rejects bad inputs', () => {
  assert.deepEqual(parseEntryInput('10'), { valid: true, value: 10 });
  assert.deepEqual(parseEntryInput(' 12.5 '), { valid: true, value: 12.5 });
  assert.equal(parseEntryInput('').valid, false);
  assert.equal(parseEntryInput('   ').valid, false);
  assert.equal(parseEntryInput('0').valid, false);
  assert.equal(parseEntryInput('-5').valid, false);
  assert.equal(parseEntryInput('abc').valid, false);
  assert.equal(parseEntryInput('2000000').valid, false);
});

test('validateCategoryName trims whitespace and rejects duplicates or blanks', () => {
  assert.deepEqual(validateCategoryName('  Pastries  ', ['Cakes', 'Sundaes']), {
    valid: true,
    name: 'Pastries',
  });
  assert.equal(validateCategoryName('', ['Cakes']).valid, false);
  assert.equal(validateCategoryName('cakes', ['Cakes']).valid, false);
  assert.equal(validateCategoryName('A'.repeat(30), ['Cakes']).valid, false);
});

test('parseEditedRecord rejects negatives and all-zero updates', () => {
  assert.deepEqual(parseEditedRecord('20', '8'), {
    valid: true,
    tens: 20,
    normal: 8,
    total: 28,
  });
  assert.deepEqual(parseEditedRecord('10', ''), {
    valid: true,
    tens: 10,
    normal: 0,
    total: 10,
  });
  assert.equal(parseEditedRecord('0', '0').valid, false);
  assert.equal(parseEditedRecord('-10', '5').valid, false);
  assert.equal(parseEditedRecord('abc', '5').valid, false);
});

test('normalizeLoadedState migrates legacy data, removes Donuts, and ensures Cupcakes', () => {
  const legacyRaw = JSON.stringify({
    categories: ['Cakes', 'Donuts', 'Brownies'],
    activeCategory: 'Donuts',
    entries: {
      Cakes: [10, 5, -2],
      Donuts: [99],
    },
    history: {
      Cakes: [{ tens: 10, normal: 2, total: 12, date: '29 Dec · 9:00 AM' }],
      Donuts: [{ tens: 50, normal: 0, total: 50, date: '29 Dec · 8:00 AM' }],
    },
  });

  const state = normalizeLoadedState(legacyRaw);
  assert.deepEqual(state.categories, ['Cakes', 'Brownies', 'Cupcakes']);
  assert.equal(state.activeCategory, 'Cakes');
  assert.deepEqual(state.entries.Cakes, [10, 5]);
  assert.equal(state.entries.Donuts, undefined);
  assert.equal(state.history.Donuts, undefined);
  assert.equal(state.history.Cakes.length, 1);
  assert.equal(state.history.Cakes[0].total, 12);
  assert.ok(state.history.Cakes[0].id);
  assert.deepEqual(state.entries.Cupcakes, []);
  assert.deepEqual(state.history.Cupcakes, []);
});

test('normalizeLoadedState falls back safely on malformed JSON', () => {
  const state = normalizeLoadedState('{broken json');
  assert.deepEqual(state, createDefaultState());
});

test('createHistoryRecord and getAllCategoriesSummary compute consistent totals', () => {
  const state = createDefaultState();
  const record = createHistoryRecord([10, 5, 12], new Date('2026-12-30T14:50:00Z'));
  assert.equal(record.tens, 10);
  assert.equal(record.normal, 17);
  assert.equal(record.total, 27);
  assert.deepEqual(record.entries, [10, 5, 12]);

  state.history.Cakes = [record];
  state.entries.Sundaes = [10, 10];
  const overall = getAllCategoriesSummary(state);
  assert.equal(overall.savedTotal, 27);
  assert.equal(overall.liveTotal, 20);
  assert.equal(overall.grandTotal, 47);
  assert.equal(overall.recordCount, 1);
});

import assert from 'node:assert/strict';
import test from 'node:test';

import { getDatePresets } from './datePresets.ts';

test('getDatePresets returns expected executive date ranges', () => {
  const fixedNow = new Date(2026, 11, 25); // 2026-12-25
  const presets = getDatePresets(fixedNow);

  const byKey = Object.fromEntries(presets.map((p) => [p.key, p]));

  assert.equal(byKey.today.start_date, '2026-12-25');
  assert.equal(byKey.today.end_date, '2026-12-25');
  assert.equal(byKey.week.start_date, '2026-12-19');
  assert.equal(byKey.week.end_date, '2026-12-25');
  assert.equal(byKey.month.start_date, '2026-12-01');
  assert.equal(byKey.month.end_date, '2026-12-25');
  assert.equal(byKey.year.start_date, '2026-01-01');
  assert.equal(byKey.year.end_date, '2026-12-25');
  assert.equal(byKey.all.start_date, undefined);
});

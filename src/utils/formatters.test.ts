import assert from 'node:assert/strict';
import test from 'node:test';

import { formatCompactNumber, formatCurrency, maskPersonName } from './formatters.ts';

test('formatCurrency formats USD cleanly', () => {
  assert.equal(formatCurrency(1250.5), '$1,250.50');
  assert.equal(formatCurrency(0), '$0.00');
});

test('formatCompactNumber shortens large counts', () => {
  assert.equal(formatCompactNumber(1500), '1.5K');
  assert.equal(formatCompactNumber(42), '42');
});

test('maskPersonName enforces HIPAA minimum-necessary initials', () => {
  assert.equal(maskPersonName('Jane', 'Doe'), 'J. D.');
  assert.equal(maskPersonName('  alice ', ' smith '), 'A. S.');
  assert.equal(maskPersonName('John', null), 'J.');
  assert.equal(maskPersonName(null, null), 'N/A');
});

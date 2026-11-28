import test from 'node:test';
import assert from 'node:assert/strict';

import { sampleIndices, sampleLines } from '../src/index.js';

test('sampleIndices keeps first and last for a two-item sequence', () => {
  assert.deepEqual(sampleIndices(2, 5), [0, 1]);
});

test('sampleIndices keeps only the single item for a one-item sequence', () => {
  assert.deepEqual(sampleIndices(1, 5), [0]);
});

test('sampleIndices returns empty for an empty sequence', () => {
  assert.deepEqual(sampleIndices(0, 5), []);
});

test('sampleIndices keeps every middle item when maxSamples is large enough', () => {
  assert.deepEqual(sampleIndices(5, 10), [0, 1, 2, 3, 4]);
});

test('sampleIndices samples the middle when maxSamples is smaller than the middle', () => {
  // total 10 -> middle 8, keep 3 -> stride 8/3 = 2.666..., offsets 0,2,5
  assert.deepEqual(sampleIndices(10, 3), [0, 1, 3, 6, 9]);
});

test('sampleIndices keeps only first and last when maxSamples is zero', () => {
  assert.deepEqual(sampleIndices(10, 0), [0, 9]);
});

test('sampleIndices rejects negative total', () => {
  assert.throws(() => sampleIndices(-1, 3), RangeError);
});

test('sampleIndices rejects non-integer maxSamples', () => {
  assert.throws(() => sampleIndices(10, 2.5), RangeError);
});

test('sampleLines returns the matching lines in order', () => {
  const lines = ['a', 'b', 'c', 'd', 'e'];
  assert.deepEqual(sampleLines(lines, 1), ['a', 'b', 'e']);
});

test('sampleLines returns all lines when maxSamples covers the middle', () => {
  const lines = ['a', 'b', 'c'];
  assert.deepEqual(sampleLines(lines, 10), ['a', 'b', 'c']);
});

test('sampleLines handles empty input', () => {
  assert.deepEqual(sampleLines([], 5), []);
});

test('sampleLines rejects non-string entries', () => {
  assert.throws(() => sampleLines(['a', 1], 1), TypeError);
});

test('sampleLines rejects non-array input', () => {
  assert.throws(() => sampleLines('not an array', 1), TypeError);
});

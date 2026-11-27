// Core sampling logic. Kept separate from the public entry point so the
// algorithm can be tested without pulling in the re-export module.

/**
 * Decide which indices of a sequence to keep when we must retain the first
 * and last elements and sample a bounded number of items in between.
 *
 * The sampling is deterministic: we keep every stride-th element starting
 * from the second element, which spreads the kept lines evenly across the
 * middle. This is deliberately simple and reproducible; a random sample
 * would make tests and log comparisons non-deterministic.
 *
 * @param {number} total Number of items in the sequence.
 * @param {number} maxSamples Maximum number of middle items to keep.
 * @returns {number[]} Sorted indices to keep.
 */
export function sampleIndices(total, maxSamples) {
  if (!Number.isInteger(total) || total < 0) {
    throw new RangeError('total must be a non-negative integer');
  }
  if (!Number.isInteger(maxSamples) || maxSamples < 0) {
    throw new RangeError('maxSamples must be a non-negative integer');
  }

  // Nothing to keep for an empty sequence.
  if (total === 0) {
    return [];
  }

  // A single item is both first and last; keep it once.
  if (total === 1) {
    return [0];
  }

  const first = 0;
  const last = total - 1;

  // The middle region excludes the first and last items.
  const middleCount = total - 2;
  if (middleCount <= 0 || maxSamples === 0) {
    return [first, last];
  }

  const keep = Math.min(maxSamples, middleCount);

  // If we can keep every middle item, do so rather than sampling.
  if (keep >= middleCount) {
    const all = [];
    for (let i = 0; i < total; i += 1) {
      all.push(i);
    }
    return all;
  }

  // Choose `keep` indices evenly across the middle range [1, total-2].
  // stride is the step in the middle region, not in the whole sequence.
  const stride = middleCount / keep;
  const indices = [first];
  for (let k = 0; k < keep; k += 1) {
    // Floor keeps the sample deterministic and biased toward earlier lines,
    // which is fine for log triage: earlier context is usually more useful.
    const offset = Math.floor(k * stride);
    indices.push(1 + offset);
  }
  indices.push(last);
  return indices;
}

/**
 * Sample an array-like sequence of strings, keeping first and last items and
 * at most `maxSamples` items in between.
 *
 * @param {string[]} lines Input lines.
 * @param {number} maxSamples Maximum number of middle lines to keep.
 * @returns {string[]} Sampled lines.
 */
export function sampleLines(lines, maxSamples) {
  if (!Array.isArray(lines)) {
    throw new TypeError('lines must be an array of strings');
  }
  for (let i = 0; i < lines.length; i += 1) {
    if (typeof lines[i] !== 'string') {
      throw new TypeError(`lines[${i}] must be a string`);
    }
  }
  const indices = sampleIndices(lines.length, maxSamples);
  const out = new Array(indices.length);
  for (let i = 0; i < indices.length; i += 1) {
    out[i] = lines[indices[i]];
  }
  return out;
}

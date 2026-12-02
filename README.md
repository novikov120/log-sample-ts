# log-sample-ts

Keeps first and last log lines, sampling those in between.

## Usage

```js
import { sampleLines } from './src/index.js';

const lines = [
  '2024-01-01T00:00:00Z start',
  '2024-01-01T00:00:01Z step 1',
  '2024-01-01T00:00:02Z step 2',
  '2024-01-01T00:00:03Z step 3',
  '2024-01-01T00:00:04Z step 4',
  '2024-01-01T00:00:05Z done',
];

console.log(sampleLines(lines, 2));
// [
//   '2024-01-01T00:00:00Z start',
//   '2024-01-01T00:00:02Z step 2',
//   '2024-01-01T00:00:04Z step 4',
//   '2024-01-01T00:00:05Z done',
// ]
```

The module also exports `sampleIndices(total, maxSamples)`, which returns the
indices that would be kept for a sequence of the given length.

## Why this exists

When a log file is too large to read in full, the useful information is usually
at the beginning (startup context) and the end (the failure). Middle lines are
mostly repetitive. This library lets you keep both ends and a bounded number of
middle lines so a single `less` session stays useful.

The trade-off is determinism: the middle sample is chosen by evenly spaced
indices, not randomly. That makes output reproducible and testable, at the cost
of potentially missing a rare line that a random sample might have caught.

## Edge cases

- A one-line input keeps that single line once, not twice.
- An empty input returns an empty array.
- `maxSamples` counts only middle lines; the first and last are always kept in
  addition.
- The middle sample is biased toward earlier lines because the stride is
  floored. If you need an even spread including the last middle line, choose a
  larger `maxSamples`.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.


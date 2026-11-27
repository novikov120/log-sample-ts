// Public entry point. Re-export the sampling helpers so consumers can import
// from the package root without knowing the internal module layout.

export { sampleIndices, sampleLines } from './core.js';

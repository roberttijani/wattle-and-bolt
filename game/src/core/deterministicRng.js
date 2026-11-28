// Deterministic Mulberry32 PRNG and seeded spatial utilities.

export function createDeterministicRng(initialSeed = 42) {
  let state = (initialSeed >>> 0) || 1;

  function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function range(min, max) {
    return min + (max - min) * nextFloat();
  }

  function intRange(min, maxInclusive) {
    return Math.floor(range(min, maxInclusive + 1));
  }

  function pick(list) {
    return list[Math.floor(nextFloat() * list.length)];
  }

  function chance(probability) {
    return nextFloat() < probability;
  }

  function reset(seedValue = initialSeed) {
    state = (seedValue >>> 0) || 1;
  }

  return {
    nextFloat,
    range,
    intRange,
    pick,
    chance,
    reset,
    seed: initialSeed,
  };
}

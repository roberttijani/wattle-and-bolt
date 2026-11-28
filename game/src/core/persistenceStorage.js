// Safe localStorage persistence for high score, fastest escape, unlocked feats, and mastery stats.

const STORAGE_KEY = 'wattle_and_bolt_profile_v1';

function createDefaultProfile() {
  return {
    bestScore: 0,
    bestDistance: 0,
    fastestEscapeSec: null,
    totalEscapes: 0,
    totalRuns: 0,
    unlockedFeats: [],
    muted: false,
  };
}

export function loadPlayerProfile() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw);
    return {
      bestScore: Number(parsed.bestScore) || 0,
      bestDistance: Number(parsed.bestDistance) || 0,
      fastestEscapeSec: typeof parsed.fastestEscapeSec === 'number' ? parsed.fastestEscapeSec : null,
      totalEscapes: Number(parsed.totalEscapes) || 0,
      totalRuns: Number(parsed.totalRuns) || 0,
      unlockedFeats: Array.isArray(parsed.unlockedFeats) ? parsed.unlockedFeats.slice(0, 24) : [],
      muted: Boolean(parsed.muted),
    };
  } catch {
    return createDefaultProfile();
  }
}

export function savePlayerProfile(profile) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Private browsing or disabled storage: profile remains in memory for this session.
  }
}

export function recordRunSummary(profile, summary) {
  const next = {
    ...profile,
    totalRuns: profile.totalRuns + 1,
    bestScore: Math.max(profile.bestScore, Math.floor(summary.score)),
    bestDistance: Math.max(profile.bestDistance, Math.floor(summary.distance)),
    totalEscapes: profile.totalEscapes + (summary.escaped ? 1 : 0),
    fastestEscapeSec:
      summary.escaped && (profile.fastestEscapeSec === null || summary.elapsedSec < profile.fastestEscapeSec)
        ? Number(summary.elapsedSec.toFixed(1))
        : profile.fastestEscapeSec,
    unlockedFeats: Array.from(new Set([...profile.unlockedFeats, ...(summary.newFeats || [])])),
  };
  savePlayerProfile(next);
  return next;
}

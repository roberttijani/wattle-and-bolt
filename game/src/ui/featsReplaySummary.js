// Evaluates the 12 unlockable Feats/Medals, run letter grade (S/A/B/C), and circular SVG medal icons.

import { FEAT_CATALOG } from '../core/gameConstants.js';

const MEDAL_GLYPHS = {
  first_escape: '<rect x="6" y="6" width="12" height="12" fill="none" stroke="#1d1916" stroke-width="1.8"/><path d="M12 6v12M6 12h12" stroke="#1d1916" stroke-width="1.5"/>',
  ghost_gobbler: '<path d="M5 17l7-11 7 11z" fill="#c9983a" stroke="#1d1916" stroke-width="1.5"/>',
  blade_dancer: '<path d="M6 17L18 6l-2 6-5 5z" fill="#fffaf0" stroke="#1d1916" stroke-width="1.4"/>',
  oven_dodger: '<path d="M12 5c2 3 4 5 4 8a4 4 0 11-8 0c0-3 2-5 4-8z" fill="#c83e2b" stroke="#1d1916" stroke-width="1.4"/>',
  corn_trickster: '<ellipse cx="12" cy="12" rx="3.4" ry="6.2" fill="#ffe284" stroke="#1d1916" stroke-width="1.4"/>',
  close_call_ace: '<polygon points="12,5 14,10 19,10 15,13 16.5,18 12,15 7.5,18 9,13 5,10 10,10" fill="#fffaf0" stroke="#1d1916" stroke-width="1.3"/>',
  no_hit_run: '<path d="M12 18s-6-3.8-6-8a3.4 3.4 0 016-2 3.4 3.4 0 016 2c0 4.2-6 8-6 8z" fill="#c83e2b" stroke="#1d1916" stroke-width="1.4"/>',
  barrel_vault: '<rect x="7" y="6" width="10" height="12" rx="3" fill="#9c5c2e" stroke="#1d1916" stroke-width="1.5"/>',
  speed_turkey: '<path d="M6 14h9l-3-5 6 3-9 6z" fill="#2a6b5c" stroke="#1d1916" stroke-width="1.3"/>',
  full_feast: '<circle cx="12" cy="12" r="5" fill="#f2a72b" stroke="#1d1916" stroke-width="1.5"/>',
  cornfield_clear: '<path d="M6 16l6-9 6 9z" fill="#2a6b5c" stroke="#1d1916" stroke-width="1.5"/>',
  high_roller: '<path d="M6 16l2-8 4 4 4-4 2 8z" fill="#ffe399" stroke="#1d1916" stroke-width="1.4"/>',
};

export function renderFeatMedalSvg(featId, unlocked) {
  const fill = unlocked ? '#f2a72b' : '#c8bca6';
  const rim = unlocked ? '#c83e2b' : '#7a7064';
  const glyph = MEDAL_GLYPHS[featId] || '<circle cx="12" cy="12" r="4" fill="#1d1916"/>';
  return `<svg width="28" height="28" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="${fill}" stroke="#1d1916" stroke-width="1.8"/><circle cx="12" cy="12" r="8.4" fill="none" stroke="${rim}" stroke-width="1.1" stroke-dasharray="2 1.5"/>${glyph}</svg>`;
}

export function computeRunGrade(summary) {
  const score = summary.score || 0;
  if (summary.escaped && score >= 5200) return 'S';
  if (summary.escaped || score >= 3600) return 'A';
  if (score >= 1800) return 'B';
  return 'C';
}

export function createFeatsReplayTracker(rootEl, initialUnlocked = []) {
  const unlocked = new Set(initialUnlocked);
  const runNewUnlocked = new Set();

  const toast = document.createElement('div');
  toast.className = 'wb-feat-toast';
  rootEl.appendChild(toast);
  let toastTimer = 0;

  function showToast(featName) {
    toast.textContent = `FEAT UNLOCKED: ${featName}`;
    toast.classList.add('visible');
    toastTimer = 2.8;
  }

  function unlockIf(condition, featId) {
    if (!condition || unlocked.has(featId)) return;
    unlocked.add(featId);
    runNewUnlocked.add(featId);
    const entry = FEAT_CATALOG.find((f) => f.id === featId);
    if (entry) showToast(entry.name);
  }

  function resetRunTracker() {
    runNewUnlocked.clear();
  }

  function evaluate(playerState, escaped) {
    unlockIf(escaped, 'first_escape');
    unlockIf(playerState.stealthEvades >= 3, 'ghost_gobbler');
    unlockIf(playerState.knifeCloseCalls >= 3, 'blade_dancer');
    unlockIf(escaped && playerState.ovenHitsTaken === 0, 'oven_dodger');
    unlockIf(playerState.decoyTricks >= 3, 'corn_trickster');
    unlockIf(playerState.bestStreak >= 4, 'close_call_ace');
    unlockIf(escaped && !playerState.tookAnyDamage, 'no_hit_run');
    unlockIf(playerState.barrelVaults >= 3, 'barrel_vault');
    unlockIf(escaped && playerState.elapsedSec <= 95, 'speed_turkey');
    unlockIf(playerState.pickupsCollected >= 12, 'full_feast');
    unlockIf(playerState.maxDistance >= 600, 'cornfield_clear');
    unlockIf(playerState.score >= 5000, 'high_roller');
  }

  function updateToast(dt) {
    if (toastTimer > 0) {
      toastTimer = Math.max(0, toastTimer - dt);
      if (toastTimer === 0) toast.classList.remove('visible');
    }
  }

  function getUnlockedNames() {
    return FEAT_CATALOG.filter((f) => unlocked.has(f.id)).map((f) => f.name);
  }

  return {
    resetRunTracker,
    evaluate,
    updateToast,
    getRunNewFeats: () => Array.from(runNewUnlocked),
    getAllUnlockedIds: () => Array.from(unlocked),
    getUnlockedNames,
  };
}

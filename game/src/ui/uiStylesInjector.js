// Applies stage-adaptive UI accent tokens cleanly onto document root.

export function injectUiStyles(stageAccentHex = '#f2b85c') {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.style.setProperty('--wb-stage-accent', stageAccentHex);
  }
}

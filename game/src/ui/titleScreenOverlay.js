// Vintage Autumn Almanac Title Screen: outlined slab-serif banner + parchment STAGE ROUTE BOARD clipboard.

import { GAME_SUBTITLE, GAME_TITLE, STAGES } from '../core/gameConstants.js';

const STAGE_ICONS = [
  '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M2 9l6-5 6 5v5H2z" fill="#c83e2b" stroke="#1d1916" stroke-width="1.3"/><rect x="6" y="10" width="4" height="4" fill="#f2a72b"/></svg>',
  '<svg width="16" height="16" viewBox="0 0 16 16"><ellipse cx="8" cy="8" rx="3.2" ry="6" fill="#f2a72b" stroke="#1d1916" stroke-width="1.3"/><path d="M4 13c1-3 2-4 4-4s3 1 4 4" fill="#2a6b5c" stroke="#1d1916" stroke-width="1.1"/></svg>',
  '<svg width="16" height="16" viewBox="0 0 16 16"><rect x="4" y="4" width="8" height="9" rx="2" fill="#f2a72b" stroke="#1d1916" stroke-width="1.3"/><path d="M3 4h10M6 2h4" stroke="#1d1916" stroke-width="1.6"/></svg>',
  '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 2c2 3 4 5 4 8a4 4 0 11-8 0c0-3 2-5 4-8z" fill="#c83e2b" stroke="#1d1916" stroke-width="1.2"/><circle cx="8" cy="10.5" r="1.8" fill="#ffe082"/></svg>',
];

export function createTitleScreenOverlay(rootEl, callbacks) {
  let selectedStage = 0;
  let endlessEnabled = false;

  const container = document.createElement('div');
  container.className = 'wb-title-screen';

  const topBlock = document.createElement('div');
  topBlock.className = 'wb-title-top';

  const title = document.createElement('h1');
  title.className = 'wb-title-main wb-slab-outline';
  title.innerHTML = 'WATTLE<br>&amp; BOLT';

  const ribbon = document.createElement('div');
  ribbon.className = 'wb-ribbon';
  ribbon.textContent = GAME_SUBTITLE;

  // Left Parchment Clipboard: STAGE ROUTE BOARD (4/4)
  const board = document.createElement('div');
  board.className = 'wb-clipboard punched wb-route-board';

  const clip = document.createElement('div');
  clip.className = 'wb-clip';

  const hdr = document.createElement('div');
  hdr.className = 'wb-board-hdr';
  hdr.innerHTML = '<span>STAGE ROUTE BOARD</span><span class="wb-board-tag">4/4 STAGES</span>';

  const stageList = document.createElement('div');
  stageList.className = 'wb-stage-list';
  const stageButtons = [];

  STAGES.forEach((stage, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `wb-stage-row-btn${idx === 0 ? ' selected' : ''}`;
    btn.innerHTML = `
      <span class="wb-stage-left">${STAGE_ICONS[idx]}<span>${stage.number}. ${stage.name}</span></span>
      <span class="wb-stage-dist">${stage.startDist}-${stage.endDist}m</span>
    `;
    btn.addEventListener('click', () => {
      selectedStage = idx;
      stageButtons.forEach((b, j) => b.classList.toggle('selected', j === selectedStage));
      if (callbacks.onSelectStage) callbacks.onSelectStage(selectedStage);
    });
    stageButtons.push(btn);
    stageList.appendChild(btn);
  });

  const ctas = document.createElement('div');
  ctas.className = 'wb-title-ctas';

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'wb-btn-almanac wb-btn-primary';
  playBtn.textContent = 'PLAY RUN';
  playBtn.addEventListener('click', () => {
    if (callbacks.onPlay) callbacks.onPlay(selectedStage, endlessEnabled);
  });

  const endlessBtn = document.createElement('button');
  endlessBtn.type = 'button';
  endlessBtn.className = 'wb-btn-endless';
  endlessBtn.textContent = 'ENDLESS: OFF';
  endlessBtn.addEventListener('click', () => {
    endlessEnabled = !endlessEnabled;
    endlessBtn.textContent = endlessEnabled ? 'ENDLESS: ON' : 'ENDLESS: OFF';
    endlessBtn.classList.toggle('active', endlessEnabled);
  });

  ctas.append(playBtn, endlessBtn);
  board.append(clip, hdr, stageList, ctas);
  topBlock.append(title, ribbon, board);

  const footer = document.createElement('div');
  footer.className = 'wb-title-footer';

  const controls = document.createElement('div');
  controls.className = 'wb-almanac-strip';
  controls.innerHTML =
    '<span class="wb-keycap">WASD</span> Move <span class="wb-keycap">SPACE</span> Jump/Flap <span class="wb-keycap">SHIFT</span> Dash <span class="wb-keycap">C</span> Hide <span class="wb-keycap">CLICK / E</span> Decoy';

  const bestStrip = document.createElement('div');
  bestStrip.className = 'wb-almanac-strip';
  bestStrip.textContent = `${GAME_TITLE} | BEST: 0 | FEATS: 0/12`;

  footer.append(controls, bestStrip);
  container.append(topBlock, footer);
  rootEl.appendChild(container);

  function setVisible(visible) {
    container.classList.toggle('hidden', !visible);
  }

  function updateProfile(profile) {
    bestStrip.textContent = `BEST: ${profile.bestScore} | ESCAPES: ${profile.totalEscapes} | FEATS: ${profile.unlockedFeats.length}/12`;
  }

  return {
    setVisible,
    updateProfile,
    getSelection: () => ({ stageIndex: selectedStage, endless: endlessEnabled }),
  };
}

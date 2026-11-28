// Vintage Autumn Almanac HUD: slim top track bar, left goals clipboard, portrait dialogue, kitchen alert, bottom gauges.

import { MAX_LIVES, TOTAL_ESCAPE_DISTANCE } from '../core/gameConstants.js';
import { FARMER_AI_STATE } from '../ai/farmerChaseSearchCornerAI.js';

const PORTRAIT_BARNABY = `<svg viewBox="0 0 44 44" width="44" height="44"><rect width="44" height="44" fill="#d9c69e"/><path d="M5 24l5-12 6 9 6-11 6 11 6-9 5 12z" fill="#b84a1e" stroke="#1d1916" stroke-width="1.3"/><ellipse cx="22" cy="31" rx="12" ry="10" fill="#6f3518" stroke="#1d1916" stroke-width="1.5"/><circle cx="22" cy="19" r="7.5" fill="#4c799b" stroke="#1d1916" stroke-width="1.5"/><circle cx="19" cy="17.5" r="2.2" fill="#fffaf0"/><circle cx="19.3" cy="17.5" r="1.1" fill="#1d1916"/><circle cx="25" cy="17.5" r="2.2" fill="#fffaf0"/><circle cx="25.3" cy="17.5" r="1.1" fill="#1d1916"/><polygon points="22,19 26,22 18,22" fill="#f2a72b" stroke="#1d1916" stroke-width="1.1"/><ellipse cx="22" cy="26" rx="2.8" ry="4.2" fill="#c83e2b" stroke="#1d1916" stroke-width="1.1"/></svg>`;

const PORTRAIT_FARMER = `<svg viewBox="0 0 44 44" width="44" height="44"><rect width="44" height="44" fill="#cfc0a2"/><rect x="9" y="29" width="26" height="15" rx="4" fill="#c83e2b" stroke="#1d1916" stroke-width="1.5"/><circle cx="22" cy="22" r="8" fill="#e2a87d" stroke="#1d1916" stroke-width="1.5"/><path d="M16 24c2 2 10 2 12 0" stroke="#5c331c" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="22" cy="15" rx="16" ry="3.6" fill="#dca84a" stroke="#1d1916" stroke-width="1.5"/><path d="M13 14c1-6 17-6 18 0z" fill="#dca84a" stroke="#1d1916" stroke-width="1.5"/><rect x="13.5" y="12" width="17" height="2.4" fill="#c83e2b"/></svg>`;

export function createHudOverlay(rootEl, callbacks) {
  const hud = document.createElement('div');
  hud.className = 'wb-hud hidden';

  // 1. Top slim dark espresso header bar
  const topBar = document.createElement('div');
  topBar.className = 'wb-top-bar';

  const brand = document.createElement('div');
  brand.className = 'wb-top-brand';
  brand.textContent = 'WATTLE & BOLT \u00B7 STAGE 1/4 FARMYARD';

  const trackWrap = document.createElement('div');
  trackWrap.className = 'wb-top-track-wrap';

  const trackBar = document.createElement('div');
  trackBar.className = 'wb-track-bar';
  const trackFill = document.createElement('div');
  trackFill.className = 'wb-track-fill';
  const farmerMarker = document.createElement('div');
  farmerMarker.className = 'wb-marker-farmer';
  farmerMarker.textContent = 'F';
  const turkeyMarker = document.createElement('div');
  turkeyMarker.className = 'wb-marker-turkey';
  turkeyMarker.textContent = 'T';
  trackBar.append(trackFill, farmerMarker, turkeyMarker);

  const distText = document.createElement('span');
  distText.className = 'wb-top-dist wb-dist-text';
  distText.textContent = `0m / ${TOTAL_ESCAPE_DISTANCE}m`;
  trackWrap.append(trackBar, distText);

  const topStats = document.createElement('div');
  topStats.className = 'wb-top-stats';

  const livesWrap = document.createElement('span');
  livesWrap.className = 'wb-top-kv';
  livesWrap.innerHTML = '<span>LIVES</span>';
  const heartsSpan = document.createElement('span');
  heartsSpan.className = 'wb-hearts';
  const heartEls = [];
  for (let i = 0; i < MAX_LIVES; i += 1) {
    const h = document.createElement('span');
    h.className = 'wb-heart';
    h.textContent = '\u2665';
    heartEls.push(h);
    heartsSpan.appendChild(h);
  }
  livesWrap.appendChild(heartsSpan);

  const scoreKv = document.createElement('span');
  scoreKv.className = 'wb-top-kv';
  scoreKv.innerHTML = '<span>SCORE</span><b>0</b>';
  const scoreVal = scoreKv.querySelector('b');

  const bestKv = document.createElement('span');
  bestKv.className = 'wb-top-kv';
  bestKv.innerHTML = '<span>BEST</span><b>0</b>';
  const bestVal = bestKv.querySelector('b');

  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.className = 'wb-icon-btn';
  muteBtn.textContent = 'SFX';
  muteBtn.addEventListener('click', () => {
    if (callbacks.onToggleMute) callbacks.onToggleMute();
  });

  const pauseBtn = document.createElement('button');
  pauseBtn.type = 'button';
  pauseBtn.className = 'wb-icon-btn';
  pauseBtn.textContent = 'II';
  pauseBtn.addEventListener('click', () => {
    if (callbacks.onTogglePause) callbacks.onTogglePause();
  });

  topStats.append(livesWrap, scoreKv, bestKv, muteBtn, pauseBtn);
  topBar.append(brand, trackWrap, topStats);

  // 2. Left compact parchment Stage Goals clipboard
  const goalsCard = document.createElement('div');
  goalsCard.className = 'wb-clipboard punched wb-goals-card';
  goalsCard.innerHTML = '<div class="wb-clip" style="width:46px;height:13px;top:-8px;"></div><div class="wb-goals-title">STAGE 1 GOALS</div><div class="wb-goals-list"></div>';
  const goalsTitle = goalsCard.querySelector('.wb-goals-title');
  const goalsList = goalsCard.querySelector('.wb-goals-list');

  // 3. Right compact Kitchen Hazard Alert badge (shown in Stage 4 Kitchen)
  const hazardCard = document.createElement('div');
  hazardCard.className = 'wb-clipboard wb-hazard-alert hidden';
  hazardCard.innerHTML = '<div class="wb-clip" style="width:42px;height:12px;top:-8px;"></div><div class="wb-hazard-hdr">HAZARD ALERT</div><div class="wb-hazard-line">450F OVEN BLAST<br>KNIFE SWEEP ACTIVE</div>';

  // 4. Bottom-left compact portrait dialogue bubble (Barnaby / Farmer Hank)
  const dialogueCard = document.createElement('div');
  dialogueCard.className = 'wb-clipboard wb-dialogue-card';
  const portraitEl = document.createElement('div');
  portraitEl.className = 'wb-portrait';
  portraitEl.innerHTML = PORTRAIT_BARNABY;
  const dlgBody = document.createElement('div');
  dlgBody.className = 'wb-dialogue-body';
  const speakerEl = document.createElement('div');
  speakerEl.className = 'wb-speaker';
  speakerEl.textContent = 'BARNABY';
  const quoteEl = document.createElement('div');
  quoteEl.className = 'wb-quote';
  quoteEl.textContent = 'Stay sharp! Use haystacks to slip past Farmer Hank.';
  dlgBody.append(speakerEl, quoteEl);
  dialogueCard.append(portraitEl, dlgBody);

  // 5. Bottom slim tactile instrument strip
  const bottomBar = document.createElement('div');
  bottomBar.className = 'wb-bottom-bar';

  const gauges = document.createElement('div');
  gauges.className = 'wb-gauge-group';

  const stamGauge = document.createElement('div');
  stamGauge.className = 'wb-gauge';
  stamGauge.innerHTML = '<span>STAMINA</span><div class="wb-meter"><div class="wb-meter-fill"></div></div>';
  const staminaFill = stamGauge.querySelector('.wb-meter-fill');

  const proxGauge = document.createElement('div');
  proxGauge.className = 'wb-gauge';
  proxGauge.innerHTML = '<span>PROXIMITY</span><div class="wb-meter"><div class="wb-meter-fill danger"></div></div>';
  const proxFill = proxGauge.querySelector('.wb-meter-fill');

  const decoyGauge = document.createElement('div');
  decoyGauge.className = 'wb-gauge';
  decoyGauge.innerHTML = '<span>DECOYS</span><b style="color:#ffe294;font-size:15px;">3</b>';
  const decoyVal = decoyGauge.querySelector('b');

  const alertLamp = document.createElement('span');
  alertLamp.className = 'wb-lamp safe';
  alertLamp.textContent = 'CLEAR';

  gauges.append(stamGauge, proxGauge, decoyGauge, alertLamp);

  const keysStrip = document.createElement('div');
  keysStrip.className = 'wb-keys-strip';
  keysStrip.innerHTML =
    '<span class="wb-keycap">WASD</span> Move <span class="wb-keycap">SPACE</span> Jump <span class="wb-keycap">SHIFT</span> Dash <span class="wb-keycap">C</span> Hide <span class="wb-keycap">CLICK</span> Decoy';

  bottomBar.append(gauges, keysStrip);
  hud.append(topBar, goalsCard, hazardCard, dialogueCard, bottomBar);
  rootEl.appendChild(hud);

  let customDialogueOverride = null;
  let customGoalsOverride = null;
  let forceHideDialogue = false;
  let bestScoreCached = 0;

  function setVisible(visible) {
    hud.classList.toggle('hidden', !visible);
  }

  function setBestScore(best) {
    bestScoreCached = Math.max(0, Math.floor(best || 0));
    bestVal.textContent = String(bestScoreCached);
  }

  function updateMuteLabel(muted) {
    muteBtn.textContent = muted ? 'MUTE' : 'SFX';
  }

  function setShowcaseOverrides(opts = null) {
    if (!opts) {
      customDialogueOverride = null;
      customGoalsOverride = null;
      forceHideDialogue = false;
      return;
    }
    customDialogueOverride = opts.dialogue || null;
    customGoalsOverride = opts.goals || null;
    forceHideDialogue = Boolean(opts.hideDialogue);
  }

  function buildStageGoals(stageConfig, playerState) {
    if (customGoalsOverride) return customGoalsOverride;
    const cornCount = Math.min(6, playerState.pickupsCollected);
    if (stageConfig.id === 0) {
      return [
        { text: 'Clear Fence Hurdles', done: playerState.distance >= 80 },
        { text: `Collect Corn (${cornCount}/6)`, done: cornCount >= 6 },
        { text: 'Hide in a Haystack', done: playerState.stealthEvades > 0 || playerState.hidden },
        { text: 'Reach Cornfield (300m)', done: playerState.distance >= 300 },
      ];
    }
    if (stageConfig.id === 1) {
      return [
        { text: 'Dodge Farmer Patrol', done: true },
        { text: `Golden Corn (${cornCount}/6)`, done: cornCount >= 4 },
        { text: 'Hide in Haystack', done: playerState.stealthEvades > 0 || playerState.hidden },
        { text: 'Reach Barn Gate (600m)', done: playerState.distance >= 600 },
      ];
    }
    if (stageConfig.id === 2) {
      return [
        { text: 'Clear Twilight Cornfield', done: true },
        { text: 'Vault Rolling Barrels', done: playerState.barrelVaults > 0 },
        { text: 'Toss Corn Decoy', done: playerState.decoysUsed > 0 },
        { text: 'Enter Kitchen (900m)', done: playerState.distance >= 900 },
      ];
    }
    return [
      { text: 'Clear Lantern Barn', done: true },
      { text: 'Leap 450F Ovens', done: playerState.ovenCloseCalls > 0 },
      { text: 'Evade Carving Knife', done: playerState.knifeCloseCalls > 0 },
      { text: 'Break Out Window (1200m)', done: playerState.distance >= 1200 },
    ];
  }

  function renderGoals(stageConfig, playerState) {
    goalsTitle.textContent = `STAGE ${stageConfig.number} GOALS`;
    const list = buildStageGoals(stageConfig, playerState);
    goalsList.innerHTML = list
      .map(
        (g) =>
          `<div class="wb-goal-item${g.done ? ' done' : ''}"><span class="wb-goal-box">${g.done ? '\u2713' : ''}</span><span>${g.text}</span></div>`,
      )
      .join('');
  }

  function renderDialogue(stageConfig, playerState, farmerState) {
    if (forceHideDialogue) {
      dialogueCard.classList.add('hidden');
      return;
    }
    dialogueCard.classList.remove('hidden');
    if (customDialogueOverride) {
      const isFarmer = customDialogueOverride.speaker === 'FARMER HANK';
      portraitEl.innerHTML = isFarmer ? PORTRAIT_FARMER : PORTRAIT_BARNABY;
      speakerEl.textContent = customDialogueOverride.speaker;
      quoteEl.textContent = customDialogueOverride.quote;
      return;
    }
    if (playerState.hidden) {
      portraitEl.innerHTML = PORTRAIT_BARNABY;
      speakerEl.textContent = 'BARNABY';
      quoteEl.textContent = 'Hold still in the straw. He cannot spot us here!';
    } else if (farmerState.aiState !== FARMER_AI_STATE.PATROL_SEARCH) {
      portraitEl.innerHTML = PORTRAIT_FARMER;
      speakerEl.textContent = 'FARMER HANK';
      quoteEl.textContent = 'There you are, gobbler! Get back in that roasting pan!';
    } else if (stageConfig.id === 3) {
      portraitEl.innerHTML = PORTRAIT_BARNABY;
      speakerEl.textContent = 'BARNABY';
      quoteEl.textContent = 'Watch the 450F oven glow and leap past the knife!';
    } else {
      portraitEl.innerHTML = PORTRAIT_BARNABY;
      speakerEl.textContent = 'BARNABY';
      quoteEl.textContent = 'Toss a golden corn decoy or dash toward haystack cover!';
    }
  }

  function update(playerState, farmerState, stageConfig, isEndless) {
    brand.textContent = `WATTLE & BOLT \u00B7 STAGE ${stageConfig.number}/4 ${stageConfig.shortName.toUpperCase()}`;

    const curScore = Math.floor(playerState.score);
    scoreVal.textContent = String(curScore);
    bestVal.textContent = String(Math.max(bestScoreCached, curScore));

    for (let i = 0; i < MAX_LIVES; i += 1) {
      heartEls[i].classList.toggle('lost', i >= playerState.lives);
    }

    const distRounded = Math.floor(playerState.distance);
    distText.textContent = isEndless
      ? `${distRounded}m (ENDLESS)`
      : `${Math.min(TOTAL_ESCAPE_DISTANCE, distRounded)}m / ${TOTAL_ESCAPE_DISTANCE}m`;

    const pct = isEndless
      ? ((playerState.distance % TOTAL_ESCAPE_DISTANCE) / TOTAL_ESCAPE_DISTANCE) * 100
      : Math.min(100, (playerState.distance / TOTAL_ESCAPE_DISTANCE) * 100);
    trackFill.style.width = `${pct.toFixed(1)}%`;
    turkeyMarker.style.left = `${Math.max(4, Math.min(97, pct)).toFixed(1)}%`;

    const farmerDistMeters = Math.max(0, -farmerState.z);
    const farmerPct = Math.max(2, Math.min(pct - 3, (farmerDistMeters / TOTAL_ESCAPE_DISTANCE) * 100));
    farmerMarker.style.left = `${Math.max(2, Math.min(94, farmerPct)).toFixed(1)}%`;

    staminaFill.style.width = `${Math.max(0, Math.min(100, playerState.stamina)).toFixed(0)}%`;
    const gap = Math.hypot(playerState.x - farmerState.x, playerState.z - farmerState.z);
    const dangerPct = Math.max(8, Math.min(100, (1 - (gap - 2) / 22) * 100));
    proxFill.style.width = `${dangerPct.toFixed(0)}%`;
    decoyVal.textContent = String(playerState.decoys);

    if (playerState.hidden) {
      alertLamp.className = 'wb-lamp hidden-state';
      alertLamp.textContent = 'HIDDEN';
    } else if (farmerState.aiState !== FARMER_AI_STATE.PATROL_SEARCH) {
      alertLamp.className = 'wb-lamp spotted';
      alertLamp.textContent = 'SPOTTED';
    } else {
      alertLamp.className = 'wb-lamp safe';
      alertLamp.textContent = 'CLEAR';
    }

    hazardCard.classList.toggle('hidden', stageConfig.id !== 3);
    renderGoals(stageConfig, playerState);
    renderDialogue(stageConfig, playerState, farmerState);
  }

  return {
    setVisible,
    setBestScore,
    setShowcaseOverrides,
    update,
    updateMuteLabel,
  };
}

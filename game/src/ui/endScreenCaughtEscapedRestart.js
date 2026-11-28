// Two-Clipboard Editorial End Screen: Escape Recorder SVG chart + Scorecard/Grade Stamp/Medals + Bottom Action Bar.

import { FEAT_CATALOG, TOTAL_ESCAPE_DISTANCE } from '../core/gameConstants.js';
import { computeRunGrade, renderFeatMedalSvg } from './featsReplaySummary.js';

function formatRunTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function buildTimelineSvg(samples, milestones) {
  const W = 420;
  const H = 212;
  const padL = 30;
  const padR = 14;
  const padT = 38;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (dist) => padL + (Math.max(0, Math.min(TOTAL_ESCAPE_DISTANCE, dist)) / TOTAL_ESCAPE_DISTANCE) * plotW;
  const toY = (val) => padT + (1 - Math.max(0, Math.min(1, val))) * plotH;

  const pts = samples && samples.length >= 2
    ? samples
    : [
        { dist: 0, speed: 0.45, danger: 0.30 },
        { dist: 300, speed: 0.68, danger: 0.48 },
        { dist: 600, speed: 0.72, danger: 0.62 },
        { dist: 900, speed: 0.85, danger: 0.82 },
        { dist: 1200, speed: 0.96, danger: 0.40 },
      ];

  const speedPoints = pts.map((p) => `${toX(p.dist).toFixed(1)},${toY(p.speed).toFixed(1)}`).join(' ');
  const dangerPoints = pts.map((p) => `${toX(p.dist).toFixed(1)},${toY(p.danger).toFixed(1)}`).join(' ');
  const dangerArea = `${toX(pts[0].dist).toFixed(1)},${(padT + plotH).toFixed(1)} ${dangerPoints} ${toX(pts[pts.length - 1].dist).toFixed(1)},${(padT + plotH).toFixed(1)}`;

  const stageLines = [0, 300, 600, 900, 1200]
    .map((m) => {
      const x = toX(m).toFixed(1);
      return `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + plotH}" stroke="#c9b693" stroke-dasharray="3 3" stroke-width="1"/>` +
        `<text x="${x}" y="${H - 8}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#5c4b39">${m}m</text>`;
    })
    .join('');

  const rowYs = [10, 21, 32];
  const rowRight = [-999, -999, -999];
  const sortedMilestones = (milestones || []).slice(0, 5).sort((a, b) => a.dist - b.dist);
  const pins = sortedMilestones
    .map((ms, idx) => {
      const x = toX(ms.dist);
      const anchor = ms.dist > 980 ? 'end' : ms.dist < 150 ? 'start' : 'middle';
      const labelX = ms.dist > 980 ? Math.min(W - 4, x + 2) : ms.dist < 150 ? Math.max(padL, x - 2) : x;
      const estW = ms.label.length * 4.9 + 8;
      const left = anchor === 'start' ? labelX : anchor === 'end' ? labelX - estW : labelX - estW / 2;
      const right = left + estW;
      const order = [idx % 2, (idx + 1) % 2, 2];
      let chosen = order.find((r) => left > rowRight[r] + 6);
      if (chosen === undefined) {
        chosen = rowRight.indexOf(Math.min(...rowRight));
      }
      rowRight[chosen] = right;
      const yTop = rowYs[chosen];
      const color = ms.kind === 'danger' ? '#c83e2b' : ms.kind === 'stealth' ? '#2a6b5c' : '#b86814';
      return `<line x1="${x.toFixed(1)}" y1="${yTop + 3}" x2="${x.toFixed(1)}" y2="${padT + plotH}" stroke="${color}" stroke-width="1.2" opacity="0.65"/>` +
        `<circle cx="${x.toFixed(1)}" cy="${padT + 4}" r="3.2" fill="${color}" stroke="#1d1916" stroke-width="1"/>` +
        `<text x="${labelX.toFixed(1)}" y="${yTop}" text-anchor="${anchor}" font-size="7.5" font-weight="900" fill="${color}">${ms.label}</text>`;
    })
    .join('');

  return `<svg class="wb-chart-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="#fffaf0" stroke="#1d1916" stroke-width="1.2"/>
    ${stageLines}
    <polygon points="${dangerArea}" fill="rgba(200, 62, 43, 0.14)"/>
    <polyline points="${dangerPoints}" fill="none" stroke="#c83e2b" stroke-width="2.4" stroke-linejoin="round"/>
    <polyline points="${speedPoints}" fill="none" stroke="#2a6b5c" stroke-width="2.6" stroke-linejoin="round"/>
    ${pins}
    <text x="8" y="${padT + 10}" font-size="8.5" font-weight="800" fill="#5c4b39">HI</text>
    <text x="6" y="${padT + plotH}" font-size="8.5" font-weight="800" fill="#5c4b39">LO</text>
  </svg>`;
}

export function createEndScreenOverlay(rootEl, callbacks) {
  const container = document.createElement('div');
  container.className = 'wb-end-screen hidden';

  // Top Full Celebratory Banner
  const banner = document.createElement('div');
  banner.className = 'wb-end-banner';
  const heading = document.createElement('h2');
  heading.className = 'wb-end-title wb-slab-outline';
  heading.textContent = 'ESCAPED!';
  const ribbon = document.createElement('div');
  ribbon.className = 'wb-end-ribbon';
  ribbon.textContent = 'THANKSGIVING TABLE AVOIDED \u00B7 1200m CLEARED \u00B7 4/4 STAGES';
  banner.append(heading, ribbon);

  // Center Two Parchment Clipboards
  const row = document.createElement('div');
  row.className = 'wb-clipboards-row';

  // LEFT CLIPBOARD: ESCAPE RECORDER
  const leftCard = document.createElement('div');
  leftCard.className = 'wb-clipboard punched wb-debrief-left';
  leftCard.innerHTML = `
    <div class="wb-clip"></div>
    <div class="wb-sec-hdr">
      <span>ESCAPE RECORDER \u00B7 WHAT HAPPENED</span>
      <span class="wb-legend">
        <span style="color:#2a6b5c;">\u25CF SPEED</span>
        <span style="color:#c83e2b;">\u25CF DANGER</span>
      </span>
    </div>
    <div class="wb-chart-box"></div>
    <div class="wb-breakout-box">
      <div style="font-size:10px;font-weight:900;letter-spacing:0.09em;color:#4f3f2f;">BREAKOUT TRACK</div>
      <div class="wb-breakout-steps"></div>
      <span class="wb-stamp wb-pardon-stamp">PARDONED</span>
    </div>
  `;
  const chartBox = leftCard.querySelector('.wb-chart-box');
  const breakoutSteps = leftCard.querySelector('.wb-breakout-steps');
  const pardonStamp = leftCard.querySelector('.wb-pardon-stamp');

  // RIGHT CLIPBOARD: SCORECARD & FEATS
  const rightCard = document.createElement('div');
  rightCard.className = 'wb-clipboard punched wb-debrief-right';
  rightCard.innerHTML = `
    <div class="wb-clip"></div>
    <div class="wb-score-top">
      <div class="wb-grade-box"><span class="wb-grade-letter">S</span><span class="wb-grade-lbl">GRADE</span></div>
      <div class="wb-final-score-wrap"><span class="wb-final-lbl">FINAL SCORE</span><span class="wb-final-num">0</span></div>
      <span class="wb-stamp wb-newbest-stamp">NEW BEST!</span>
    </div>
    <div class="wb-grid-2x4"></div>
    <div>
      <div class="wb-sec-hdr" style="font-size:11px;margin-bottom:4px;"><span>SCORE BY STAGE</span><span>S1 - S4</span></div>
      <div class="wb-bars-wrap"></div>
    </div>
    <div>
      <div class="wb-sec-hdr" style="font-size:11px;margin-bottom:5px;"><span>FEATS</span><span class="wb-feats-count">0/12</span></div>
      <div class="wb-medals-grid"></div>
    </div>
    <div class="wb-highlight-log">Run log ready.</div>
  `;
  const gradeLetter = rightCard.querySelector('.wb-grade-letter');
  const finalScoreNum = rightCard.querySelector('.wb-final-num');
  const newBestStamp = rightCard.querySelector('.wb-newbest-stamp');
  const grid2x4 = rightCard.querySelector('.wb-grid-2x4');
  const barsWrap = rightCard.querySelector('.wb-bars-wrap');
  const featsCountEl = rightCard.querySelector('.wb-feats-count');
  const medalsGrid = rightCard.querySelector('.wb-medals-grid');
  const highlightLog = rightCard.querySelector('.wb-highlight-log');

  row.append(leftCard, rightCard);

  // Bottom Crisp Action Bar: RESTART RUN [R], SAME SEED [S], TITLE [ESC]
  const actionBar = document.createElement('div');
  actionBar.className = 'wb-end-action-bar';

  const restartBtn = document.createElement('button');
  restartBtn.type = 'button';
  restartBtn.className = 'wb-action-btn primary wb-btn-primary';
  restartBtn.innerHTML = '<span>RESTART RUN</span><span class="wb-keycap">R</span>';
  restartBtn.addEventListener('click', () => {
    if (callbacks.onRestart) callbacks.onRestart();
  });

  const sameSeedBtn = document.createElement('button');
  sameSeedBtn.type = 'button';
  sameSeedBtn.className = 'wb-action-btn secondary wb-btn-same-seed';
  sameSeedBtn.innerHTML = '<span>SAME SEED</span><span class="wb-keycap">S</span>';
  sameSeedBtn.addEventListener('click', () => {
    if (callbacks.onSameSeed) callbacks.onSameSeed();
  });

  const titleBtn = document.createElement('button');
  titleBtn.type = 'button';
  titleBtn.className = 'wb-action-btn secondary wb-btn-title';
  titleBtn.innerHTML = '<span>TITLE</span><span class="wb-keycap">ESC</span>';
  titleBtn.addEventListener('click', () => {
    if (callbacks.onTitle) callbacks.onTitle();
  });

  actionBar.append(restartBtn, sameSeedBtn, titleBtn);
  container.append(banner, row, actionBar);
  rootEl.appendChild(container);

  function show(summary) {
    const escaped = Boolean(summary.escaped);
    const dist = Math.floor(summary.distance || 0);
    const stagesCleared = escaped ? 4 : Math.max(1, Math.min(4, Math.floor(dist / 300) + 1));

    heading.textContent = escaped ? 'ESCAPED!' : 'CAUGHT!';
    heading.classList.toggle('caught', !escaped);
    ribbon.textContent = escaped
      ? `THANKSGIVING TABLE AVOIDED \u00B7 ${dist}m CLEARED \u00B7 4/4 STAGES`
      : `DINNER BELL RANG \u00B7 ${dist}m REACHED \u00B7 STAGE ${stagesCleared}/4`;

    chartBox.innerHTML = buildTimelineSvg(summary.timelineSamples, summary.milestones);

    const stageLabels = ['Farmyard', 'Cornfield', 'Barn', 'Kitchen', escaped ? 'FREEDOM' : 'ROASTER'];
    breakoutSteps.innerHTML = stageLabels
      .map((lbl, idx) => {
        const cls = idx === 4 ? (escaped ? 'goal' : 'failed') : idx < stagesCleared ? '' : 'failed';
        return `<span class="wb-bstep ${cls}">${lbl}</span>${idx < 4 ? '<span>\u2192</span>' : ''}`;
      })
      .join('');

    pardonStamp.textContent = escaped ? 'PARDONED' : 'CAUGHT';
    pardonStamp.classList.toggle('caught', !escaped);

    gradeLetter.textContent = summary.grade || computeRunGrade(summary);
    finalScoreNum.textContent = String(Math.floor(summary.score || 0));
    newBestStamp.classList.toggle('hidden', !summary.isNewBest);

    const cells = [
      ['STAGES', `${escaped ? 4 : stagesCleared}/4`],
      ['DISTANCE', `${dist}m`],
      ['CLOSE CALLS', String(summary.closeCalls || 0)],
      ['BEST STREAK', `x${summary.bestStreak || 1}`],
      ['OVENS LEAPT', String(summary.ovensLeapt || 0)],
      ['KNIVES DODGED', String(summary.knivesDodged || 0)],
      ['DECOYS USED', String(summary.decoysUsed || 0)],
      ['TIME', formatRunTime(summary.elapsedSec)],
    ];
    grid2x4.innerHTML = cells.map(([k, v]) => `<div class="wb-cell"><span>${k}</span><b>${v}</b></div>`).join('');

    const sScores = summary.stageScores || [1200, 1550, 1820, 2270];
    const maxStageScore = Math.max(400, ...sScores);
    const barLabels = ['S1 Farm', 'S2 Corn', 'S3 Barn', 'S4 Kitchen'];
    barsWrap.innerHTML = sScores
      .map((val, idx) => {
        const hPct = Math.max(14, Math.round((val / maxStageScore) * 100));
        return `<div class="wb-bar-col"><div class="wb-bar-fill" style="height:${hPct}%;"></div><span class="wb-bar-lbl">${barLabels[idx]}</span></div>`;
      })
      .join('');

    const unlockedSet = new Set(summary.unlockedFeatIds || []);
    featsCountEl.textContent = `${unlockedSet.size}/${FEAT_CATALOG.length}`;
    medalsGrid.innerHTML = FEAT_CATALOG.map((f) => {
      const ok = unlockedSet.has(f.id);
      return `<div class="wb-medal${ok ? '' : ' locked'}" title="${f.name}: ${f.desc}">${renderFeatMedalSvg(f.id, ok)}<span>${f.short}</span></div>`;
    }).join('');

    highlightLog.textContent =
      summary.highlightText ||
      (escaped
        ? `Highlight: Leapt ${summary.ovensLeapt || 0} ovens, dodged ${summary.knivesDodged || 0} knives, and broke free into snow!`
        : `Highlight: Reached ${dist}m with ${summary.closeCalls || 0} close calls before Farmer Hank closed in.`);

    container.classList.remove('hidden');
  }

  function hide() {
    container.classList.add('hidden');
  }

  return { show, hide };
}

// 4-stage progression manager across 1200m plus Stage Select and Endless Mastery mode.

import { SCORE_VALUES, STAGES, TOTAL_ESCAPE_DISTANCE } from './gameConstants.js';

export function getStageForDistance(distanceMeters) {
  const clamped = Math.max(0, distanceMeters % TOTAL_ESCAPE_DISTANCE);
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (clamped >= STAGES[i].startDist) {
      return STAGES[i];
    }
  }
  return STAGES[0];
}

export function createStageProgressionManager() {
  let selectedStartStage = 0;
  let endlessMode = false;
  let currentStageIndex = 0;
  let highestStageReached = 0;
  let loopsCompleted = 0;
  let escapedWindow = false;

  function configureRun(stageIndex = 0, isEndless = false) {
    selectedStartStage = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
    endlessMode = Boolean(isEndless);
    currentStageIndex = selectedStartStage;
    highestStageReached = selectedStartStage;
    loopsCompleted = 0;
    escapedWindow = false;
  }

  function getStartDistance() {
    return STAGES[selectedStartStage].startDist;
  }

  function getCurrentStage() {
    return STAGES[currentStageIndex];
  }

  function updateDistance(distanceMeters) {
    const events = {
      stageChanged: false,
      newStage: null,
      stageBonus: 0,
      escaped: false,
      loopedEndless: false,
    };

    if (!endlessMode && distanceMeters >= TOTAL_ESCAPE_DISTANCE) {
      if (!escapedWindow) {
        escapedWindow = true;
        events.escaped = true;
      }
      return events;
    }

    if (endlessMode) {
      const nextLoop = Math.floor(distanceMeters / TOTAL_ESCAPE_DISTANCE);
      if (nextLoop > loopsCompleted) {
        loopsCompleted = nextLoop;
        events.loopedEndless = true;
        events.stageBonus += SCORE_VALUES.stageClear * 2;
      }
    }

    const stage = getStageForDistance(distanceMeters);
    if (stage.id !== currentStageIndex) {
      currentStageIndex = stage.id;
      events.stageChanged = true;
      events.newStage = stage;
      if (stage.id > highestStageReached) {
        highestStageReached = stage.id;
        events.stageBonus += SCORE_VALUES.stageClear;
      }
    }

    return events;
  }

  return {
    configureRun,
    getStartDistance,
    getCurrentStage,
    updateDistance,
    getSelectedStartStage: () => selectedStartStage,
    isEndlessMode: () => endlessMode,
    getLoopsCompleted: () => loopsCompleted,
  };
}

// Fixed-timestep simulation engine with comic hit-stop, slow-motion dip, and screen transitions.

import { FIXED_TIME_STEP, SCREEN_STATE } from './gameConstants.js';

export function createGameLoopEngine(callbacks) {
  let screen = SCREEN_STATE.TITLE;
  let running = false;
  let rafId = 0;
  let lastFrameMs = 0;
  let accumulator = 0;
  let elapsedSim = 0;
  let hitStopTimer = 0;
  let slowMoTimer = 0;
  let slowMoScale = 1;

  function triggerHitStop(freezeSec = 0.045, slowSec = 0.22, timeScale = 0.58) {
    hitStopTimer = Math.max(hitStopTimer, freezeSec);
    slowMoTimer = Math.max(slowMoTimer, slowSec);
    slowMoScale = Math.min(slowMoScale, timeScale);
  }

  function setScreen(nextScreen) {
    if (screen === nextScreen) return;
    screen = nextScreen;
    accumulator = 0;
    if (callbacks.onScreenChange) {
      callbacks.onScreenChange(screen);
    }
  }

  function getScreen() {
    return screen;
  }

  function getSimTime() {
    return elapsedSim;
  }

  function resetClock() {
    accumulator = 0;
    elapsedSim = 0;
    hitStopTimer = 0;
    slowMoTimer = 0;
    slowMoScale = 1;
  }

  function tickFrame(nowMs) {
    if (!running) return;
    rafId = window.requestAnimationFrame(tickFrame);

    if (lastFrameMs === 0) lastFrameMs = nowMs;
    const rawDt = Math.min((nowMs - lastFrameMs) / 1000, 0.1);
    lastFrameMs = nowMs;

    if (callbacks.onFrameStart) {
      callbacks.onFrameStart(rawDt, screen);
    }

    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - rawDt);
      if (callbacks.onRender) {
        callbacks.onRender(rawDt, screen);
      }
      return;
    }

    let timeScale = 1;
    if (slowMoTimer > 0) {
      slowMoTimer = Math.max(0, slowMoTimer - rawDt);
      timeScale = slowMoScale;
      if (slowMoTimer <= 0) slowMoScale = 1;
    }

    if (screen === SCREEN_STATE.PLAYING || screen === SCREEN_STATE.TITLE) {
      accumulator += rawDt * timeScale;
      let subSteps = 0;
      while (accumulator >= FIXED_TIME_STEP && subSteps < 6) {
        elapsedSim += FIXED_TIME_STEP;
        if (callbacks.onStep) {
          callbacks.onStep(FIXED_TIME_STEP, elapsedSim, screen);
        }
        accumulator -= FIXED_TIME_STEP;
        subSteps += 1;
      }
    } else {
      accumulator = 0;
      if (callbacks.onIdleRenderStep) {
        callbacks.onIdleRenderStep(rawDt, screen);
      }
    }

    if (callbacks.onRender) {
      callbacks.onRender(rawDt, screen);
    }
  }

  function start() {
    if (running) return;
    running = true;
    lastFrameMs = 0;
    rafId = window.requestAnimationFrame(tickFrame);
  }

  function stop() {
    running = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  return {
    start,
    stop,
    setScreen,
    getScreen,
    getSimTime,
    resetClock,
    triggerHitStop,
  };
}

// Keyboard and Mouse input controller with jump buffering, decoy aim raycast, and gesture unlock.

export function createKeyboardMouseInput(canvas, onUserGesture) {
  const held = new Set();
  const queued = {
    jumpPressTime: -99,
    throwDecoy: false,
    pauseToggle: false,
    restart: false,
    sameSeed: false,
    backToTitle: false,
    muteToggle: false,
    confirm: false,
  };

  const pointer = {
    ndcX: 0,
    ndcY: -0.15,
    clientX: 0,
    clientY: 0,
    insideCanvas: false,
    aimWorldX: 0,
    aimWorldZ: 0,
  };

  let simClock = 0;

  function notifyGesture() {
    if (typeof onUserGesture === 'function') {
      onUserGesture();
    }
  }

  function isGameKey(code) {
    return (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ShiftLeft' ||
      code === 'ShiftRight' ||
      code === 'KeyC' ||
      code === 'ControlLeft' ||
      code === 'ControlRight' ||
      code === 'KeyE'
    );
  }

  function onKeyDown(event) {
    notifyGesture();
    const code = event.code;
    if (isGameKey(code)) {
      event.preventDefault();
    }
    const wasHeld = held.has(code);
    held.add(code);

    if (!wasHeld) {
      if (code === 'Space') {
        queued.jumpPressTime = simClock;
        queued.confirm = true;
      } else if (code === 'Enter') {
        queued.confirm = true;
      } else if (code === 'KeyE') {
        queued.throwDecoy = true;
      } else if (code === 'KeyP') {
        queued.pauseToggle = true;
      } else if (code === 'Escape') {
        queued.pauseToggle = true;
        queued.backToTitle = true;
      } else if (code === 'KeyR') {
        queued.restart = true;
      } else if (code === 'KeyS') {
        queued.sameSeed = true;
      } else if (code === 'KeyM') {
        queued.muteToggle = true;
      }
    }
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onBlur() {
    held.clear();
  }

  function updatePointerCoords(event) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.clientX = event.clientX;
    pointer.clientY = event.clientY;
    pointer.ndcX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.ndcY = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    pointer.insideCanvas = true;
  }

  function onMouseMove(event) {
    updatePointerCoords(event);
  }

  function onMouseDown(event) {
    notifyGesture();
    if (event.target !== canvas) return;
    updatePointerCoords(event);
    if (event.button === 0) {
      queued.throwDecoy = true;
    }
  }

  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  window.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  function setClock(nowSec) {
    simClock = nowSec;
  }

  function getMoveAxes() {
    let x = 0;
    let forward = 0;
    if (held.has('KeyA') || held.has('ArrowLeft')) x -= 1;
    if (held.has('KeyD') || held.has('ArrowRight')) x += 1;
    if (held.has('KeyW') || held.has('ArrowUp')) forward += 1;
    if (held.has('KeyS') || held.has('ArrowDown')) forward -= 1;
    return { x, forward };
  }

  function isSprintHeld() {
    return held.has('ShiftLeft') || held.has('ShiftRight');
  }

  function isCrouchHeld() {
    return held.has('KeyC') || held.has('ControlLeft') || held.has('ControlRight');
  }

  function hasBufferedJump(bufferWindow) {
    return simClock - queued.jumpPressTime <= bufferWindow;
  }

  function consumeBufferedJump() {
    queued.jumpPressTime = -99;
  }

  function consumeActions() {
    const out = {
      throwDecoy: queued.throwDecoy,
      pauseToggle: queued.pauseToggle,
      restart: queued.restart,
      sameSeed: queued.sameSeed,
      backToTitle: queued.backToTitle,
      muteToggle: queued.muteToggle,
      confirm: queued.confirm,
    };
    queued.throwDecoy = false;
    queued.pauseToggle = false;
    queued.restart = false;
    queued.sameSeed = false;
    queued.backToTitle = false;
    queued.muteToggle = false;
    queued.confirm = false;
    return out;
  }

  function clearAll() {
    held.clear();
    queued.jumpPressTime = -99;
    consumeActions();
  }

  return {
    pointer,
    setClock,
    getMoveAxes,
    isSprintHeld,
    isCrouchHeld,
    hasBufferedJump,
    consumeBufferedJump,
    consumeActions,
    clearAll,
  };
}

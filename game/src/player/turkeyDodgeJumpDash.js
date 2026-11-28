// Responsive turkey jump with coyote time, jump buffering, double-flap lift, and stamina sprint.

import { PLAYER_TUNING } from '../core/gameConstants.js';

export function updateTurkeyJumpAndDash(dt, state, input, moveAxes) {
  let jumped = false;
  let doubleFlap = false;
  let startedSprint = false;

  const crouchHeld = input.isCrouchHeld();
  state.crouching = crouchHeld && state.grounded;

  const moving = Math.abs(moveAxes.x) > 0.05 || Math.abs(moveAxes.forward) > 0.05;
  const wantsSprint = input.isSprintHeld() && moving && !state.crouching;

  if (wantsSprint && state.stamina > (state.sprinting ? 1 : 12)) {
    if (!state.sprinting) startedSprint = true;
    state.sprinting = true;
    state.stamina = Math.max(0, state.stamina - PLAYER_TUNING.sprintDrainRate * dt);
    if (state.stamina <= 0.5) {
      state.sprinting = false;
    }
  } else {
    state.sprinting = false;
    const regen = PLAYER_TUNING.staminaRegenRate + (state.crouching ? PLAYER_TUNING.crouchRegenBonus : 0);
    state.stamina = Math.min(PLAYER_TUNING.maxStamina, state.stamina + regen * dt);
  }

  if (input.hasBufferedJump(PLAYER_TUNING.jumpBufferTime)) {
    if (state.grounded || state.coyoteTimer > 0) {
      state.vy = PLAYER_TUNING.jumpVelocity;
      state.grounded = false;
      state.coyoteTimer = 0;
      state.crouching = false;
      state.squashY = 1.32;
      state.squashXZ = 0.80;
      state.flapImpulse = 1.0;
      input.consumeBufferedJump();
      jumped = true;
    } else if (state.airFlapsRemaining > 0) {
      state.vy = Math.max(state.vy * 0.25, 0) + PLAYER_TUNING.doubleFlapVelocity;
      state.airFlapsRemaining -= 1;
      state.squashY = 1.24;
      state.squashXZ = 0.84;
      state.flapImpulse = 1.2;
      input.consumeBufferedJump();
      jumped = true;
      doubleFlap = true;
    }
  }

  return { jumped, doubleFlap, startedSprint };
}

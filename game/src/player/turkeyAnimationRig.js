// Procedural kinematics for the Turkey: squash-stretch jump, wing flaps, wattle bob, and crouch tuck.

export function updateTurkeyAnimationRig(rig, state, simTime) {
  const speed = Math.hypot(state.vx, state.vz);
  const runNorm = Math.min(1, speed / 12);

  rig.root.position.set(state.x, state.y, state.z);
  rig.root.rotation.y = state.facingYaw;

  // Squash and stretch plus crouch tuck
  const crouchScaleY = state.crouching ? 0.66 : 1.0;
  const crouchScaleXZ = state.crouching ? 1.18 : 1.0;
  rig.bodyPivot.scale.set(
    state.squashXZ * crouchScaleXZ,
    state.squashY * crouchScaleY,
    state.squashXZ * crouchScaleXZ,
  );

  // Body bob and sprint lean
  const bob = state.grounded ? Math.abs(Math.sin(state.stepPhase)) * 0.09 * runNorm : 0;
  const crouchOffset = state.crouching ? -0.22 : 0;
  rig.bodyPivot.position.y = 0.62 + bob + crouchOffset;
  rig.bodyPivot.rotation.x = state.sprinting ? -0.22 : state.grounded ? -0.08 * runNorm : Math.max(-0.35, Math.min(0.32, state.vy * 0.025));
  rig.bodyPivot.rotation.z = Math.max(-0.26, Math.min(0.26, -state.vx * 0.024));

  // Frantic leg cycling
  if (state.grounded) {
    const stride = Math.sin(state.stepPhase) * 0.78 * runNorm;
    rig.leftLeg.rotation.x = stride;
    rig.rightLeg.rotation.x = -stride;
  } else {
    rig.leftLeg.rotation.x = -0.55 + Math.sin(simTime * 18) * 0.16;
    rig.rightLeg.rotation.x = -0.35 - Math.sin(simTime * 18) * 0.16;
  }

  // Expressive wing flapping
  const airborneFlap = !state.grounded
    ? Math.sin(simTime * 28) * 0.85 + 0.55
    : state.sprinting
      ? Math.sin(simTime * 22) * 0.36 + 0.25
      : Math.sin(state.stepPhase * 2) * 0.10 * runNorm;
  const flapAngle = airborneFlap + state.flapImpulse * 0.65;
  rig.leftWing.rotation.z = flapAngle;
  rig.rightWing.rotation.z = -flapAngle;

  // Proudly fanning tail feathers with slight wag
  rig.tailFanGroup.rotation.x = state.crouching ? -0.78 : -0.32 - runNorm * 0.12;
  rig.tailFanGroup.rotation.y = Math.sin(state.stepPhase) * 0.11 * runNorm;
  const fanSpread = state.sprinting || !state.grounded ? 1.12 : state.crouching ? 0.78 : 1.0;
  rig.tailFanGroup.scale.set(fanSpread, fanSpread, 1);

  // Neck head-bob and swinging scarlet wattle
  rig.neckGroup.rotation.x = Math.sin(state.stepPhase * 2) * 0.10 * runNorm + (state.crouching ? 0.28 : 0);
  rig.wattleGroup.rotation.z = Math.sin(simTime * 14 + state.stepPhase) * (0.14 + 0.24 * runNorm);
  rig.wattleGroup.rotation.x = Math.cos(simTime * 11) * 0.12 + (state.sprinting ? 0.30 : 0);

  // Hit invulnerability blink feedback
  if (state.invulnTimer > 0) {
    const blinkOn = Math.floor(state.invulnTimer * 18) % 2 === 0;
    rig.root.visible = blinkOn || state.hitFlashTimer > 0.16;
  } else {
    rig.root.visible = true;
  }
}

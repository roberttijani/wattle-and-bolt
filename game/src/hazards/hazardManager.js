// Unified hazard manager coordinating Stage 3 barrels and Stage 4 ovens, knives, and pans.

import { createHazardTelegraphSystem } from './hazardTelegraphSystem.js';
import { createOvenHeatBlastHazard } from './ovenHeatBlastHazard.js';
import { createCarvingKnifeSweepHazard } from './carvingKnifeSweepHazard.js';
import { createRollingBarrelHazard } from './rollingBarrelHazard.js';
import { createRoastingPanTrapHazard } from './roastingPanTrapHazard.js';

export function createHazardManager(scene) {
  const telegraphSystem = createHazardTelegraphSystem();
  const ovens = [];
  const knives = [];
  const barrels = [];
  const roastingPans = [];

  function clear() {
    for (const o of ovens) {
      scene.remove(o.group);
      scene.remove(o.telegraph);
    }
    for (const k of knives) {
      scene.remove(k.pivotGroup);
      scene.remove(k.telegraph);
    }
    for (const b of barrels) {
      scene.remove(b.group);
      scene.remove(b.telegraph);
    }
    for (const p of roastingPans) {
      scene.remove(p.group);
    }
    ovens.length = 0;
    knives.length = 0;
    barrels.length = 0;
    roastingPans.length = 0;
  }

  function populateCourseHazards(rng) {
    clear();

    // Stage 3 Lantern Barn (600m to 900m): Rolling Oak Barrels + early Barn Carving Pendulum
    for (let dist = 626; dist <= 874; dist += 36) {
      const laneX = rng.pick([-4.8, -1.6, 1.6, 4.8]);
      barrels.push(
        createRollingBarrelHazard(scene, telegraphSystem, {
          laneX,
          startZ: -(dist + 24),
          endZ: -(dist - 12),
          speed: 7.4 + ((dist - 600) / 300) * 2.2,
          phaseOffset: rng.range(0, 4.2),
        }),
      );
    }

    // Two dramatic barn doorway carving blade traps near 780m and 860m
    knives.push(
      createCarvingKnifeSweepHazard(scene, telegraphSystem, {
        z: -780,
        centerX: 0,
        sweepHalfWidth: 4.5,
        speed: 1.9,
        phaseOffset: 0.4,
      }),
    );

    // Stage 4 Hearth Kitchen (900m to 1185m): Roaring 450F Ovens, Carving Knives, Roasting Trays
    const kitchenZPoints = [922, 956, 992, 1028, 1064, 1098, 1134, 1168];
    for (let i = 0; i < kitchenZPoints.length; i += 1) {
      const dist = kitchenZPoints[i];
      const side = i % 2 === 0 ? -1 : 1;
      ovens.push(
        createOvenHeatBlastHazard(scene, telegraphSystem, {
          side,
          z: -dist,
          blastLength: 9.2,
          period: 4.3,
          phaseOffset: i * 1.15,
        }),
      );

      // Pair with a sweeping carving knife 14m deeper down the kitchen aisle
      knives.push(
        createCarvingKnifeSweepHazard(scene, telegraphSystem, {
          z: -(dist + 13),
          centerX: side * -0.6,
          sweepHalfWidth: 5.0,
          speed: 2.15 + i * 0.08,
          phaseOffset: i * 0.9,
        }),
      );

      // Sizzling copper roasting pan floor trap on opposite side
      if (i % 2 === 0) {
        roastingPans.push(
          createRoastingPanTrapHazard(scene, {
            x: side * -4.2,
            z: -(dist + 6),
            width: 2.2,
            depth: 2.6,
          }),
        );
      }
    }
  }

  function update(dt, simTime, playerState, particles, callbacks) {
    const events = {
      hitSource: null,
      closeCalls: [],
    };

    for (let i = 0; i < barrels.length; i += 1) {
      const res = barrels[i].update(dt, simTime, playerState, particles);
      if (res.hit) events.hitSource = 'barrel';
      else if (res.closeCall) events.closeCalls.push('barrel');
    }

    for (let i = 0; i < ovens.length; i += 1) {
      const res = ovens[i].update(dt, simTime, playerState, particles, callbacks);
      if (res.hit) events.hitSource = 'oven';
      else if (res.closeCall) events.closeCalls.push('oven');
    }

    for (let i = 0; i < knives.length; i += 1) {
      const res = knives[i].update(dt, simTime, playerState, callbacks);
      if (res.hit) events.hitSource = 'knife';
      else if (res.closeCall) events.closeCalls.push('knife');
    }

    for (let i = 0; i < roastingPans.length; i += 1) {
      const res = roastingPans[i].update(dt, simTime, playerState, particles);
      if (res.hit) events.hitSource = 'oven';
      else if (res.closeCall) events.closeCalls.push('oven');
    }

    return events;
  }

  return {
    ovens,
    knives,
    barrels,
    roastingPans,
    populateCourseHazards,
    update,
    clear,
  };
}

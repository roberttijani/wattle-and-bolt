// Haystack and crate stealth concealment zones for hiding from the Farmer's lantern cone.

export function createHaystackStealthSystem() {
  const hideSpots = [];

  function clear() {
    hideSpots.length = 0;
  }

  function registerSpot(spot) {
    hideSpots.push({
      id: spot.id,
      x: spot.x,
      z: spot.z,
      radius: spot.radius || 2.15,
      kind: spot.kind || 'haystack',
      mesh: spot.mesh || null,
    });
  }

  function evaluatePlayerConcealment(playerState) {
    let insideSpot = null;
    for (let i = 0; i < hideSpots.length; i += 1) {
      const s = hideSpots[i];
      if (Math.abs(s.z - playerState.z) > 6) continue;
      const dist = Math.hypot(playerState.x - s.x, playerState.z - s.z);
      if (dist <= s.radius && playerState.y < 0.55) {
        insideSpot = s;
        break;
      }
    }

    const wasHidden = playerState.hidden;
    const isNowHidden = insideSpot !== null && (playerState.crouching || Math.hypot(playerState.vx, playerState.vz) < 2.2);

    playerState.hidden = isNowHidden;
    playerState.hiddenSpotId = isNowHidden ? insideSpot.id : null;

    return {
      nearSpot: insideSpot !== null,
      hidden: isNowHidden,
      justEntered: !wasHidden && isNowHidden,
      justExited: wasHidden && !isNowHidden,
      spot: insideSpot,
    };
  }

  function getNearestSpot(x, z, maxRange = 14) {
    let best = null;
    let bestDist = maxRange;
    for (let i = 0; i < hideSpots.length; i += 1) {
      const d = Math.hypot(hideSpots[i].x - x, hideSpots[i].z - z);
      if (d < bestDist) {
        bestDist = d;
        best = hideSpots[i];
      }
    }
    return best;
  }

  return {
    hideSpots,
    clear,
    registerSpot,
    evaluatePlayerConcealment,
    getNearestSpot,
  };
}

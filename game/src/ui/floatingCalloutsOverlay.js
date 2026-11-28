// 3D-projected floating comic callouts (CLOSE CALL +150, HIDDEN, SPOTTED), stage banner, and vignettes.

import * as THREE from 'three';

export function createFloatingCalloutsOverlay(rootEl, camera) {
  const layer = document.createElement('div');
  layer.style.position = 'absolute';
  layer.style.inset = '0';
  layer.style.pointerEvents = 'none';

  const vignette = document.createElement('div');
  vignette.className = 'wb-vignette';
  layer.appendChild(vignette);

  const stageBanner = document.createElement('div');
  stageBanner.className = 'wb-stage-banner';
  layer.appendChild(stageBanner);

  rootEl.appendChild(layer);

  const activeCallouts = [];
  const tempVec = new THREE.Vector3();
  let damageFlashTimer = 0;
  let bannerTimer = 0;

  function spawnCallout(text, kind, worldX, worldY, worldZ, pinned = false) {
    const el = document.createElement('div');
    el.className = `wb-callout ${kind}`;
    el.textContent = text;
    layer.appendChild(el);
    activeCallouts.push({
      el,
      worldX,
      worldY,
      worldZ,
      age: 0,
      duration: pinned ? 999 : 1.25,
      pinned,
    });
  }

  function showStageBanner(text) {
    stageBanner.textContent = text;
    stageBanner.classList.add('visible');
    bannerTimer = 2.6;
  }

  function flashDamageVignette() {
    damageFlashTimer = 0.35;
  }

  function update(dt, playerHidden) {
    if (damageFlashTimer > 0) {
      damageFlashTimer = Math.max(0, damageFlashTimer - dt);
      vignette.className = 'wb-vignette damage';
    } else if (playerHidden) {
      vignette.className = 'wb-vignette stealth';
    } else {
      vignette.className = 'wb-vignette';
    }

    if (bannerTimer > 0) {
      bannerTimer = Math.max(0, bannerTimer - dt);
      if (bannerTimer === 0) stageBanner.classList.remove('visible');
    }

    const w = window.innerWidth;
    const h = window.innerHeight;

    for (let i = activeCallouts.length - 1; i >= 0; i -= 1) {
      const c = activeCallouts[i];
      if (!c.pinned) {
        c.age += dt;
        c.worldY += dt * 1.1;
      }
      if (c.age >= c.duration) {
        layer.removeChild(c.el);
        activeCallouts.splice(i, 1);
        continue;
      }

      tempVec.set(c.worldX, c.worldY, c.worldZ);
      tempVec.project(camera);
      if (tempVec.z > 1) {
        c.el.style.display = 'none';
        continue;
      }
      c.el.style.display = 'block';
      const sx = (tempVec.x * 0.5 + 0.5) * w;
      const sy = (-tempVec.y * 0.5 + 0.5) * h;
      c.el.style.left = `${sx.toFixed(1)}px`;
      c.el.style.top = `${sy.toFixed(1)}px`;

      const fade = c.pinned ? 1 : c.age > c.duration * 0.68 ? 1 - (c.age - c.duration * 0.68) / (c.duration * 0.32) : 1;
      const popScale = c.pinned ? 1.08 : c.age < 0.14 ? 0.72 + (c.age / 0.14) * 0.42 : 1.0;
      c.el.style.opacity = String(Math.max(0, Math.min(1, fade)));
      c.el.style.transform = `translate(-50%, -50%) scale(${popScale.toFixed(2)})`;
    }
  }

  function clear() {
    for (let i = 0; i < activeCallouts.length; i += 1) {
      layer.removeChild(activeCallouts[i].el);
    }
    activeCallouts.length = 0;
    damageFlashTimer = 0;
    bannerTimer = 0;
    stageBanner.classList.remove('visible');
    vignette.className = 'wb-vignette';
  }

  return {
    spawnCallout,
    showStageBanner,
    flashDamageVignette,
    update,
    clear,
  };
}

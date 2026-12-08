import * as THREE from "three";

export const POND_CENTER = { x: -33.5, z: 2.5 };
export const POND_RADIUS = 5.8;

export const SPECIAL_FISH_TIERS = [
  {
    tier: 1,
    booksRequired: 10,
    species: "Golden Sunbeam Koi",
    emoji: "🌟",
    bodyColor: "#ffd24d",
    finColor: "#fff4b8",
    glowColor: "#ffb82e",
    scale: 1.35,
    description: "A shimmering golden koi that leaves warm sunbeam trails across the water.",
  },
  {
    tier: 2,
    booksRequired: 20,
    species: "Rainbow Prism Koi",
    emoji: "🌈",
    bodyColor: "#a87eff",
    finColor: "#6beeff",
    glowColor: "#c88cff",
    scale: 1.4,
    description: "An iridescent fairy-tale koi whose fins sparkle like a meadow rainbow.",
  },
  {
    tier: 3,
    booksRequired: 30,
    species: "Moonbeam Silver Carp",
    emoji: "🌙",
    bodyColor: "#dcebff",
    finColor: "#7ab8ff",
    glowColor: "#9cc8ff",
    scale: 1.42,
    description: "A luminous silver fish that glows softly underneath the Cat Constellations.",
  },
  {
    tier: 4,
    booksRequired: 40,
    species: "Cherry Blossom Koi",
    emoji: "🌸",
    bodyColor: "#ff9ec4",
    finColor: "#fff2f7",
    glowColor: "#ff78ae",
    scale: 1.42,
    description: "A rosy calico koi patterned like drifting pink meadow blossoms.",
  },
  {
    tier: 5,
    booksRequired: 50,
    species: "Starlight Dragonfish",
    emoji: "🐉",
    bodyColor: "#4fe0b5",
    finColor: "#ffe47a",
    glowColor: "#3fd6a8",
    scale: 1.52,
    description: "A legendary emerald-and-gold meadow dragonfish—protector of great readers!",
  },
];

export function getSpecialFishTier(indexZeroBased) {
  const base = SPECIAL_FISH_TIERS[indexZeroBased % SPECIAL_FISH_TIERS.length];
  return {
    ...base,
    tier: indexZeroBased + 1,
    booksRequired: (indexZeroBased + 1) * 10,
  };
}

function createPondWaterTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  grad.addColorStop(0, "#49b8c7");
  grad.addColorStop(0.65, "#3a9cb2");
  grad.addColorStop(1, "#2b798f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Gentle organic sunlit water caustics
  ctx.strokeStyle = "rgba(210, 252, 255, 0.22)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.arc(
      120 + (i * 73) % 270,
      120 + (i * 97) % 270,
      18 + (i % 5) * 12,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPondBadge() {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 104;
  const ctx = canvas.getContext("2d");
  const r = 24;
  ctx.fillStyle = "rgba(244, 252, 255, 0.94)";
  ctx.strokeStyle = "#3c9cb3";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(r + 12, 12);
  ctx.lineTo(372 - r, 12);
  ctx.quadraticCurveTo(372, 12, 372, 12 + r);
  ctx.lineTo(372, 92 - r);
  ctx.quadraticCurveTo(372, 92, 372 - r, 92);
  ctx.lineTo(r + 12, 92);
  ctx.quadraticCurveTo(12, 92, 12, 92 - r);
  ctx.lineTo(12, 12 + r);
  ctx.quadraticCurveTo(12, 12, r + 12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#1f5f73";
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillText("🐟 Meadow Fish Pond", 192, 50);
  ctx.fillStyle = "#346e54";
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("Click to Feed & Add Special Fish!", 192, 80);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(2.45, 0.68, 1);
  return sprite;
}

function createSwimmingFishMesh({ bodyColor, finColor, glowColor = null, scale = 1.0, isSpecial = false }) {
  const fish = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.3,
    metalness: isSpecial ? 0.25 : 0.05,
    emissive: glowColor || "#000000",
    emissiveIntensity: isSpecial ? 0.35 : 0.0,
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: finColor,
    roughness: 0.4,
    side: THREE.DoubleSide,
    emissive: glowColor || "#000000",
    emissiveIntensity: isSpecial ? 0.25 : 0.0,
  });

  // Streamlined fish body (+Z is forward)
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), bodyMat);
  body.scale.set(0.68, 0.85, 1.85);
  fish.add(body);

  // Dorsal fin
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 4), finMat);
  dorsal.rotation.x = -0.55;
  dorsal.position.set(0, 0.12, -0.02);
  fish.add(dorsal);

  // Side pectoral fins
  for (const s of [-1, 1]) {
    const pfin = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 4), finMat);
    pfin.rotation.z = s * 1.1;
    pfin.rotation.x = -0.3;
    pfin.position.set(s * 0.1, -0.02, 0.04);
    fish.add(pfin);
  }

  // Animated swishing tail pivot
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.24);
  const tailFin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), finMat);
  tailFin.scale.set(0.35, 1.1, 1);
  tailFin.rotation.x = Math.PI / 2;
  tailFin.position.z = -0.08;
  tailPivot.add(tailFin);
  fish.add(tailPivot);

  // Cute eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#191c22" });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
    eye.position.set(s * 0.068, 0.03, 0.16);
    fish.add(eye);
  }

  fish.scale.setScalar(scale);
  fish.userData = {
    tailPivot,
    isSpecial,
    orbitRadius: 1.2 + Math.random() * 2.9,
    angle: Math.random() * Math.PI * 2,
    speed: (0.36 + Math.random() * 0.32) * (Math.random() > 0.5 ? 1 : -1),
    wobblePhase: Math.random() * Math.PI * 2,
    jumpTimer: 0,
  };
  return fish;
}

export function buildFishPond(scene) {
  const root = new THREE.Group();
  root.position.set(POND_CENTER.x, 0, POND_CENTER.z);

  // Recessed pond bed
  const bed = new THREE.Mesh(
    new THREE.CylinderGeometry(POND_RADIUS + 0.12, POND_RADIUS + 0.22, 0.12, 32),
    new THREE.MeshStandardMaterial({ color: "#215a6b", roughness: 0.95 })
  );
  bed.position.y = 0.02;
  bed.receiveShadow = true;
  root.add(bed);

  // Shimmering water surface
  const waterTex = createPondWaterTexture();
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    color: "#6ad9e8",
    roughness: 0.18,
    metalness: 0.12,
    transparent: true,
    opacity: 0.86,
  });
  const waterSurface = new THREE.Mesh(new THREE.CircleGeometry(POND_RADIUS, 36), waterMat);
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.y = 0.12;
  waterSurface.receiveShadow = true;
  root.add(waterSurface);

  // Ring of smooth mossy river stones around the larger lakeside pond rim
  const stoneMats = [
    new THREE.MeshStandardMaterial({ color: "#9fa8a3", roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: "#b6bab2", roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: "#6f9c5e", roughness: 0.94 }),
  ];
  for (let i = 0; i < 38; i++) {
    const a = (i / 38) * Math.PI * 2;
    // Keep the meadow-facing wooden pier opening smooth and welcoming
    if (a > -0.28 && a < 0.28) continue;
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.42 + (i % 3) * 0.12, 1),
      stoneMats[i % stoneMats.length]
    );
    stone.scale.set(1.3, 0.58, 0.95);
    stone.position.set(Math.cos(a) * (POND_RADIUS + 0.18), 0.14, Math.sin(a) * (POND_RADIUS + 0.18));
    stone.rotation.y = a + i * 0.4;
    stone.castShadow = true;
    stone.receiveShadow = true;
    root.add(stone);
  }

  // Welcoming wooden lakeside dock extending toward the meadow footpath
  const woodMat = new THREE.MeshStandardMaterial({ color: "#8f5e36", roughness: 0.88 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: "#664022", roughness: 0.92 });
  for (let i = 0; i < 7; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 1.55), woodMat);
    plank.position.set(POND_RADIUS - 0.85 + i * 0.34, 0.2, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    root.add(plank);
  }
  for (const pz of [-0.66, 0.66]) {
    const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.68, 8), darkWoodMat);
    piling.position.set(POND_RADIUS - 0.85, 0.34, pz);
    piling.castShadow = true;
    root.add(piling);
  }

  // Floating lily pads & pink/cream lotus blossoms across the wide pond
  const padMat = new THREE.MeshStandardMaterial({ color: "#4da357", roughness: 0.78 });
  const lotusColors = ["#ffb3cf", "#fff6d6", "#ffc8de"];
  const padSpecs = [
    [-2.4, -1.6, 0.56, true],
    [-1.7, -2.5, 0.42, false],
    [1.8, 2.4, 0.54, true],
    [-2.8, 2.0, 0.48, false],
    [1.1, -3.0, 0.46, true],
    [-0.4, 3.2, 0.5, true],
    [2.6, -1.9, 0.4, false],
    [-3.6, -0.1, 0.48, true],
  ];
  const lilyPads = [];
  padSpecs.forEach(([px, pz, pr, hasLotus], idx) => {
    const padGroup = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 0.03, 14, 1, false, 0.25, Math.PI * 1.85), padMat);
    padGroup.add(pad);
    if (hasLotus) {
      const lotus = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.16, 0),
        new THREE.MeshStandardMaterial({ color: lotusColors[idx % lotusColors.length], roughness: 0.65 })
      );
      lotus.scale.set(1.25, 0.7, 1.25);
      lotus.position.y = 0.09;
      padGroup.add(lotus);
    }
    padGroup.position.set(px, 0.14, pz);
    padGroup.rotation.y = idx * 1.3;
    padGroup.userData.phase = idx * 1.5;
    root.add(padGroup);
    lilyPads.push(padGroup);
  });

  // Lakeside reeds & cattails around the outer bank
  const reedMat = new THREE.MeshStandardMaterial({ color: "#4d8f46", roughness: 0.85 });
  const cattailMat = new THREE.MeshStandardMaterial({ color: "#6e4629", roughness: 0.9 });
  const reedSpots = [
    [-5.0, -2.1], [-5.2, -1.6], [-4.5, -2.9],
    [2.7, -4.7], [3.2, -4.4], [2.2, -5.0],
    [-2.7, 4.7], [-3.2, 4.4], [-2.2, 5.0],
    [-5.1, 1.8], [-4.8, 2.4],
  ];
  const reeds = [];
  reedSpots.forEach(([rx, rz], idx) => {
    const reedGroup = new THREE.Group();
    const h = 1.25 + (idx % 3) * 0.28;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, h, 6), reedMat);
    stalk.position.y = h / 2;
    reedGroup.add(stalk);
    if (idx % 2 === 0) {
      const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.24, 6, 8), cattailMat);
      tip.position.y = h * 0.85;
      reedGroup.add(tip);
    }
    reedGroup.position.set(rx, 0.05, rz);
    reedGroup.userData.phase = idx * 1.1;
    root.add(reedGroup);
    reeds.push(reedGroup);
  });

  // 5 friendly starter meadow fish swimming across the big lakeside pond
  const fishGroup = new THREE.Group();
  root.add(fishGroup);
  const fishMeshes = [];

  const starterConfigs = [
    { bodyColor: "#ff8c42", finColor: "#ffd29d", scale: 1.02 },
    { bodyColor: "#f76e5c", finColor: "#fff1e6", scale: 0.95 },
    { bodyColor: "#ffb84d", finColor: "#fff0b3", scale: 1.05 },
    { bodyColor: "#ff7aa2", finColor: "#ffe0eb", scale: 0.92 },
    { bodyColor: "#f5a63b", finColor: "#fff8dc", scale: 0.98 },
  ];
  for (const cfg of starterConfigs) {
    const f = createSwimmingFishMesh(cfg);
    fishGroup.add(f);
    fishMeshes.push(f);
  }

  // Active feeding pellets & water ripple rings
  const foodPellets = [];
  const ripples = [];

  // Floating clickable pond nameplate
  const nameTag = createPondBadge();
  nameTag.position.set(0, 2.55, 0);
  nameTag.scale.set(2.95, 0.82, 1);
  nameTag.userData = { isFishPond: true };
  root.add(nameTag);

  // Generous clickable water hitbox
  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(POND_RADIUS + 0.35, POND_RADIUS + 0.35, 1.0, 20),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.y = 0.5;
  hitBox.userData = { isFishPond: true };
  root.add(hitBox);

  scene.add(root);

  const pondApi = {
    root,
    waterSurface,
    lilyPads,
    reeds,
    fishGroup,
    fishMeshes,
    specialFishMap: new Map(), // id -> fishMesh
    foodPellets,
    ripples,
    hitBox,
    nameTag,
    feedingTimer: 0,
    spawnRipple(localX = 0, localZ = 0, color = "#d8faff") {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.12, 0.2, 20),
        new THREE.MeshBasicMaterial({
          color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.82,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(localX, 0.145, localZ);
      ring.userData = { age: 0, life: 1.25 };
      root.add(ring);
      ripples.push(ring);
    },
    dropFishFood() {
      this.feedingTimer = 5.5;
      const pelletMat = new THREE.MeshStandardMaterial({
        color: "#ffe169",
        emissive: "#ffb732",
        emissiveIntensity: 0.5,
        roughness: 0.5,
      });
      const pelletGeo = new THREE.SphereGeometry(0.065, 8, 8);
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * 1.5;
        const p = new THREE.Mesh(pelletGeo, pelletMat.clone());
        p.position.set(Math.cos(a) * r, 0.16, Math.sin(a) * r);
        p.userData = { age: 0, life: 4.5 + Math.random() * 1.5 };
        root.add(p);
        foodPellets.push(p);
        this.spawnRipple(p.position.x, p.position.z, "#fff2a8");
      }
      // Make all fish leap playfully!
      fishMeshes.forEach((f, idx) => {
        f.userData.jumpTimer = 0.8 + idx * 0.22;
      });
    },
    syncSpecialFish(specialFishList) {
      for (const sf of specialFishList) {
        if (!sf || !sf.id || this.specialFishMap.has(sf.id)) continue;
        const tierCfg = getSpecialFishTier((sf.tier || 1) - 1);
        const mesh = createSwimmingFishMesh({
          bodyColor: tierCfg.bodyColor,
          finColor: tierCfg.finColor,
          glowColor: tierCfg.glowColor,
          scale: tierCfg.scale,
          isSpecial: true,
        });
        mesh.userData.specialRecord = sf;
        mesh.userData.jumpTimer = 1.1;
        fishGroup.add(mesh);
        fishMeshes.push(mesh);
        this.specialFishMap.set(sf.id, mesh);
        this.spawnRipple(0, 0, tierCfg.finColor);
      }
    },
  };

  return pondApi;
}

export function animateFishPond(pond, elapsed, delta) {
  // Subtle shimmering water rotation & bobbing lily pads / reeds
  pond.waterSurface.rotation.z = elapsed * 0.04;

  for (const pad of pond.lilyPads) {
    pad.position.y = 0.135 + Math.sin(elapsed * 1.5 + pad.userData.phase) * 0.014;
    pad.rotation.z = Math.sin(elapsed * 1.2 + pad.userData.phase) * 0.03;
  }

  for (const reed of pond.reeds) {
    reed.rotation.z = Math.sin(elapsed * 1.8 + reed.userData.phase) * 0.06;
  }

  if (pond.feedingTimer > 0) {
    pond.feedingTimer = Math.max(0, pond.feedingTimer - delta);
  }

  // Swim all fish gracefully (and rush toward food pellets when fed!)
  for (const f of pond.fishMeshes) {
    const u = f.userData;
    const speedBoost = pond.feedingTimer > 0 ? 1.85 : 1.0;
    u.angle += delta * u.speed * speedBoost;

    const targetR = pond.feedingTimer > 0 ? Math.min(1.1, u.orbitRadius * 0.65) : u.orbitRadius;
    const nx = Math.cos(u.angle) * targetR + Math.sin(u.angle * 2 + u.wobblePhase) * 0.25;
    const nz = Math.sin(u.angle) * targetR + Math.cos(u.angle * 2 + u.wobblePhase) * 0.25;

    const prevX = f.position.x;
    const prevZ = f.position.z;

    let jumpY = 0;
    if (u.jumpTimer > 0) {
      u.jumpTimer = Math.max(0, u.jumpTimer - delta * 1.35);
      if (u.jumpTimer <= 1.0) {
        jumpY = Math.sin(u.jumpTimer * Math.PI) * 0.68;
      }
    }

    f.position.set(nx, 0.07 + jumpY, nz);
    if (Math.hypot(nx - prevX, nz - prevZ) > 0.0005) {
      f.rotation.y = Math.atan2(nx - prevX, nz - prevZ);
    }
    f.rotation.x = jumpY > 0.05 ? -Math.cos(Math.min(1, u.jumpTimer) * Math.PI) * 0.45 : 0;
    u.tailPivot.rotation.y = Math.sin(elapsed * (u.isSpecial ? 10 : 8) * speedBoost + u.wobblePhase) * 0.42;
  }

  // Animate food pellets slowly dissolving as fish nibble them
  for (let i = pond.foodPellets.length - 1; i >= 0; i--) {
    const p = pond.foodPellets[i];
    p.userData.age += delta;
    if (p.userData.age >= p.userData.life) {
      pond.root.remove(p);
      p.material.dispose();
      pond.foodPellets.splice(i, 1);
      continue;
    }
    const left = 1 - p.userData.age / p.userData.life;
    p.scale.setScalar(Math.max(0.15, left));
    p.position.y = 0.15 + Math.sin(elapsed * 4 + i) * 0.012;
  }

  // Expand & fade water ripples
  for (let i = pond.ripples.length - 1; i >= 0; i--) {
    const r = pond.ripples[i];
    r.userData.age += delta;
    if (r.userData.age >= r.userData.life) {
      pond.root.remove(r);
      r.material.dispose();
      pond.ripples.splice(i, 1);
      continue;
    }
    const t = r.userData.age / r.userData.life;
    r.scale.setScalar(1 + t * 4.2);
    r.material.opacity = (1 - t) * 0.72;
  }
}

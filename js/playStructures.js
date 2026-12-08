import * as THREE from "three";

// Dedicated spacious, collision-free spots across the 2x larger clearing for each toy & play structure
export const STRUCTURE_SPOTS = {
  "toy-yarn": { x: -8.2, z: 10.2, rotY: 0.4 },
  "toy-feather": { x: 8.6, z: 9.8, rotY: -0.5 },
  "toy-mouse": { x: -10.5, z: -8.5, rotY: 0.2 },
  "toy-box": { x: 10.5, z: -8.2, rotY: -0.6 },
  "struct-tower": { x: 18.0, z: -7.5, rotY: -0.8 },
  "struct-wheel": { x: -18.0, z: -7.2, rotY: 0.72 },
  "struct-catio": { x: 0.0, z: -22.5, rotY: 0.0 },
};

function createStructureLabel(text, borderColor = "#d98b3c") {
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const r = 20;
  ctx.fillStyle = "rgba(255, 250, 238, 0.92)";
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(r + 8, 8);
  ctx.lineTo(352 - r, 8);
  ctx.quadraticCurveTo(352, 8, 352, 8 + r);
  ctx.lineTo(352, 68 - r);
  ctx.quadraticCurveTo(352, 68, 352 - r, 68);
  ctx.lineTo(r + 8, 68);
  ctx.quadraticCurveTo(8, 68, 8, 68 - r);
  ctx.lineTo(8, 8 + r);
  ctx.quadraticCurveTo(8, 8, r + 8, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#3a291e";
  ctx.font = "bold 28px Georgia, serif";
  ctx.fillText(text, 180, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(2.05, 0.45, 1);
  return sprite;
}

function buildYarnBall() {
  const g = new THREE.Group();
  const yarnMat = new THREE.MeshStandardMaterial({ color: "#e56b8c", roughness: 0.85 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: "#f69fb6", roughness: 0.82 });

  const ballPivot = new THREE.Group();
  ballPivot.position.y = 0.34;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), yarnMat);
  ball.castShadow = true;
  ballPivot.add(ball);

  for (let i = 0; i < 4; i++) {
    const strand = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.025, 6, 20), stripeMat);
    strand.rotation.set(i * 0.75, i * 1.1, i * 0.5);
    ballPivot.add(strand);
  }
  g.add(ballPivot);

  // Trailing yarn tail on the grass
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.28, 0.06, 0.1),
    new THREE.Vector3(0.65, 0.04, 0.35),
    new THREE.Vector3(0.95, 0.04, 0.05),
    new THREE.Vector3(1.25, 0.04, 0.3),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.024, 6, false), yarnMat);
  g.add(tail);

  g.userData = { ballPivot, spinEnergy: 0.6 };
  return g;
}

function buildFeatherWand() {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: "#8c5c36", roughness: 0.88 });
  const rodMat = new THREE.MeshStandardMaterial({ color: "#e8c468", roughness: 0.5 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.14, 14), baseMat);
  base.position.y = 0.07;
  base.castShadow = true;
  g.add(base);

  const springPivot = new THREE.Group();
  springPivot.position.y = 0.14;

  const wandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 0.55, 0),
    new THREE.Vector3(0.32, 1.05, 0.06),
    new THREE.Vector3(0.55, 1.25, 0.08),
  ]);
  const wand = new THREE.Mesh(new THREE.TubeGeometry(wandCurve, 16, 0.022, 6, false), rodMat);
  wand.castShadow = true;
  springPivot.add(wand);

  const featherColors = ["#58c4d9", "#ffe066", "#ff8fb3"];
  featherColors.forEach((col, i) => {
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.32, 5),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
    );
    f.position.set(0.55 + (i - 1) * 0.07, 1.02 - i * 0.04, 0.08);
    f.rotation.z = (i - 1) * 0.32;
    springPivot.add(f);
  });

  g.add(springPivot);
  g.userData = { springPivot, bounceEnergy: 0.5 };
  return g;
}

function buildCatnipMouse() {
  const g = new THREE.Group();
  const mousePivot = new THREE.Group();
  const greyMat = new THREE.MeshStandardMaterial({ color: "#a9b0ba", roughness: 0.8 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: "#f5a0b5", roughness: 0.72 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), greyMat);
  body.scale.set(0.85, 0.75, 1.45);
  body.position.y = 0.14;
  body.castShadow = true;
  mousePivot.add(body);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), pinkMat);
    ear.scale.set(1, 1, 0.45);
    ear.position.set(s * 0.09, 0.24, 0.08);
    mousePivot.add(ear);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), pinkMat);
  nose.position.set(0, 0.13, 0.23);
  mousePivot.add(nose);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), pinkMat);
  tail.rotation.x = Math.PI / 2;
  tail.position.set(0, 0.11, -0.32);
  mousePivot.add(tail);

  g.add(mousePivot);
  g.userData = { mousePivot, zoomEnergy: 0.5, angle: 0 };
  return g;
}

function buildCardboardCastle() {
  const g = new THREE.Group();
  const cardMat = new THREE.MeshStandardMaterial({ color: "#cfa16d", roughness: 0.92 });
  const darkCard = new THREE.MeshStandardMaterial({ color: "#b58552", roughness: 0.94 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: "#e87898", roughness: 0.85 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.78, 1.15), cardMat);
  base.position.y = 0.39;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Cute castle crenellations on top rim
  for (let i = -2; i <= 2; i++) {
    for (const sz of [-0.52, 0.52]) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.1), darkCard);
      merlon.position.set(i * 0.28, 0.86, sz);
      g.add(merlon);
    }
  }

  // Cozy pillow peeking on top & cat-ear doorway arch
  const pillow = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.12, 16), pillowMat);
  pillow.position.set(0, 0.82, 0);
  g.add(pillow);

  const door = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 14, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: "#422b1b" })
  );
  door.position.set(0, 0.06, 0.58);
  g.add(door);

  return g;
}

function buildScratchingTower() {
  const g = new THREE.Group();
  const plushMat = new THREE.MeshStandardMaterial({ color: "#e6dec8", roughness: 0.9 });
  const sagePlush = new THREE.MeshStandardMaterial({ color: "#68a378", roughness: 0.88 });
  const sisalMat = new THREE.MeshStandardMaterial({ color: "#c9a571", roughness: 0.96 });
  const pomMat = new THREE.MeshStandardMaterial({ color: "#ff9ec4", roughness: 0.75 });

  // Sturdy base platform
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.14, 18), sagePlush);
  base.position.y = 0.07;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Tall sisal posts
  const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.4, 12), sisalMat);
  post1.position.set(-0.32, 0.84, 0);
  post1.castShadow = true;
  g.add(post1);

  const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.35, 12), sisalMat);
  post2.position.set(0.32, 1.32, -0.05);
  post2.castShadow = true;
  g.add(post2);

  // Mid perch
  const perch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 16), plushMat);
  perch1.position.set(-0.32, 1.54, 0);
  perch1.castShadow = true;
  g.add(perch1);

  // Top cozy lookout bed with raised rim
  const topBed = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 18), plushMat);
  topBed.position.set(0.32, 2.52, -0.05);
  topBed.castShadow = true;
  g.add(topBed);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.08, 8, 20), sagePlush);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0.32, 2.62, -0.05);
  g.add(rim);

  // Dangling pom-pom toy under top perch!
  const pomPivot = new THREE.Group();
  pomPivot.position.set(0.72, 2.46, 0.15);
  const string = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.48, 5),
    new THREE.MeshBasicMaterial({ color: "#fdfaf0" })
  );
  string.position.y = -0.24;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), pomMat);
  pom.position.y = -0.5;
  pomPivot.add(string, pom);
  g.add(pomPivot);

  const label = createStructureLabel("🪵 Scratching Tower", "#68a378");
  label.position.set(0, 3.25, 0);
  g.add(label);

  g.userData = { pomPivot, swingEnergy: 0.4 };
  return g;
}

function buildCatWheel() {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: "#b57c47", roughness: 0.82 });
  const darkWood = new THREE.MeshStandardMaterial({ color: "#754b27", roughness: 0.88 });
  const trackMat = new THREE.MeshStandardMaterial({ color: "#528c74", roughness: 0.92 });
  const accentMat = new THREE.MeshStandardMaterial({ color: "#ffe17d", roughness: 0.72 });

  // Sturdy wooden stand base with roller wheels
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.95), darkWood);
  basePlate.position.y = 0.08;
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  g.add(basePlate);

  for (const sx of [-0.62, 0.62]) {
    const riser = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.85), woodMat);
    riser.position.set(sx, 0.26, 0);
    riser.castShadow = true;
    g.add(riser);
  }

  // Giant spinning Cat Exercise Wheel!
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(0, 1.56, 0);

  // Outer wooden rim
  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.11, 12, 36), woodMat);
  outerRim.castShadow = true;
  wheelPivot.add(outerRim);

  // Wide padded running cylinder band
  const trackBand = new THREE.Mesh(
    new THREE.CylinderGeometry(1.22, 1.22, 0.62, 36, 1, true),
    trackMat
  );
  trackBand.rotation.x = Math.PI / 2;
  trackBand.material.side = THREE.DoubleSide;
  wheelPivot.add(trackBand);

  // Wooden front & back rings framing the running track
  for (const sz of [-0.31, 0.31]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.065, 8, 32), darkWood);
    ring.position.z = sz;
    wheelPivot.add(ring);
  }

  // Cheerful painted paw-stride stripes inside the wheel so spinning is super visible!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.56), accentMat);
    bar.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
    bar.rotation.z = a + Math.PI / 2;
    wheelPivot.add(bar);
  }

  g.add(wheelPivot);

  const label = createStructureLabel("🎡 Giant Cat Wheel", "#b57c47");
  label.position.set(0, 3.25, 0);
  g.add(label);

  g.userData = { wheelPivot, spinSpeed: 0.45 };
  return g;
}

function buildStorybookCatio() {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: "#9e6b40", roughness: 0.86 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#4e8064", roughness: 0.85 });
  const screenMat = new THREE.MeshStandardMaterial({
    color: "#dff6ff",
    transparent: true,
    opacity: 0.2,
    roughness: 0.3,
    side: THREE.DoubleSide,
  });
  const shelfMat = new THREE.MeshStandardMaterial({ color: "#e6c79c", roughness: 0.85 });
  const hammockMat = new THREE.MeshStandardMaterial({ color: "#f294b4", roughness: 0.84, side: THREE.DoubleSide });

  // Raised wooden deck floor
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 3.2), woodMat);
  deck.position.y = 0.09;
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // Corner & mid timber posts
  const postGeo = new THREE.BoxGeometry(0.16, 2.75, 0.16);
  for (const sx of [-2.05, 0, 2.05]) {
    for (const sz of [-1.45, 1.45]) {
      if (sx === 0 && sz > 0) continue; // Keep front entrance open!
      const p = new THREE.Mesh(postGeo, woodMat);
      p.position.set(sx, 1.46, sz);
      p.castShadow = true;
      g.add(p);
    }
  }

  // Translucent catio mesh walls (sides & back)
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.65), screenMat);
  backWall.position.set(0, 1.46, -1.45);
  g.add(backWall);

  for (const sx of [-2.05, 2.05]) {
    const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.65), screenMat);
    sideWall.rotation.y = Math.PI / 2;
    sideWall.position.set(sx, 1.46, 0);
    g.add(sideWall);
  }

  // Pitched green storybook cottage roof
  const roofPlankGeo = new THREE.BoxGeometry(4.85, 0.12, 2.25);
  const frontRoof = new THREE.Mesh(roofPlankGeo, roofMat);
  frontRoof.position.set(0, 3.22, 0.92);
  frontRoof.rotation.x = 0.36;
  frontRoof.castShadow = true;
  g.add(frontRoof);

  const backRoof = new THREE.Mesh(roofPlankGeo, roofMat);
  backRoof.position.set(0, 3.22, -0.92);
  backRoof.rotation.x = -0.36;
  backRoof.castShadow = true;
  g.add(backRoof);

  // Tiered wooden climbing shelves inside the Catio!
  const shelfSpecs = [
    [-1.25, 0.85, -0.95],
    [-0.1, 1.5, -1.05],
    [1.15, 1.15, -0.95],
    [1.45, 1.95, 0.0],
  ];
  for (const [sx, sy, sz] of shelfSpecs) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.65), shelfMat);
    shelf.position.set(sx, sy, sz);
    shelf.castShadow = true;
    g.add(shelf);
  }

  // Cozy swinging cat hammock hanging inside!
  const hammockPivot = new THREE.Group();
  hammockPivot.position.set(-0.95, 2.65, 0.25);
  const sling = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.48, 0.9, 14, 1, true, Math.PI * 0.15, Math.PI * 0.7),
    hammockMat
  );
  sling.rotation.z = Math.PI / 2;
  sling.rotation.y = Math.PI / 2;
  sling.position.y = -0.82;
  hammockPivot.add(sling);
  g.add(hammockPivot);

  // Little potted cat-grass planters flanking the Catio entrance
  const potMat = new THREE.MeshStandardMaterial({ color: "#c96f4b", roughness: 0.85 });
  const grassMat = new THREE.MeshStandardMaterial({ color: "#5cb856", roughness: 0.8 });
  for (const sx of [-1.7, 1.7]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.32, 10), potMat);
    pot.position.set(sx, 0.32, 1.38);
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), grassMat);
    tuft.position.set(sx, 0.56, 1.38);
    g.add(pot, tuft);
  }

  const label = createStructureLabel("🏡 Isla's Meadow Catio", "#4e8064");
  label.position.set(0, 4.15, 0.2);
  g.add(label);

  g.userData = { hammockPivot, swayEnergy: 0.35 };
  return g;
}

export function createPlayStructuresManager(scene, getGroundHeight) {
  const root = new THREE.Group();
  scene.add(root);
  const spawned = new Map(); // id -> THREE.Group

  function spawnStructure(id, animatePop = false) {
    if (spawned.has(id)) return spawned.get(id);
    const spot = STRUCTURE_SPOTS[id];
    if (!spot) return null;

    let mesh = null;
    if (id === "toy-yarn") mesh = buildYarnBall();
    else if (id === "toy-feather") mesh = buildFeatherWand();
    else if (id === "toy-mouse") mesh = buildCatnipMouse();
    else if (id === "toy-box") mesh = buildCardboardCastle();
    else if (id === "struct-tower") mesh = buildScratchingTower();
    else if (id === "struct-wheel") mesh = buildCatWheel();
    else if (id === "struct-catio") mesh = buildStorybookCatio();
    if (!mesh) return null;

    const gy = getGroundHeight(spot.x, spot.z);
    mesh.position.set(spot.x, gy, spot.z);
    mesh.rotation.y = spot.rotY || 0;

    // Generous clickable hitbox
    const hitRadius = id === "struct-catio" ? 2.5 : id.startsWith("struct-") ? 1.55 : 0.9;
    const hitBox = new THREE.Mesh(
      new THREE.SphereGeometry(hitRadius, 12, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = id === "struct-catio" ? 1.6 : 0.9;
    hitBox.userData = { structureId: id };
    mesh.add(hitBox);

    mesh.userData.structureId = id;
    mesh.userData.hitBox = hitBox;
    mesh.userData.spawnScale = animatePop ? 0.01 : 1.0;
    if (animatePop) mesh.scale.setScalar(0.01);

    root.add(mesh);
    spawned.set(id, mesh);
    return mesh;
  }

  return {
    root,
    spawned,
    sync(unlockedIds) {
      for (const id of unlockedIds) {
        spawnStructure(id, false);
      }
    },
    addNew(id) {
      return spawnStructure(id, true);
    },
    getHitboxes() {
      return Array.from(spawned.values()).map((m) => m.userData.hitBox);
    },
    interact(id) {
      const m = spawned.get(id);
      if (!m) return null;
      const u = m.userData;
      if (u.spinSpeed !== undefined) u.spinSpeed = 5.2;
      if (u.spinEnergy !== undefined) u.spinEnergy = 4.5;
      if (u.bounceEnergy !== undefined) u.bounceEnergy = 4.0;
      if (u.zoomEnergy !== undefined) u.zoomEnergy = 4.5;
      if (u.swingEnergy !== undefined) u.swingEnergy = 3.5;
      if (u.swayEnergy !== undefined) u.swayEnergy = 3.2;
      return m;
    },
    animate(elapsed, delta) {
      for (const [id, m] of spawned.entries()) {
        const u = m.userData;
        if (u.spawnScale < 1) {
          u.spawnScale = Math.min(1, u.spawnScale + delta * 2.2);
          const ease = 1 - Math.pow(1 - u.spawnScale, 3);
          m.scale.setScalar(ease + Math.sin(ease * Math.PI) * 0.14);
        }

        if (id === "toy-yarn" && u.ballPivot) {
          u.spinEnergy = THREE.MathUtils.lerp(u.spinEnergy, 0.35, Math.min(1, delta * 1.4));
          u.ballPivot.rotation.x += delta * u.spinEnergy;
          u.ballPivot.rotation.z += delta * u.spinEnergy * 0.6;
        } else if (id === "toy-feather" && u.springPivot) {
          u.bounceEnergy = THREE.MathUtils.lerp(u.bounceEnergy, 0.35, Math.min(1, delta * 1.2));
          u.springPivot.rotation.z = Math.sin(elapsed * 5.2) * 0.18 * u.bounceEnergy;
          u.springPivot.rotation.x = Math.cos(elapsed * 3.8) * 0.1 * u.bounceEnergy;
        } else if (id === "toy-mouse" && u.mousePivot) {
          u.zoomEnergy = THREE.MathUtils.lerp(u.zoomEnergy, 0.75, Math.min(1, delta * 0.9));
          u.angle += delta * 1.6 * u.zoomEnergy;
          const r = 0.65;
          u.mousePivot.position.set(Math.cos(u.angle) * r, 0, Math.sin(u.angle) * r);
          u.mousePivot.rotation.y = -u.angle;
        } else if (id === "struct-tower" && u.pomPivot) {
          u.swingEnergy = THREE.MathUtils.lerp(u.swingEnergy, 0.35, Math.min(1, delta * 1.0));
          u.pomPivot.rotation.z = Math.sin(elapsed * 4.0) * 0.25 * u.swingEnergy;
        } else if (id === "struct-wheel" && u.wheelPivot) {
          u.spinSpeed = THREE.MathUtils.lerp(u.spinSpeed, 0.55, Math.min(1, delta * 0.7));
          u.wheelPivot.rotation.z -= delta * u.spinSpeed;
        } else if (id === "struct-catio" && u.hammockPivot) {
          u.swayEnergy = THREE.MathUtils.lerp(u.swayEnergy, 0.3, Math.min(1, delta * 1.0));
          u.hammockPivot.rotation.z = Math.sin(elapsed * 2.1) * 0.14 * u.swayEnergy;
        }
      }
    },
  };
}

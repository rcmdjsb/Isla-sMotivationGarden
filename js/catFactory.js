import * as THREE from "three";
import { EYE_COLORS, resolveCatAppearance } from "./readingData.js";
import { POND_CENTER, POND_RADIUS } from "./pond.js";

function createNoteSprite(symbol = "♪", color = "#ffe47a") {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 128, 128);
  ctx.shadowColor = "rgba(255, 200, 70, 0.85)";
  ctx.shadowBlur = 16;
  ctx.fillStyle = color;
  ctx.font = "bold 78px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(symbol, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.45, 0.45, 1);
  return sprite;
}

export function createHeartSprite() {
  return createEmojiSprite("♥", "#ff6b96", "rgba(255, 110, 150, 0.7)");
}

export function createEmojiSprite(symbol = "🐟", color = "#ffe57f", glow = "rgba(255, 210, 90, 0.75)") {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 128, 128);
  ctx.shadowColor = glow;
  ctx.shadowBlur = 14;
  ctx.fillStyle = color;
  ctx.font = "72px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(symbol, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.46, 0.46, 1);
  return sprite;
}

function createNameTagSprite(name, subtitle = "") {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 112;
  const ctx = canvas.getContext("2d");

  // Rounded cream pill
  const r = 28;
  ctx.fillStyle = "rgba(255, 250, 238, 0.92)";
  ctx.strokeStyle = "rgba(180, 138, 86, 0.85)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(r + 12, 14);
  ctx.lineTo(372 - r, 14);
  ctx.quadraticCurveTo(372, 14, 372, 14 + r);
  ctx.lineTo(372, 98 - r);
  ctx.quadraticCurveTo(372, 98, 372 - r, 98);
  ctx.lineTo(r + 12, 98);
  ctx.quadraticCurveTo(12, 98, 12, 98 - r);
  ctx.lineTo(12, 14 + r);
  ctx.quadraticCurveTo(12, 14, r + 12, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#3e2a1e";
  ctx.font = "bold 36px Georgia, serif";
  ctx.fillText(name.slice(0, 18), 192, subtitle ? 52 : 66);

  if (subtitle) {
    ctx.fillStyle = "#2f5f3c";
    ctx.font = "bold 23px Georgia, serif";
    const clipped = subtitle.length > 26 ? subtitle.slice(0, 24) + "…" : subtitle;
    ctx.fillText(clipped, 192, 84);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.95 });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.9, 0.56, 1);
  return sprite;
}

function buildWhiskers(parent, y, z, spread = 0.14) {
  const mat = new THREE.MeshBasicMaterial({ color: "#fdfaf3" });
  const geo = new THREE.CylinderGeometry(0.0045, 0.003, 0.24, 4);
  geo.rotateZ(Math.PI / 2);

  for (const side of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const w = new THREE.Mesh(geo, mat);
      w.position.set(side * (spread + 0.08), y + i * 0.025, z);
      w.rotation.z = side * (i * 0.14);
      w.rotation.y = -side * 0.18;
      parent.add(w);
    }
  }
}

function buildSpectacles(parent, y, z, scale = 1) {
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#e6b84c",
    metalness: 0.72,
    roughness: 0.25,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#d9f4ff",
    transparent: true,
    opacity: 0.32,
    roughness: 0.1,
    metalness: 0.2,
  });

  const specs = new THREE.Group();
  const ringGeo = new THREE.TorusGeometry(0.085, 0.012, 8, 20);
  const lensGeo = new THREE.CircleGeometry(0.08, 16);

  for (const side of [-1, 1]) {
    const ring = new THREE.Mesh(ringGeo, goldMat);
    ring.position.set(side * 0.105, 0, 0);
    specs.add(ring);

    const lens = new THREE.Mesh(lensGeo, glassMat);
    lens.position.set(side * 0.105, 0, 0.002);
    specs.add(lens);
  }

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.014, 0.014), goldMat);
  specs.add(bridge);

  specs.position.set(0, y, z);
  specs.scale.setScalar(scale);
  parent.add(specs);
}

function buildCelticHarp() {
  const harp = new THREE.Group();
  const goldWoodMat = new THREE.MeshStandardMaterial({
    color: "#c98b3c",
    roughness: 0.42,
    metalness: 0.22,
  });
  const trimGoldMat = new THREE.MeshStandardMaterial({
    color: "#f2cc68",
    roughness: 0.3,
    metalness: 0.65,
  });
  const stringMat = new THREE.MeshStandardMaterial({
    color: "#fff4c2",
    emissive: "#ffd56b",
    emissiveIntensity: 0.35,
    metalness: 0.5,
    roughness: 0.2,
  });

  // Base pedestal
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.76), goldWoodMat);
  base.position.set(0, 0.07, 0);
  base.castShadow = true;
  harp.add(base);

  // Tapered soundbox (angled back toward Momma Cat)
  const soundbox = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 1.38, 10), goldWoodMat);
  soundbox.position.set(0, 0.72, -0.18);
  soundbox.rotation.x = -0.24;
  soundbox.castShadow = true;
  harp.add(soundbox);

  // Curved front pillar
  const pillarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.12, 0.3),
    new THREE.Vector3(0, 0.8, 0.42),
    new THREE.Vector3(0, 1.48, 0.34),
    new THREE.Vector3(0, 1.72, 0.28),
  ]);
  const pillar = new THREE.Mesh(new THREE.TubeGeometry(pillarCurve, 20, 0.055, 8, false), trimGoldMat);
  pillar.castShadow = true;
  harp.add(pillar);

  // Sweeping S-curve harmonic neck
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.72, 0.28),
    new THREE.Vector3(0, 1.56, 0.05),
    new THREE.Vector3(0, 1.42, -0.16),
    new THREE.Vector3(0, 1.36, -0.34),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 20, 0.055, 8, false), goldWoodMat);
  neck.castShadow = true;
  harp.add(neck);

  // Decorative crown finial
  const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), trimGoldMat);
  crown.position.set(0, 1.82, 0.28);
  harp.add(crown);

  // 9 shimmering harp strings
  const strings = [];
  for (let i = 0; i < 9; i++) {
    const t = (i + 1) / 10;
    const topPt = neckCurve.getPoint(t);
    const botZ = THREE.MathUtils.lerp(0.24, -0.26, t);
    const botY = THREE.MathUtils.lerp(0.14, 0.55, t);
    const len = Math.hypot(topPt.y - botY, topPt.z - botZ);

    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, len, 5), stringMat);
    str.position.set(0, (topPt.y + botY) / 2, (topPt.z + botZ) / 2);
    str.rotation.x = Math.atan2(topPt.z - botZ, topPt.y - botY);
    harp.add(str);
    strings.push(str);
  }

  harp.userData.strings = strings;
  return harp;
}

// =========================================================================
// WISE OLD MOMMA CAT PLAYING THE HARP IN THE CENTER OF THE GARDEN
// =========================================================================
export function createMommaCatWithHarp() {
  const root = new THREE.Group();
  root.position.set(0, 0.34, -0.15);

  const furCreamMat = new THREE.MeshStandardMaterial({ color: "#f3ece0", roughness: 0.86 });
  const furSilverMat = new THREE.MeshStandardMaterial({ color: "#c2bac8", roughness: 0.88 });
  const earPinkMat = new THREE.MeshStandardMaterial({ color: "#e8a5b0", roughness: 0.78 });
  const shawlMat = new THREE.MeshStandardMaterial({ color: "#8e4866", roughness: 0.85 });
  const shawlTrimMat = new THREE.MeshStandardMaterial({ color: "#e6bf64", roughness: 0.5, metalness: 0.25 });
  const eyeAmberMat = new THREE.MeshStandardMaterial({
    color: "#df9f32",
    emissive: "#6b4308",
    emissiveIntensity: 0.25,
    roughness: 0.25,
  });
  const pupilMat = new THREE.MeshStandardMaterial({ color: "#1d181a", roughness: 0.2 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const noseMat = new THREE.MeshStandardMaterial({ color: "#dc8c96", roughness: 0.65 });

  const catBodyGroup = new THREE.Group();
  catBodyGroup.position.set(-0.24, 0, -0.1);
  root.add(catBodyGroup);

  // Cozy seated elder cat body
  const lowerBody = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 16), furCreamMat);
  lowerBody.scale.set(1.02, 1.05, 1.08);
  lowerBody.position.set(0, 0.48, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  catBodyGroup.add(lowerBody);

  // Gentle silver-lavender mantle patch on her back
  const backPatch = new THREE.Mesh(new THREE.SphereGeometry(0.49, 16, 12), furSilverMat);
  backPatch.position.set(0, 0.56, -0.14);
  catBodyGroup.add(backPatch);

  // Upper chest & cozy knitted shawl
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), furCreamMat);
  chest.position.set(0, 0.96, 0.08);
  chest.castShadow = true;
  catBodyGroup.add(chest);

  const shawl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.52, 0.36, 18, 1, true),
    shawlMat
  );
  shawl.position.set(0, 0.98, 0.04);
  shawl.material.side = THREE.DoubleSide;
  shawl.castShadow = true;
  catBodyGroup.add(shawl);

  const shawlTrim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 24), shawlTrimMat);
  shawlTrim.rotation.x = Math.PI / 2;
  shawlTrim.position.set(0, 0.81, 0.04);
  catBodyGroup.add(shawlTrim);

  // Cute tucked back paws
  for (const sx of [-0.3, 0.3]) {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), furCreamMat);
    foot.scale.set(1, 0.65, 1.35);
    foot.position.set(sx, 0.1, 0.36);
    foot.castShadow = true;
    catBodyGroup.add(foot);
  }

  // Animated harp-playing front paws!
  const pawGeo = new THREE.CapsuleGeometry(0.085, 0.32, 8, 10);
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.24, 0.98, 0.24);
  const leftArm = new THREE.Mesh(pawGeo, furCreamMat);
  leftArm.rotation.x = Math.PI * 0.42;
  leftArm.rotation.z = -0.35;
  leftArm.position.set(0.14, -0.04, 0.22);
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  catBodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.28, 0.98, 0.24);
  const rightArm = new THREE.Mesh(pawGeo, furCreamMat);
  rightArm.rotation.x = Math.PI * 0.42;
  rightArm.rotation.z = 0.2;
  rightArm.position.set(0.12, -0.02, 0.22);
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  catBodyGroup.add(rightArmPivot);

  // Wise Head
  const head = new THREE.Group();
  head.position.set(0, 1.38, 0.14);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16), furCreamMat);
  skull.scale.set(1.06, 0.96, 0.98);
  skull.castShadow = true;
  head.add(skull);

  // Soft silver elder forehead cap
  const crownPatch = new THREE.Mesh(
    new THREE.SphereGeometry(0.365, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
    furSilverMat
  );
  crownPatch.position.y = 0.02;
  head.add(crownPatch);

  // Ears + elder silver ear tufts
  const outerEarGeo = new THREE.ConeGeometry(0.14, 0.28, 4);
  const innerEarGeo = new THREE.ConeGeometry(0.085, 0.18, 4);
  for (const side of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(side * 0.22, 0.3, -0.02);
    ear.rotation.z = -side * 0.28;
    ear.rotation.y = side * 0.22;

    const outer = new THREE.Mesh(outerEarGeo, furSilverMat);
    outer.castShadow = true;
    ear.add(outer);

    const inner = new THREE.Mesh(innerEarGeo, earPinkMat);
    inner.position.set(0, -0.02, 0.045);
    ear.add(inner);

    head.add(ear);
  }

  // Little flower & gold laurel accent on Momma Cat's head
  const crownFlowerColors = ["#ffd966", "#ffb7cf", "#fff6d6"];
  for (let i = -1; i <= 1; i++) {
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshStandardMaterial({ color: crownFlowerColors[i + 1], roughness: 0.65 })
    );
    fl.position.set(i * 0.1, 0.33 - Math.abs(i) * 0.02, 0.14);
    head.add(fl);
  }

  // Expressive gentle eyes
  const eyes = [];
  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.135, 0.03, 0.31);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), eyeAmberMat);
    iris.scale.set(1, 1, 0.6);
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), pupilMat);
    pupil.scale.set(0.65, 1.0, 0.5);
    pupil.position.z = 0.028;
    eyeGroup.add(pupil);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), catchlightMat);
    shine.position.set(0.02, 0.022, 0.04);
    eyeGroup.add(shine);

    head.add(eyeGroup);
    eyes.push(eyeGroup);
  }

  // Round golden spectacles!
  buildSpectacles(head, 0.03, 0.375, 1.15);

  // Cute nose & cheek muzzle puffs
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), noseMat);
  nose.scale.set(1.25, 0.85, 0.9);
  nose.position.set(0, -0.055, 0.35);
  head.add(nose);

  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), furCreamMat);
    cheek.position.set(side * 0.072, -0.1, 0.31);
    head.add(cheek);
  }

  buildWhiskers(head, -0.08, 0.31, 0.16);
  catBodyGroup.add(head);

  // Curled fluffy tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.2, 0.18, -0.35);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.42, 0.05, -0.12),
    new THREE.Vector3(-0.62, 0.18, 0.25),
    new THREE.Vector3(-0.45, 0.28, 0.58),
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 20, 0.09, 10, false), furSilverMat);
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);
  catBodyGroup.add(tailPivot);

  // Golden Celtic Harp right beside Momma Cat
  const harp = buildCelticHarp();
  harp.position.set(0.32, 0, 0.38);
  harp.rotation.y = -0.58;
  root.add(harp);

  // Floating musical notes rising from the harp!
  const notes = [];
  const noteSymbols = ["♪", "♫", "♩", "♪"];
  const noteColors = ["#ffe57f", "#ffd1dc", "#fff4b8", "#c8f0ff"];
  for (let i = 0; i < 4; i++) {
    const n = createNoteSprite(noteSymbols[i], noteColors[i]);
    n.userData = {
      age: i * 1.1,
      duration: 4.4,
      offsetX: (i - 1.5) * 0.18,
    };
    root.add(n);
    notes.push(n);
  }

  // Name badge floating warmly above Momma Cat
  const nameTag = createNameTagSprite("Momma Aurelia", "Click or Walk Up to Listen");
  nameTag.position.set(0, 2.38, 0);
  nameTag.userData = { isMommaCat: true };
  root.add(nameTag);

  // Warm golden aura ring on the rug around Momma Cat
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(1.85, 2.02, 36),
    new THREE.MeshBasicMaterial({
      color: "#ffe388",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.set(0, 0.04, 0.15);
  root.add(auraRing);

  // Generous invisible click collider for easy clicking
  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 2.1, 14),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.set(0.05, 1.05, 0.1);
  hitBox.userData = { isMommaCat: true };
  root.add(hitBox);

  root.userData = {
    isMommaCat: true,
    hitBox,
    head,
    leftArmPivot,
    rightArmPivot,
    tailPivot,
    eyes,
    notes,
    auraRing,
    nameTag,
    harp,
    blinkTimer: 2.5,
  };

  return root;
}

export function animateMommaCat(mommaCat, elapsed, delta, islaPos, celebrationBoost = 0) {
  const u = mommaCat.userData;
  const speed = 1 + celebrationBoost * 2.2;

  // Plucking harp paws gently alternating across the strings
  u.leftArmPivot.rotation.x = Math.sin(elapsed * 3.2 * speed) * 0.22;
  u.leftArmPivot.rotation.y = Math.cos(elapsed * 2.4 * speed) * 0.14;
  u.rightArmPivot.rotation.x = Math.sin(elapsed * 3.2 * speed + 1.4) * 0.24;
  u.rightArmPivot.rotation.y = Math.sin(elapsed * 2.1 * speed) * 0.16;

  // Gentle swaying while playing + turning kindly toward Isla when nearby
  const distToIsla = Math.hypot(islaPos.x - mommaCat.position.x, islaPos.z - mommaCat.position.z);
  let targetHeadYaw = Math.sin(elapsed * 0.8) * 0.14;
  if (distToIsla < 8.5) {
    const angleToIsla = Math.atan2(islaPos.x - mommaCat.position.x, islaPos.z - mommaCat.position.z);
    targetHeadYaw = THREE.MathUtils.clamp(angleToIsla, -0.75, 0.75);
  }
  u.head.rotation.y = THREE.MathUtils.lerp(u.head.rotation.y, targetHeadYaw, Math.min(1, delta * 3));
  u.head.rotation.z = Math.sin(elapsed * 1.15) * 0.06;

  // Tail slow cozy sway
  u.tailPivot.rotation.y = Math.sin(elapsed * 1.4) * 0.12;

  // Blinking
  u.blinkTimer -= delta;
  if (u.blinkTimer <= 0) {
    u.blinkTimer = 3.2 + Math.random() * 2.8;
  }
  const eyeScaleY = u.blinkTimer < 0.14 ? 0.12 : 1.0;
  for (const e of u.eyes) {
    e.scale.y = THREE.MathUtils.lerp(e.scale.y, eyeScaleY, Math.min(1, delta * 24));
  }

  // Rising golden musical notes from the harp
  for (const n of u.notes) {
    n.userData.age += delta * (1 + celebrationBoost * 1.6);
    if (n.userData.age > n.userData.duration) {
      n.userData.age -= n.userData.duration;
    }
    const p = n.userData.age / n.userData.duration;
    n.position.set(
      0.34 + n.userData.offsetX + Math.sin(p * Math.PI * 3) * 0.22,
      1.15 + p * 1.75,
      0.38 + Math.cos(p * Math.PI * 2) * 0.18
    );
    const fade = p < 0.15 ? p / 0.15 : p > 0.7 ? (1 - p) / 0.3 : 1;
    n.material.opacity = fade * 0.92;
    const s = 0.34 + Math.sin(p * Math.PI) * 0.18;
    n.scale.set(s, s, 1);
  }

  // Subtle breathing golden aura
  u.auraRing.material.opacity = 0.25 + Math.sin(elapsed * 2.2) * 0.12 + (distToIsla < 5.5 ? 0.2 : 0);
}

// =========================================================================
// AUNTIE JUNIPER — WISE LAKESIDE CAT TEACHING ISLA THAT FOCUS IS A SUPERPOWER!
// =========================================================================
export function createAuntieCat() {
  const root = new THREE.Group();
  // Nestled right beside the wooden dock of the larger lakeside pond outside the meadow!
  root.position.set(POND_CENTER.x + POND_RADIUS + 0.72, 0.02, POND_CENTER.z + 1.55);
  root.rotation.y = 1.18; // Facing warmly toward the meadow footpath & Isla

  const creamMat = new THREE.MeshStandardMaterial({ color: "#f6efe2", roughness: 0.86 });
  const cinnamonMat = new THREE.MeshStandardMaterial({ color: "#c97a49", roughness: 0.86 });
  const charcoalMat = new THREE.MeshStandardMaterial({ color: "#4a444a", roughness: 0.88 });
  const kerchiefMat = new THREE.MeshStandardMaterial({ color: "#3d8568", roughness: 0.82 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: "#f0c85b", roughness: 0.45, metalness: 0.3 });
  const eyeTealMat = new THREE.MeshStandardMaterial({
    color: "#36b8a2",
    emissive: "#1b6e60",
    emissiveIntensity: 0.24,
    roughness: 0.22,
  });
  const pupilMat = new THREE.MeshStandardMaterial({ color: "#191518", roughness: 0.2 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const earPinkMat = new THREE.MeshStandardMaterial({ color: "#eba8b4", roughness: 0.78 });
  const noseMat = new THREE.MeshStandardMaterial({ color: "#db8791", roughness: 0.65 });

  // Cozy sage & cream woven lakeside pillow
  const pillow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.94, 0.2, 22),
    new THREE.MeshStandardMaterial({ color: "#528c74", roughness: 0.9 })
  );
  pillow.position.y = 0.1;
  pillow.receiveShadow = true;
  pillow.castShadow = true;
  root.add(pillow);

  const pillowTrim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.035, 8, 28), goldTrimMat);
  pillowTrim.rotation.x = Math.PI / 2;
  pillowTrim.position.y = 0.2;
  root.add(pillowTrim);

  const catGroup = new THREE.Group();
  catGroup.position.set(0, 0.2, 0);
  root.add(catGroup);

  // Seated calico-cinnamon auntie cat body
  const lowerBody = new THREE.Mesh(new THREE.SphereGeometry(0.49, 18, 14), creamMat);
  lowerBody.scale.set(1.0, 1.06, 1.04);
  lowerBody.position.set(0, 0.44, 0);
  lowerBody.castShadow = true;
  catGroup.add(lowerBody);

  // Calico shoulder & back patches
  const patch1 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), cinnamonMat);
  patch1.position.set(0.18, 0.52, -0.14);
  const patch2 = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 12), charcoalMat);
  patch2.position.set(-0.2, 0.45, -0.12);
  catGroup.add(patch1, patch2);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 12), creamMat);
  chest.position.set(0, 0.88, 0.08);
  chest.castShadow = true;
  catGroup.add(chest);

  // Adventurous sage kerchief / bandana around her neck!
  const collarBand = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 20), kerchiefMat);
  collarBand.rotation.x = Math.PI / 2;
  collarBand.position.set(0, 1.04, 0.08);
  catGroup.add(collarBand);

  const kerchiefTriangle = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 4), kerchiefMat);
  kerchiefTriangle.rotation.x = Math.PI;
  kerchiefTriangle.rotation.y = Math.PI / 4;
  kerchiefTriangle.position.set(0, 0.86, 0.34);
  catGroup.add(kerchiefTriangle);

  // Front paws resting calmly together
  for (const sx of [-0.15, 0.15]) {
    const paw = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.32, 6, 8), creamMat);
    paw.position.set(sx, 0.25, 0.34);
    paw.rotation.x = 0.14;
    paw.castShadow = true;
    catGroup.add(paw);
  }

  // Wise, warm Auntie Head
  const head = new THREE.Group();
  head.position.set(0, 1.28, 0.12);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.33, 18, 14), creamMat);
  skull.scale.set(1.06, 0.96, 0.98);
  skull.castShadow = true;
  head.add(skull);

  // Cinnamon calico ear patch on head
  const earPatch = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), cinnamonMat);
  earPatch.position.set(0.14, 0.15, 0.02);
  head.add(earPatch);

  // Ears
  const outerEarGeo = new THREE.ConeGeometry(0.13, 0.25, 4);
  const innerEarGeo = new THREE.ConeGeometry(0.075, 0.16, 4);
  for (const side of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(side * 0.2, 0.27, -0.01);
    ear.rotation.z = -side * 0.26;
    ear.rotation.y = side * 0.2;
    const outer = new THREE.Mesh(outerEarGeo, side === 1 ? cinnamonMat : charcoalMat);
    outer.castShadow = true;
    const inner = new THREE.Mesh(innerEarGeo, earPinkMat);
    inner.position.set(0, -0.02, 0.042);
    ear.add(outer, inner);
    head.add(ear);
  }

  // Cute lakeside explorer sunhat tilted jauntily on Auntie Juniper's head!
  const hat = new THREE.Group();
  hat.position.set(-0.04, 0.29, -0.02);
  hat.rotation.z = 0.12;
  const strawMat = new THREE.MeshStandardMaterial({ color: "#e5c583", roughness: 0.85 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.035, 18), strawMat);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.18, 14), strawMat);
  crown.position.y = 0.1;
  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.025, 8, 18), kerchiefMat);
  ribbon.rotation.x = Math.PI / 2;
  ribbon.position.y = 0.04;
  const lotusAccent = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 8, 8),
    new THREE.MeshStandardMaterial({ color: "#ff9ec4", roughness: 0.65 })
  );
  lotusAccent.position.set(0.19, 0.09, 0.08);
  hat.add(brim, crown, ribbon, lotusAccent);
  head.add(hat);

  // Expressive emerald-teal eyes
  const eyes = [];
  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.125, 0.025, 0.285);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), eyeTealMat);
    iris.scale.set(1, 1, 0.58);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), pupilMat);
    pupil.scale.set(0.66, 1.0, 0.5);
    pupil.position.z = 0.026;
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), catchlightMat);
    shine.position.set(0.018, 0.02, 0.038);
    eyeGroup.add(iris, pupil, shine);
    head.add(eyeGroup);
    eyes.push(eyeGroup);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), noseMat);
  nose.scale.set(1.25, 0.85, 0.9);
  nose.position.set(0, -0.05, 0.32);
  head.add(nose);

  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.074, 8, 8), creamMat);
    cheek.position.set(side * 0.068, -0.09, 0.285);
    head.add(cheek);
  }
  buildWhiskers(head, -0.075, 0.29, 0.145);
  catGroup.add(head);

  // Curled calico tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0.18, 0.18, -0.32);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.42, 0.06, -0.1),
    new THREE.Vector3(0.56, 0.2, 0.26),
    new THREE.Vector3(0.38, 0.3, 0.52),
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 18, 0.08, 10, false), cinnamonMat);
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);
  catGroup.add(tailPivot);

  // Little bamboo fishing rod resting peacefully beside her cushion toward the pond!
  const bambooMat = new THREE.MeshStandardMaterial({ color: "#b59a4a", roughness: 0.78 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.035, 2.2, 8), bambooMat);
  rod.position.set(-0.75, 0.95, -0.35);
  rod.rotation.z = 0.65;
  rod.rotation.x = -0.35;
  rod.castShadow = true;
  root.add(rod);

  // Soft glowing lakeside aura ring
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(1.02, 1.15, 32),
    new THREE.MeshBasicMaterial({
      color: "#8ff2dc",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.03;
  root.add(auraRing);

  // Floating nameplate above Auntie Juniper
  const nameTag = createNameTagSprite("Auntie Juniper", "Focus Is a Superpower!");
  nameTag.position.set(0, 2.22, 0);
  nameTag.userData = { isAuntieCat: true };
  root.add(nameTag);

  // Generous clickable collider
  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 2.0, 14),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.set(0, 1.0, 0);
  hitBox.userData = { isAuntieCat: true };
  root.add(hitBox);

  root.userData = {
    isAuntieCat: true,
    hitBox,
    nameTag,
    head,
    tailPivot,
    eyes,
    auraRing,
    blinkTimer: 2.8,
  };
  return root;
}

export function animateAuntieCat(auntieCat, elapsed, delta, islaPos) {
  const u = auntieCat.userData;

  const distToIsla = Math.hypot(islaPos.x - auntieCat.position.x, islaPos.z - auntieCat.position.z);
  let targetYaw = Math.sin(elapsed * 0.65) * 0.16;
  if (distToIsla < 8.5) {
    const worldAngle = Math.atan2(islaPos.x - auntieCat.position.x, islaPos.z - auntieCat.position.z);
    let rel = worldAngle - auntieCat.rotation.y;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    targetYaw = THREE.MathUtils.clamp(rel, -0.85, 0.85);
  }
  u.head.rotation.y = THREE.MathUtils.lerp(u.head.rotation.y, targetYaw, Math.min(1, delta * 3.5));
  u.head.rotation.z = Math.sin(elapsed * 0.9) * 0.045;
  u.tailPivot.rotation.y = Math.sin(elapsed * 1.25) * 0.14;

  u.blinkTimer -= delta;
  if (u.blinkTimer <= 0) u.blinkTimer = 3.0 + Math.random() * 3.0;
  const eyeScaleY = u.blinkTimer < 0.14 ? 0.12 : 1.0;
  for (const e of u.eyes) {
    e.scale.y = THREE.MathUtils.lerp(e.scale.y, eyeScaleY, Math.min(1, delta * 24));
  }

  u.auraRing.material.opacity = 0.24 + Math.sin(elapsed * 2.0) * 0.12 + (distToIsla < 5.0 ? 0.24 : 0);
}

// =========================================================================
// PROCEDURAL 3D MEADOW CATS (ONE CREATED FOR EVERY BOOK ISLA READS!)
// =========================================================================
function resolveCatSlots(catRecord) {
  const legacy = catRecord.traits?.accessoryId;
  let hat = catRecord.equippedHat;
  let collar = catRecord.equippedCollar;

  // Map starter procedural accessory into hat/collar slots when none explicitly chosen yet
  if (hat === undefined) {
    if (legacy === "flower-crown") hat = "hat-flower-crown";
    else if (legacy === "glasses") hat = "hat-glasses";
    else if (legacy === "wizard-hat") hat = "hat-wizard";
    else if (legacy === "leaf-sprout") hat = "hat-sprout";
    else hat = null;
  }
  if (collar === undefined) {
    if (legacy === "scarf") collar = "collar-scarf";
    else if (legacy === "bowtie") collar = "collar-bowtie";
    else if (legacy === "bell-collar") collar = "collar-bell";
    else collar = null;
  }
  return { hat, collar };
}

function buildHatMesh(hatId, accentColor) {
  if (!hatId) return null;
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: "#f2c144", metalness: 0.68, roughness: 0.25 });

  if (hatId === "hat-glasses") {
    buildSpectacles(group, 0.02, 0.285, 0.85);
  } else if (hatId === "hat-flower-crown") {
    const petalColors = ["#fffef5", "#ffd966", "#ffa6c9", "#cbb2ff", "#98d8ff"];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshStandardMaterial({ color: petalColors[i % petalColors.length], roughness: 0.65 })
      );
      bloom.position.set(Math.cos(a) * 0.175, 0.24, Math.sin(a) * 0.155);
      group.add(bloom);
    }
  } else if (hatId === "hat-wizard") {
    const hatMat = new THREE.MeshStandardMaterial({ color: accentColor || "#6b5bc2", roughness: 0.7 });
    group.position.set(0, 0.25, -0.02);
    group.rotation.z = -0.14;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 16), hatMat);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.155, 0.36, 14), hatMat);
    cone.position.y = 0.19;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.019, 8, 16), goldMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.03;
    group.add(brim, cone, band);
  } else if (hatId === "hat-royal-crown") {
    group.position.set(0, 0.25, 0.01);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.135, 0.13, 12), goldMat);
    base.position.y = 0.06;
    group.add(base);
    const gemColors = ["#e84a6f", "#3fd488", "#4fa8ff", "#ff85b3", "#64d8cb"];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.1, 4), goldMat);
      spike.position.set(Math.cos(a) * 0.14, 0.155, Math.sin(a) * 0.14);
      const gem = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 8, 8),
        new THREE.MeshStandardMaterial({
          color: gemColors[i % gemColors.length],
          emissive: gemColors[i % gemColors.length],
          emissiveIntensity: 0.35,
          roughness: 0.2,
        })
      );
      gem.position.set(Math.cos(a) * 0.155, 0.07, Math.sin(a) * 0.155);
      group.add(spike, gem);
    }
  } else if (hatId === "hat-explorer") {
    const tanMat = new THREE.MeshStandardMaterial({ color: "#b8824c", roughness: 0.85 });
    const bandMat = new THREE.MeshStandardMaterial({ color: "#5e3b22", roughness: 0.82 });
    const featherMat = new THREE.MeshStandardMaterial({ color: "#e35d6a", roughness: 0.65 });
    group.position.set(0, 0.24, 0);
    group.rotation.x = -0.08;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.03, 18), tanMat);
    brim.scale.set(1.12, 1, 0.94);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.16, 14), tanMat);
    crown.position.y = 0.09;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.02, 8, 16), bandMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.035;
    const feather = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 6), featherMat);
    feather.position.set(0.15, 0.14, -0.02);
    feather.rotation.z = -0.45;
    group.add(brim, crown, band, feather);
  } else if (hatId === "hat-sprout") {
    group.position.set(0, 0.26, 0.02);
    const leafMat = new THREE.MeshStandardMaterial({ color: "#58b853", roughness: 0.65 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.14, 6), leafMat);
    stem.position.y = 0.06;
    group.add(stem);
    for (const s of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), leafMat);
      leaf.scale.set(1.4, 0.35, 0.85);
      leaf.position.set(s * 0.075, 0.13, 0);
      leaf.rotation.z = s * 0.38;
      group.add(leaf);
    }
  } else {
    return null;
  }
  return group;
}

function buildCollarMesh(collarId, neckY, accentColor) {
  if (!collarId) return null;
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: "#f2c654", metalness: 0.68, roughness: 0.26 });

  if (collarId === "collar-scarf") {
    const mat = new THREE.MeshStandardMaterial({ color: "#d96b43", roughness: 0.8 });
    group.position.set(0, neckY, 0.16);
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.062, 8, 18), mat);
    wrap.rotation.x = Math.PI / 2;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.05), mat);
    tail.position.set(0.14, -0.1, 0.14);
    tail.rotation.z = -0.25;
    group.add(wrap, tail);
  } else if (collarId === "collar-bowtie") {
    const mat = new THREE.MeshStandardMaterial({ color: accentColor || "#d95d7a", roughness: 0.7 });
    group.position.set(0, neckY - 0.02, 0.36);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), mat);
    group.add(knot);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 4), mat);
      wing.rotation.z = s * (Math.PI / 2);
      wing.position.x = s * 0.065;
      group.add(wing);
    }
  } else if (collarId === "collar-bell") {
    const mat = new THREE.MeshStandardMaterial({ color: "#3f9c8f", roughness: 0.72 });
    group.position.set(0, neckY, 0.18);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.032, 8, 18), mat);
    band.rotation.x = Math.PI / 2;
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), goldMat);
    bell.position.set(0, -0.055, 0.2);
    group.add(band, bell);
  } else if (collarId === "collar-cape") {
    const capeMat = new THREE.MeshStandardMaterial({
      color: "#334fa6",
      emissive: "#1a2860",
      emissiveIntensity: 0.22,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    // Neck clasp + draped hero cape flowing across the cat's back!
    const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), goldMat);
    clasp.position.set(0, neckY - 0.01, 0.36);
    group.add(clasp);

    const neckBand = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.024, 8, 18), goldMat);
    neckBand.rotation.x = Math.PI / 2;
    neckBand.position.set(0, neckY, 0.17);
    group.add(neckBand);

    const capePanel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 0.56, 14, 1, true, Math.PI * 0.62, Math.PI * 0.76), capeMat);
    capePanel.rotation.x = Math.PI * 0.48;
    capePanel.position.set(0, 0.56, -0.08);
    capePanel.castShadow = true;
    group.add(capePanel);
  } else {
    return null;
  }
  return group;
}

export function refreshCatEquipment(catMesh, catRecord) {
  const u = catMesh.userData;
  if (!u || !u.hatSlot || !u.collarSlot) return;

  // Clear previous equipped meshes cleanly
  while (u.hatSlot.children.length > 0) u.hatSlot.remove(u.hatSlot.children[0]);
  while (u.collarSlot.children.length > 0) u.collarSlot.remove(u.collarSlot.children[0]);

  const { hat, collar } = resolveCatSlots(catRecord);
  const accent = catRecord.traits?.accentColor;

  const hatMesh = buildHatMesh(hat, accent);
  if (hatMesh) u.hatSlot.add(hatMesh);

  const collarMesh = buildCollarMesh(collar, u.neckY ?? 0.57, accent);
  if (collarMesh) u.collarSlot.add(collarMesh);
}

// Procedural CanvasTexture generator for vivid, unmistakable coat patterns!
const patternTextureCache = new Map();

function createCatPatternTexture(patternId, coat) {
  const key = `${patternId}:${coat.id}`;
  if (patternTextureCache.has(key)) return patternTextureCache.get(key);

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const base = coat.primary;
  const sec = coat.secondary;
  const stripe = coat.stripes || coat.secondary;
  const patch = coat.patch || coat.stripes || coat.secondary;

  // Base fill
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);

  if (patternId === "tabby-stripes") {
    // Mackerel tiger stripes + dark dorsal spine line
    ctx.fillStyle = stripe;
    for (let i = 0; i < 9; i++) {
      const y = 14 + i * 28;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 256; x += 32) {
        ctx.lineTo(x, y + Math.sin((x / 256) * Math.PI * 4 + i) * 7);
      }
      ctx.lineTo(256, y + 11);
      for (let x = 256; x >= 0; x -= 32) {
        ctx.lineTo(x, y + 11 + Math.sin((x / 256) * Math.PI * 4 + i) * 7);
      }
      ctx.closePath();
      ctx.fill();
    }
    // Soft lighter belly band
    ctx.fillStyle = sec;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(0, 0, 42, 256);
    ctx.fillRect(214, 0, 42, 256);
    ctx.globalAlpha = 1;
  } else if (patternId === "spotted") {
    // Bengal / Ocicat two-tone leopard rosettes!
    const rosettes = [
      [38, 36, 20], [110, 28, 22], [190, 40, 19], [238, 92, 18],
      [62, 92, 23], [148, 86, 21], [28, 152, 20], [104, 150, 24],
      [184, 146, 22], [236, 194, 19], [58, 214, 21], [144, 216, 22],
      [210, 224, 17],
    ];
    for (const [rx, ry, r] of rosettes) {
      ctx.fillStyle = stripe;
      ctx.beginPath();
      ctx.ellipse(rx, ry, r * 1.05, r * 0.85, (rx % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = patch;
      ctx.beginPath();
      ctx.ellipse(rx + 2, ry + 1, r * 0.58, r * 0.46, (rx % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (patternId === "calico") {
    // Bold bright storybook tricolor patches on warm cream base
    ctx.fillStyle = "#faf6ef";
    ctx.fillRect(0, 0, 256, 256);
    const orangePatches = [
      [48, 52, 52, 42, 0.3],
      [194, 86, 56, 46, -0.4],
      [88, 198, 54, 44, 0.5],
      [215, 220, 40, 34, 0.2],
    ];
    ctx.fillStyle = "#e6853c";
    for (const [x, y, rx, ry, rot] of orangePatches) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    const darkPatches = [
      [152, 36, 46, 36, -0.2],
      [40, 146, 48, 40, 0.4],
      [172, 176, 50, 38, -0.35],
    ];
    ctx.fillStyle = "#353038";
    for (const [x, y, rx, ry, rot] of darkPatches) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (patternId === "tuxedo") {
    // Sleek dark formal jacket with crisp white belly/front panel
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#fcfaf5";
    ctx.beginPath();
    ctx.ellipse(128, 128, 44, 124, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (patternId === "colorpoint") {
    // Creamy Siamese / Ragdoll coat with soft toasted shading toward ends
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, sec);
    grad.addColorStop(0.24, base);
    grad.addColorStop(0.76, base);
    grad.addColorStop(1, sec);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  } else if (patternId === "bicolor") {
    // Playful cow-spot irregular saddle & blotches over bright cream
    ctx.fillStyle = "#fcf9f2";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = base === "#faf8f4" ? "#4b464f" : base;
    const spots = [
      [62, 66, 56, 46, 0.3],
      [196, 54, 48, 40, -0.4],
      [152, 148, 66, 52, 0.2],
      [42, 198, 52, 42, -0.3],
      [212, 214, 44, 34, 0.5],
    ];
    for (const [x, y, rx, ry, rot] of spots) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (patternId === "tortie") {
    // Rich autumn tortoiseshell marbling & brindle flecks
    ctx.fillStyle = "#3a2d2b";
    ctx.fillRect(0, 0, 256, 256);
    const tones = ["#e2893b", "#d1a34b", "#8a4b25", "#f0b86e", "#241b1a"];
    for (let i = 0; i < 72; i++) {
      const fx = ((i * 53 + 19) % 256);
      const fy = ((i * 97 + 31) % 256);
      const rw = 10 + (i % 18);
      const rh = 6 + ((i * 7) % 14);
      ctx.fillStyle = tones[i % tones.length];
      ctx.beginPath();
      ctx.ellipse(fx, fy, rw, rh, (i % 6) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (patternId === "marbled") {
    // Classic bullseye / cinnamon-roll swirling tabby whorls!
    ctx.strokeStyle = stripe;
    ctx.lineWidth = 11;
    for (const [cx, cy] of [[68, 76], [188, 76], [68, 184], [188, 184]]) {
      for (const r of [14, 34, 52]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = patch;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 256);
    ctx.stroke();
  } else if (patternId === "mitted") {
    // Snowshoe: rich coat with bright snowy underside & soft cream highlights
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#fcfaf5";
    ctx.fillRect(0, 0, 48, 256);
    ctx.fillRect(208, 0, 48, 256);
  } else {
    // Velvety solid shimmer with gentle painterly fur warmth
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 165);
    grad.addColorStop(0, sec);
    grad.addColorStop(0.55, base);
    grad.addColorStop(1, base);
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(0, 0, 256, 256);
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  patternTextureCache.set(key, tex);
  return tex;
}

function buildBreedEar(side, breed, earMat, innerEarMat, tuftMat) {
  const ear = new THREE.Group();
  const s = breed.earSize || 1.0;

  if (breed.earStyle === "folded") {
    // Scottish Fold: adorable folded-down floppy ears!
    ear.position.set(side * 0.165, 0.21, 0.04);
    ear.rotation.z = -side * 0.68;
    ear.rotation.x = 0.72;
    ear.rotation.y = side * 0.24;

    const flap = new THREE.Mesh(new THREE.ConeGeometry(0.115 * s, 0.18 * s, 5), earMat);
    flap.scale.set(1.05, 0.85, 0.65);
    flap.castShadow = true;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.068 * s, 0.11 * s, 5), innerEarMat);
    inner.position.set(0, -0.015, 0.025);
    ear.add(flap, inner);
  } else if (breed.earStyle === "bat") {
    // Sphynx: iconic huge flared bat-like ears!
    ear.position.set(side * 0.185, 0.23, -0.01);
    ear.rotation.z = -side * 0.44;
    ear.rotation.y = side * 0.26;

    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.125 * s, 0.25 * s, 4), earMat);
    outer.scale.set(1.08, 1.08, 0.52);
    outer.castShadow = true;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.088 * s, 0.19 * s, 4), innerEarMat);
    inner.scale.set(1.05, 1.05, 0.45);
    inner.position.set(0, -0.01, 0.032);
    ear.add(outer, inner);
  } else if (breed.earStyle === "tall") {
    // Siamese: sleek tall flared wedge ears
    ear.position.set(side * 0.175, 0.24, -0.01);
    ear.rotation.z = -side * 0.36;
    ear.rotation.y = side * 0.24;

    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.105 * s, 0.24 * s, 4), earMat);
    outer.scale.set(0.95, 1.12, 0.68);
    outer.castShadow = true;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.064 * s, 0.16 * s, 4), innerEarMat);
    inner.position.set(0, -0.015, 0.034);
    ear.add(outer, inner);
  } else if (breed.earStyle === "tiny") {
    // Persian: tiny cute low-set rounded ears
    ear.position.set(side * 0.18, 0.19, 0.0);
    ear.rotation.z = -side * 0.42;
    ear.rotation.y = side * 0.18;

    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.095 * s, 10, 8), earMat);
    outer.scale.set(1.05, 1.1, 0.68);
    outer.castShadow = true;
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.055 * s, 8, 6), innerEarMat);
    inner.position.set(0, -0.005, 0.038);
    ear.add(outer, inner);
  } else if (breed.earStyle === "rounded") {
    // Bengal / British Shorthair: softly rounded teddy/wildcat ears
    ear.position.set(side * 0.165, 0.215, -0.01);
    ear.rotation.z = -side * 0.28;
    ear.rotation.y = side * 0.2;

    const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.072 * s, 0.09 * s, 6, 8), earMat);
    outer.scale.set(1.12, 1.0, 0.68);
    outer.castShadow = true;
    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.044 * s, 0.055 * s, 5, 6), innerEarMat);
    inner.position.set(0, -0.01, 0.034);
    ear.add(outer, inner);
  } else {
    // Classic or Lynx-Tufted (Maine Coon / American Bobtail)
    ear.position.set(side * 0.165, 0.225, -0.01);
    ear.rotation.z = -side * 0.26;
    ear.rotation.y = side * 0.2;

    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.11 * s, 0.22 * s, 4), earMat);
    outer.castShadow = true;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.065 * s, 0.14 * s, 4), innerEarMat);
    inner.position.set(0, -0.015, 0.036);
    ear.add(outer, inner);

    if (breed.earStyle === "tufted") {
      // Lynx-like ear tip tufts!
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.032 * s, 0.095 * s, 5), tuftMat);
      tuft.position.set(0, 0.135 * s, 0);
      tuft.rotation.z = side * 0.12;
      ear.add(tuft);
    }
  }
  return ear;
}

function buildBreedTail(breed, patternId, primaryMat, patternedMat, secondaryMat, stripeMat, whiteMat) {
  const tailPivot = new THREE.Group();
  const tailBaseMat =
    patternId === "colorpoint"
      ? secondaryMat
      : patternId === "spotted" || patternId === "tabby-stripes" || patternId === "calico" || patternId === "tortie" || patternId === "marbled"
        ? patternedMat
        : primaryMat;

  if (breed.tailStyle === "bobtail") {
    // American Bobtail: unmistakable fluffy pom-pom bobbed tail!
    const nub = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), tailBaseMat);
    nub.scale.set(1.0, 1.15, 1.05);
    nub.position.set(0, 0.09, -0.08);
    nub.castShadow = true;
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 8),
      patternId === "mitted" ? whiteMat : secondaryMat
    );
    puff.position.set(0, 0.17, -0.11);
    tailPivot.add(nub, puff);
    return tailPivot;
  }

  let curvePoints;
  let radius = 0.058;

  if (breed.tailStyle === "slender") {
    radius = 0.036;
    curvePoints = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.16, -0.24),
      new THREE.Vector3(0, 0.46, -0.34),
      new THREE.Vector3(0, 0.72, -0.2),
    ];
  } else if (breed.tailStyle === "curled-tip") {
    radius = 0.034;
    curvePoints = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.18, -0.22),
      new THREE.Vector3(0, 0.48, -0.28),
      new THREE.Vector3(0, 0.64, -0.12),
      new THREE.Vector3(0, 0.56, -0.02),
    ];
  } else if (breed.tailStyle === "plume" || breed.tailStyle === "bottle-brush") {
    radius = breed.tailStyle === "bottle-brush" ? 0.095 : 0.082;
    curvePoints = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.2, -0.2),
      new THREE.Vector3(0, 0.5, -0.26),
      new THREE.Vector3(0, 0.68, -0.1),
    ];
  } else if (breed.tailStyle === "plush" || breed.tailStyle === "thick-ringed") {
    radius = 0.072;
    curvePoints = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.18, -0.18),
      new THREE.Vector3(0, 0.44, -0.24),
      new THREE.Vector3(0, 0.6, -0.12),
    ];
  } else {
    curvePoints = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.18, -0.18),
      new THREE.Vector3(0, 0.46, -0.23),
      new THREE.Vector3(0, 0.64, -0.09),
    ];
  }

  const tailCurve = new THREE.CatmullRomCurve3(curvePoints);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 18, radius, 10, false), tailBaseMat);
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);

  // Extra fluffy plume puffs for Maine Coon, Ragdoll & Persian!
  if (breed.tailStyle === "plume" || breed.tailStyle === "bottle-brush") {
    for (const t of [0.35, 0.6, 0.85, 0.98]) {
      const pt = tailCurve.getPoint(t);
      const fluff = new THREE.Mesh(
        new THREE.SphereGeometry(radius * (1.18 + t * 0.22), 10, 8),
        t > 0.9 && patternId === "mitted" ? whiteMat : tailBaseMat
      );
      fluff.position.copy(pt);
      fluff.castShadow = true;
      tailPivot.add(fluff);
    }
  } else if (patternId === "mitted" || patternId === "tuxedo") {
    // Cute snowy tail tip!
    const tipPt = tailCurve.getPoint(0.98);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.12, 8, 8), whiteMat);
    tip.position.copy(tipPt);
    tailPivot.add(tip);
  }

  // Crisp tail rings for Bengal / Tabby!
  if ((breed.tailStyle === "thick-ringed" || patternId === "tabby-stripes" || patternId === "spotted") && stripeMat) {
    for (const t of [0.25, 0.48, 0.72, 0.9]) {
      const pt = tailCurve.getPoint(t);
      const tan = tailCurve.getTangent(t);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.98, radius * 0.26, 6, 12), stripeMat);
      ring.position.copy(pt);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan.normalize());
      tailPivot.add(ring);
    }
  }

  return tailPivot;
}

export function createBookCat(catRecord) {
  const traits = catRecord.traits || {};
  const { breed, pattern, coat } = resolveCatAppearance(traits, catRecord.id || catRecord.name);
  const patternId = pattern.id;
  const eyeStyle = EYE_COLORS.find((e) => e.id === traits.eyeId) || EYE_COLORS[0];

  const isSphynx = breed.id === "sphynx";
  const furRoughness = isSphynx ? 0.58 : 0.86;

  const patternTex = createCatPatternTexture(patternId, coat);
  const patternedMat = new THREE.MeshStandardMaterial({
    map: patternTex,
    roughness: furRoughness,
  });
  const primaryMat = new THREE.MeshStandardMaterial({ color: coat.primary, roughness: furRoughness });
  const secondaryMat = new THREE.MeshStandardMaterial({ color: coat.secondary, roughness: furRoughness });
  const stripeMat = new THREE.MeshStandardMaterial({ color: coat.stripes || coat.secondary, roughness: furRoughness + 0.02 });
  const patchMat = new THREE.MeshStandardMaterial({ color: coat.patch || coat.stripes || coat.secondary, roughness: furRoughness + 0.02 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: "#fcfaf5", roughness: furRoughness });
  const noseMat = new THREE.MeshStandardMaterial({ color: coat.nose || "#eb969e", roughness: 0.62 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: isSphynx ? "#f2a7b4" : "#f0b2bc", roughness: 0.76 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: "#191518", roughness: 0.2 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });

  const eyeMatL = new THREE.MeshStandardMaterial({
    color: eyeStyle.color,
    emissive: eyeStyle.color,
    emissiveIntensity: 0.16,
    roughness: 0.24,
  });
  const eyeMatR = traits.oddEye
    ? new THREE.MeshStandardMaterial({ color: "#5cb8ff", emissive: "#3b88cc", emissiveIntensity: 0.16, roughness: 0.24 })
    : eyeMatL;

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const chonk = (traits.chonk || 1.0) * (breed.chonkMult || 1.0);
  const bodyLen = 0.42 * (breed.bodyLength || 1.0);
  const legLen = 0.22 * (breed.legLength || 1.0);
  const torsoY = 0.2 + legLen; // Keeps every breed's paws snugly on the meadow grass!
  const torsoRadius = 0.235 * chonk;

  // Rounded feline torso with rich procedural fur pattern texture!
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(torsoRadius, bodyLen, 12, 16), patternedMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, torsoY, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Chest bib / belly color based on pattern
  const chestMat =
    patternId === "tuxedo" || patternId === "mitted" || patternId === "bicolor" || patternId === "calico"
      ? whiteMat
      : patternId === "colorpoint"
        ? primaryMat
        : secondaryMat;
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.2 * chonk, 14, 12), chestMat);
  chest.position.set(0, torsoY, bodyLen * 0.52);
  bodyGroup.add(chest);

  // Fluffy lion-like mane / neck ruff for Maine Coon, Persian, Ragdoll & American Bobtail!
  if (breed.fluffRuff) {
    const ruffMat = patternId === "tuxedo" || patternId === "mitted" ? whiteMat : secondaryMat;
    const ruffCount = breed.id === "maine-coon" || breed.id === "persian" ? 9 : 6;
    const ruffRadius = 0.2 * chonk;
    for (let i = 0; i < ruffCount; i++) {
      const a = (i / ruffCount) * Math.PI * 2;
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(breed.id === "persian" ? 0.115 : 0.095, 10, 8),
        i % 3 === 0 ? primaryMat : ruffMat
      );
      puff.position.set(
        Math.sin(a) * ruffRadius,
        torsoY + 0.12 + Math.cos(a) * 0.06,
        bodyLen * 0.55 + Math.cos(a) * 0.07
      );
      puff.castShadow = true;
      bodyGroup.add(puff);
    }
    if (breed.id === "persian") {
      // Extra plush cloud haunches for Persian!
      for (const sx of [-0.15, 0.15]) {
        const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.18 * chonk, 10, 8), patternedMat);
        haunch.position.set(sx, torsoY + 0.02, -bodyLen * 0.34);
        bodyGroup.add(haunch);
      }
    }
  }

  // Cute chest locket star for Velvet Star-Locket pattern
  if (patternId === "solid-shimmer") {
    const locket = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), whiteMat);
    locket.scale.set(1.1, 1.2, 0.4);
    locket.position.set(0, torsoY - 0.01, bodyLen * 0.52 + 0.19 * chonk);
    bodyGroup.add(locket);
  }

  // Four animated legs + cute paws (short & stubby for Munchkin, long & sleek for Siamese/Bengal!)
  const legRadius = isSphynx || breed.id === "siamese" ? 0.052 : breed.id === "persian" || breed.id === "british-shorthair" ? 0.074 : 0.064;
  const legGeo = new THREE.CapsuleGeometry(legRadius, legLen, 6, 8);
  const pawGeo = new THREE.SphereGeometry(legRadius * 1.22, 10, 8);
  const legZ = bodyLen * 0.52;
  const legX = 0.135 * Math.max(0.9, chonk * 0.96);
  const legPositions = [
    [-legX, torsoY - 0.08, legZ],
    [legX, torsoY - 0.08, legZ],
    [-legX, torsoY - 0.08, -legZ],
    [legX, torsoY - 0.08, -legZ],
  ];
  const legs = [];
  const legUpperMat =
    patternId === "calico" || patternId === "bicolor"
      ? whiteMat
      : patternId === "spotted" || patternId === "tabby-stripes" || patternId === "tortie"
        ? patternedMat
        : primaryMat;
  const pawMat =
    patternId === "tuxedo" || patternId === "mitted" || patternId === "calico" || patternId === "bicolor"
      ? whiteMat
      : patternId === "colorpoint"
        ? secondaryMat
        : primaryMat;

  for (const [lx, ly, lz] of legPositions) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly, lz);
    const legMesh = new THREE.Mesh(legGeo, legUpperMat);
    legMesh.position.y = -(legLen * 0.55);
    legMesh.castShadow = true;
    const paw = new THREE.Mesh(pawGeo, pawMat);
    paw.scale.set(1, 0.68, 1.24);
    paw.position.set(0, -(legLen + 0.045), 0.025);
    pivot.add(legMesh, paw);
    bodyGroup.add(pivot);
    legs.push(pivot);
  }

  // Expressive Breed-Sculpted Head
  const head = new THREE.Group();
  const neckY = torsoY + 0.15;
  const headY = torsoY + 0.3;
  const headZ = bodyLen * 0.76;
  head.position.set(0, headY, headZ);

  const [hsx, hsy, hsz] = breed.headScale || [1.08, 0.94, 0.96];
  const headMat =
    patternId === "calico" || patternId === "bicolor"
      ? whiteMat
      : patternId === "tortie" || patternId === "tabby-stripes" || patternId === "spotted" || patternId === "marbled"
        ? patternedMat
        : primaryMat;

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.255, 18, 14), headMat);
  skull.scale.set(hsx, hsy, hsz);
  skull.castShadow = true;
  head.add(skull);

  // Plush round cheek fur puffs for Persian, Ragdoll, Maine Coon & British Shorthair
  if (breed.fluffRuff || breed.id === "british-shorthair" || breed.id === "scottish-fold") {
    const cheekFluffMat = patternId === "tuxedo" || patternId === "mitted" || patternId === "calico" ? whiteMat : headMat;
    for (const side of [-1, 1]) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), cheekFluffMat);
      tuft.scale.set(1.15, 0.85, 0.85);
      tuft.position.set(side * 0.185, -0.06, 0.08);
      head.add(tuft);
    }
  }

  // Pattern-specific face markings!
  if (patternId === "colorpoint") {
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 10), secondaryMat);
    mask.scale.set(1.12, 0.9, 0.85);
    mask.position.set(0, -0.02, 0.15 * hsz);
    head.add(mask);
  } else if (patternId === "calico") {
    const patchL = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), new THREE.MeshStandardMaterial({ color: "#e6853c", roughness: furRoughness }));
    patchL.position.set(-0.12, 0.11, 0.06);
    const patchR = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 8), new THREE.MeshStandardMaterial({ color: "#353038", roughness: furRoughness }));
    patchR.position.set(0.13, 0.09, 0.05);
    head.add(patchL, patchR);
  } else if (patternId === "bicolor") {
    const spotMat = coat.primary === "#faf8f4" ? patchMat : primaryMat;
    const eyePatch = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), spotMat);
    eyePatch.position.set(0.11, 0.08, 0.11);
    head.add(eyePatch);
  } else if (patternId === "mitted") {
    // Cute snowshoe white forehead diamond blaze!
    const blaze = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), whiteMat);
    blaze.scale.set(0.7, 1.3, 0.35);
    blaze.position.set(0, 0.075, 0.235 * hsz);
    head.add(blaze);
  } else if (patternId === "tabby-stripes" || patternId === "marbled" || patternId === "spotted") {
    // Classic forehead tabby "M" stripes!
    for (const sx of [-0.045, 0, 0.045]) {
      const mBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.055, 4, 5), stripeMat);
      mBar.position.set(sx, 0.125, 0.215 * hsz);
      mBar.rotation.z = sx * -3.5;
      mBar.rotation.x = -0.35;
      head.add(mBar);
    }
  }

  // Breed-specific 3D Ears!
  for (const side of [-1, 1]) {
    let earMat = primaryMat;
    if (patternId === "colorpoint") earMat = secondaryMat;
    else if (patternId === "calico") earMat = side === -1 ? new THREE.MeshStandardMaterial({ color: "#e6853c", roughness: furRoughness }) : new THREE.MeshStandardMaterial({ color: "#353038", roughness: furRoughness });
    else if (patternId === "bicolor") earMat = side === 1 ? (coat.primary === "#faf8f4" ? patchMat : primaryMat) : whiteMat;

    const ear = buildBreedEar(side, breed, earMat, innerEarMat, stripeMat);
    head.add(ear);
  }

  // Expressive eyes with catchlights (big round owl eyes for Scottish Fold / Sphynx / Persian!)
  const eyeScale = breed.id === "scottish-fold" || breed.id === "sphynx" || breed.id === "persian" ? 1.18 : 1.0;
  const faceZ = (breed.snubFace ? 0.215 : 0.232) * hsz;
  const eyes = [];
  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.1 * hsx * 0.94, 0.025, faceZ);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.052 * eyeScale, 10, 10), side === -1 ? eyeMatL : eyeMatR);
    iris.scale.set(1, 1, 0.58);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.03 * eyeScale, 8, 8), pupilMat);
    pupil.scale.set(0.68, 1.0, 0.5);
    pupil.position.z = 0.024 * eyeScale;
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.014 * eyeScale, 6, 6), catchlightMat);
    shine.position.set(0.016, 0.018, 0.034 * eyeScale);

    eyeGroup.add(iris, pupil, shine);
    head.add(eyeGroup);
    eyes.push(eyeGroup);
  }

  // Nose & muzzle puffs (snub cute button nose for Persian!)
  const nose = new THREE.Mesh(new THREE.SphereGeometry(breed.snubFace ? 0.032 : 0.035, 8, 8), noseMat);
  nose.scale.set(1.25, 0.8, 0.85);
  nose.position.set(0, breed.snubFace ? -0.022 : -0.04, faceZ + (breed.snubFace ? 0.015 : 0.03));
  head.add(nose);

  const muzzleMat =
    patternId === "tuxedo" || patternId === "mitted" || patternId === "calico" || patternId === "bicolor"
      ? whiteMat
      : patternId === "colorpoint"
        ? secondaryMat
        : primaryMat;
  for (const side of [-1, 1]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(breed.snubFace ? 0.072 : 0.06, 8, 8), muzzleMat);
    puff.position.set(side * 0.058, breed.snubFace ? -0.06 : -0.075, faceZ + (breed.snubFace ? -0.005 : 0.0));
    head.add(puff);
  }

  if (!isSphynx) {
    buildWhiskers(head, -0.06, faceZ + 0.005, 0.12 * hsx);
  }
  bodyGroup.add(head);

  // Dynamic equipment slots so Isla can gift & swap hats and collars from the Cat Store!
  const hatSlot = new THREE.Group();
  head.add(hatSlot);
  const collarSlot = new THREE.Group();
  bodyGroup.add(collarSlot);

  // Expressive Breed-Specific 3D Tail!
  const tailPivot = buildBreedTail(breed, patternId, primaryMat, patternedMat, secondaryMat, stripeMat, whiteMat);
  tailPivot.position.set(0, torsoY + 0.06, -(bodyLen * 0.76));
  bodyGroup.add(tailPivot);

  // Soft ground shadow disc
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42 * (breed.scaleMult || 1.0), 16),
    new THREE.MeshBasicMaterial({ color: "#1c3b17", transparent: true, opacity: 0.22, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  const totalScale = (traits.scale || 1.0) * (breed.scaleMult || 1.0);
  bodyGroup.scale.setScalar(totalScale);

  // Floating nameplate above cat (shows name + book title softly)
  const nameTag = createNameTagSprite(catRecord.name, catRecord.bookTitle);
  nameTag.position.set(0, Math.max(1.22, (headY + 0.66) * totalScale), 0.12);
  nameTag.userData = { catId: catRecord.id };
  root.add(nameTag);

  // Generous clickable hit sphere
  const hitBox = new THREE.Mesh(
    new THREE.SphereGeometry(1.05 * Math.max(0.95, totalScale), 12, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.set(0, 0.62 * totalScale, 0.05);
  hitBox.userData = { catId: catRecord.id };
  root.add(hitBox);

  // Home position & autonomous cozy meadow wander state
  const homePos = catRecord.position || { x: 5, z: 5 };
  root.position.set(homePos.x, 0, homePos.z);
  root.rotation.y = Math.atan2(-homePos.x, -homePos.z);

  root.userData = {
    catId: catRecord.id,
    record: catRecord,
    bodyGroup,
    head,
    hatSlot,
    collarSlot,
    neckY,
    baseScale: totalScale,
    nameTagY: Math.max(1.22, (headY + 0.66) * totalScale),
    legs,
    tailPivot,
    eyes,
    nameTag,
    hitBox,
    homeX: homePos.x,
    homeZ: homePos.z,
    targetX: homePos.x,
    targetZ: homePos.z,
    state: "idle",
    stateTimer: 2 + Math.random() * 5,
    walkCycle: Math.random() * 6,
    blinkTimer: 1.5 + Math.random() * 4,
    happyHop: 0,
    spawnScale: 1,
    swaySeed: Math.random() * 10,
  };

  refreshCatEquipment(root, catRecord);
  return root;
}

export function updateNameTag(catMesh, name, bookTitle) {
  const u = catMesh.userData;
  if (u.nameTag) {
    catMesh.remove(u.nameTag);
    u.nameTag.material.map?.dispose();
    u.nameTag.material.dispose();
  }
  const tag = createNameTagSprite(name, bookTitle);
  tag.position.set(0, u.nameTagY || 1.38, 0.12);
  tag.userData = { catId: u.catId };
  catMesh.add(tag);
  u.nameTag = tag;
}

export function animateBookCat(catMesh, elapsed, delta, islaPos, getGroundHeight, pondCallbacks = null, dogInfo = null) {
  const u = catMesh.userData;

  // Smooth arrival pop-in spring
  if (u.spawnScale < 1) {
    u.spawnScale = Math.min(1, u.spawnScale + delta * 2.1);
    const ease = 1 - Math.pow(1 - u.spawnScale, 3);
    const overshoot = ease + Math.sin(ease * Math.PI) * 0.16;
    const baseScale = u.baseScale || u.record?.traits?.scale || 1;
    u.bodyGroup.scale.setScalar(baseScale * overshoot);
  }

  // Check if the goofy meadow dog is nearby -> scramble up the nearest tree to stay safe!
  const dogActive = Boolean(dogInfo?.isThreatActive && dogInfo?.dogPos && dogInfo?.trees?.length);
  if (dogActive && !["fleeToTree", "climbingUp", "inTree"].includes(u.state)) {
    const distDog = Math.hypot(
      dogInfo.dogPos.x - catMesh.position.x,
      dogInfo.dogPos.z - catMesh.position.z
    );
    if (distDog < 9.5) {
      // Find closest perimeter tree
      let bestTree = dogInfo.trees[0];
      let bestDist = Infinity;
      for (const tr of dogInfo.trees) {
        const d = Math.hypot(tr.x - catMesh.position.x, tr.z - catMesh.position.z);
        if (d < bestDist) {
          bestDist = d;
          bestTree = tr;
        }
      }
      u.escapeTree = bestTree;
      u.climbHeight = 0;
      u.state = "fleeToTree";
      u.stateTimer = 18.0;
    }
  }

  // Once Isla chases the dog away or throws the tennis ball, safely climb back down!
  if (!dogActive && (u.state === "inTree" || u.state === "climbingUp")) {
    u.state = "climbingDown";
  } else if (!dogActive && u.state === "fleeToTree") {
    u.state = "walk";
    u.targetX = u.homeX;
    u.targetZ = u.homeZ;
    u.stateTimer = 8.0;
  }

  // Handle tree-climbing safety states
  if (u.state === "fleeToTree" && u.escapeTree) {
    const angleFromTree = Math.atan2(catMesh.position.z - u.escapeTree.z, catMesh.position.x - u.escapeTree.x);
    const tx = u.escapeTree.x + Math.cos(angleFromTree) * (0.52 * u.escapeTree.scale);
    const tz = u.escapeTree.z + Math.sin(angleFromTree) * (0.52 * u.escapeTree.scale);
    const dx = tx - catMesh.position.x;
    const dz = tz - catMesh.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.32) {
      const step = Math.min(dist, delta * 3.85);
      catMesh.position.x += (dx / dist) * step;
      catMesh.position.z += (dz / dist) * step;
      catMesh.position.y = getGroundHeight(catMesh.position.x, catMesh.position.z);
      catMesh.rotation.y = Math.atan2(dx, dz);
      u.walkCycle += delta * 17;
      const sw = Math.sin(u.walkCycle) * 0.65;
      u.legs[0].rotation.x = sw;
      u.legs[3].rotation.x = sw;
      u.legs[1].rotation.x = -sw;
      u.legs[2].rotation.x = -sw;
      u.bodyGroup.position.y = Math.abs(Math.sin(u.walkCycle)) * 0.08;
      u.tailPivot.rotation.z = Math.sin(elapsed * 9) * 0.35;
    } else {
      u.state = "climbingUp";
      u.climbHeight = 0;
    }
    return;
  }

  if (u.state === "climbingUp" && u.escapeTree) {
    const baseGy = getGroundHeight(catMesh.position.x, catMesh.position.z);
    const maxClimb = Math.max(2.1, u.escapeTree.perchY - baseGy);
    u.climbHeight = Math.min(maxClimb, (u.climbHeight || 0) + delta * 3.4);
    catMesh.position.y = baseGy + u.climbHeight;
    u.bodyGroup.rotation.x = -0.85; // Nose angled upward climbing the trunk!
    u.walkCycle += delta * 18;
    const sw = Math.sin(u.walkCycle) * 0.6;
    u.legs[0].rotation.x = sw;
    u.legs[1].rotation.x = -sw;
    u.legs[2].rotation.x = -sw;
    u.legs[3].rotation.x = sw;
    if (u.climbHeight >= maxClimb - 0.02) {
      u.state = "inTree";
      u.bodyGroup.rotation.x = 0;
    }
    return;
  }

  if (u.state === "inTree" && u.escapeTree) {
    const baseGy = getGroundHeight(catMesh.position.x, catMesh.position.z);
    const maxClimb = Math.max(2.1, u.escapeTree.perchY - baseGy);
    catMesh.position.y = baseGy + maxClimb;
    u.bodyGroup.rotation.x = THREE.MathUtils.lerp(u.bodyGroup.rotation.x, 0, Math.min(1, delta * 8));
    // Face outward peeking down safely at the meadow
    catMesh.rotation.y = Math.atan2(-catMesh.position.x, -catMesh.position.z);
    for (const l of u.legs) l.rotation.x = THREE.MathUtils.lerp(l.rotation.x, 0, Math.min(1, delta * 8));
    u.tailPivot.rotation.z = Math.sin(elapsed * 4.5 + u.swaySeed) * 0.3;
    return;
  }

  if (u.state === "climbingDown" && u.escapeTree) {
    const baseGy = getGroundHeight(catMesh.position.x, catMesh.position.z);
    u.climbHeight = Math.max(0, (u.climbHeight || 0) - delta * 2.8);
    catMesh.position.y = baseGy + u.climbHeight;
    u.bodyGroup.rotation.x = 0.6;
    u.walkCycle += delta * 14;
    const sw = Math.sin(u.walkCycle) * 0.45;
    u.legs[0].rotation.x = sw;
    u.legs[1].rotation.x = -sw;
    if (u.climbHeight <= 0.02) {
      u.bodyGroup.rotation.x = 0;
      u.escapeTree = null;
      u.happyHop = 0.75;
      u.state = "walk";
      u.targetX = u.homeX;
      u.targetZ = u.homeZ;
      u.stateTimer = 10.0;
    }
    return;
  }

  u.bodyGroup.rotation.x = THREE.MathUtils.lerp(u.bodyGroup.rotation.x, 0, Math.min(1, delta * 8));

  // Autonomous cozy wander + occasional trips to the Fish Pond to drink or catch fish!
  u.stateTimer -= delta;
  if (u.stateTimer <= 0) {
    if (u.state === "idle") {
      // ~28% chance to stroll over to the Meadow Fish Pond for a drink or to playfully fish!
      if (Math.random() < 0.28) {
        const pondAngle = (Math.random() - 0.5) * Math.PI * 1.45;
        u.targetX = POND_CENTER.x + Math.cos(pondAngle) * (POND_RADIUS + 0.52);
        u.targetZ = POND_CENTER.z + Math.sin(pondAngle) * (POND_RADIUS + 0.52);
        u.state = "walkToPond";
        u.stateTimer = 14.0;
        u.pondAction = Math.random() < 0.52 ? "drink" : "fish";
        u.didCatchFish = false;
      } else {
        // Pick a nearby patch of grass around home
        const a = Math.random() * Math.PI * 2;
        const dist = 0.8 + Math.random() * 1.8;
        const nx = u.homeX + Math.cos(a) * dist;
        const nz = u.homeZ + Math.sin(a) * dist;
        const clearOfDais = Math.hypot(nx, nz) > 4.6;
        const clearOfPond = Math.hypot(nx - POND_CENTER.x, nz - POND_CENTER.z) > POND_RADIUS + 0.65;
        if (clearOfDais && clearOfPond) {
          u.targetX = nx;
          u.targetZ = nz;
          u.state = "walk";
          u.stateTimer = 4.5;
        } else {
          u.stateTimer = 3.0;
        }
      }
    } else if (u.state === "drink" || u.state === "fish") {
      // Head peacefully back toward home patch in the meadow
      u.targetX = u.homeX;
      u.targetZ = u.homeZ;
      u.state = "walk";
      u.stateTimer = 12.0;
    } else {
      u.state = "idle";
      u.stateTimer = 3.5 + Math.random() * 5.0;
    }
  }

  let isMoving = false;
  if (u.state === "walk" || u.state === "walkToPond") {
    const dx = u.targetX - catMesh.position.x;
    const dz = u.targetZ - catMesh.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.18) {
      isMoving = true;
      const moveSpeed = u.state === "walkToPond" ? 1.35 : 0.95;
      const step = Math.min(dist, delta * moveSpeed);
      catMesh.position.x += (dx / dist) * step;
      catMesh.position.z += (dz / dist) * step;
      const targetAngle = Math.atan2(dx, dz);
      let diff = targetAngle - catMesh.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      catMesh.rotation.y += diff * Math.min(1, delta * 4.5);
    } else if (u.state === "walkToPond") {
      u.state = u.pondAction || "drink";
      u.stateTimer = u.state === "drink" ? 4.8 : 4.2;
      u.rippleCooldown = 0.2;
    } else {
      u.state = "idle";
      u.stateTimer = 3.5 + Math.random() * 5;
    }
  }

  // Face inward toward the pond water when drinking or fishing
  if (u.state === "drink" || u.state === "fish") {
    const angleToWater = Math.atan2(POND_CENTER.x - catMesh.position.x, POND_CENTER.z - catMesh.position.z);
    let diff = angleToWater - catMesh.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    catMesh.rotation.y += diff * Math.min(1, delta * 6);

    u.rippleCooldown = (u.rippleCooldown || 0) - delta;
    if (u.rippleCooldown <= 0 && pondCallbacks?.onRipple) {
      u.rippleCooldown = u.state === "drink" ? 0.95 : 0.7;
      const rx = (catMesh.position.x - POND_CENTER.x) * 0.76;
      const rz = (catMesh.position.z - POND_CENTER.z) * 0.76;
      pondCallbacks.onRipple(rx, rz);
    }

    // Playful fish-catch splash halfway through the fishing moment!
    if (u.state === "fish" && !u.didCatchFish && u.stateTimer < 2.0) {
      u.didCatchFish = true;
      u.happyHop = 0.85;
      if (pondCallbacks?.onCatchFish) {
        pondCallbacks.onCatchFish(catMesh);
      }
    }
  }

  // Ground height & happy hop
  let hopY = 0;
  if (u.happyHop > 0) {
    u.happyHop = Math.max(0, u.happyHop - delta * 2.2);
    hopY = Math.sin(u.happyHop * Math.PI) * 0.45;
  }
  const gy = getGroundHeight(catMesh.position.x, catMesh.position.z);
  catMesh.position.y = gy + hopY;

  // Leg gait, drinking lean, or playful fishing paw-bat!
  if (isMoving) {
    u.walkCycle += delta * 9.0;
    const swing = Math.sin(u.walkCycle) * 0.42;
    u.legs[0].rotation.x = swing;
    u.legs[3].rotation.x = swing;
    u.legs[1].rotation.x = -swing;
    u.legs[2].rotation.x = -swing;
    u.bodyGroup.position.y = Math.abs(Math.sin(u.walkCycle)) * 0.04;
    u.head.rotation.x = THREE.MathUtils.lerp(u.head.rotation.x, 0, Math.min(1, delta * 8));
  } else if (u.state === "drink") {
    for (const l of u.legs) l.rotation.x = THREE.MathUtils.lerp(l.rotation.x, 0, Math.min(1, delta * 8));
    u.bodyGroup.position.y = THREE.MathUtils.lerp(u.bodyGroup.position.y, -0.07, Math.min(1, delta * 6));
    u.head.rotation.x = 0.48 + Math.sin(elapsed * 8.5 + u.swaySeed) * 0.14;
  } else if (u.state === "fish") {
    u.legs[0].rotation.x = THREE.MathUtils.lerp(u.legs[0].rotation.x, 0, Math.min(1, delta * 8));
    u.legs[2].rotation.x = THREE.MathUtils.lerp(u.legs[2].rotation.x, 0, Math.min(1, delta * 8));
    u.legs[3].rotation.x = THREE.MathUtils.lerp(u.legs[3].rotation.x, 0, Math.min(1, delta * 8));
    // Playful right front paw batting at the water!
    u.legs[1].rotation.x = -0.85 + Math.sin(elapsed * 10 + u.swaySeed) * 0.45;
    u.bodyGroup.position.y = THREE.MathUtils.lerp(u.bodyGroup.position.y, -0.05, Math.min(1, delta * 6));
    u.head.rotation.x = THREE.MathUtils.lerp(u.head.rotation.x, 0.25, Math.min(1, delta * 6));
  } else {
    for (const l of u.legs) {
      l.rotation.x = THREE.MathUtils.lerp(l.rotation.x, 0, Math.min(1, delta * 8));
    }
    u.bodyGroup.position.y = Math.sin(elapsed * 2.2 + u.swaySeed) * 0.014;
    u.head.rotation.x = THREE.MathUtils.lerp(u.head.rotation.x, 0, Math.min(1, delta * 6));
  }

  // Swishing tail
  u.tailPivot.rotation.z = Math.sin(elapsed * (isMoving || u.state === "fish" ? 5.6 : 2.3) + u.swaySeed) * 0.26;

  // Look curiously at Isla when she walks close (unless drinking/fishing)
  const distToIsla = Math.hypot(islaPos.x - catMesh.position.x, islaPos.z - catMesh.position.z);
  let headYaw = Math.sin(elapsed * 0.9 + u.swaySeed) * 0.2;
  if (u.state === "drink" || u.state === "fish") {
    headYaw = 0;
  } else if (distToIsla < 5.5) {
    const worldAngle = Math.atan2(islaPos.x - catMesh.position.x, islaPos.z - catMesh.position.z);
    let rel = worldAngle - catMesh.rotation.y;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    headYaw = THREE.MathUtils.clamp(rel, -0.85, 0.85);
  }
  u.head.rotation.y = THREE.MathUtils.lerp(u.head.rotation.y, headYaw, Math.min(1, delta * 4));

  // Blinking
  u.blinkTimer -= delta;
  if (u.blinkTimer <= 0) u.blinkTimer = 2.6 + Math.random() * 4;
  const eyeScaleY = u.blinkTimer < 0.13 ? 0.1 : 1;
  for (const e of u.eyes) {
    e.scale.y = THREE.MathUtils.lerp(e.scale.y, eyeScaleY, Math.min(1, delta * 24));
  }

  if (u.nameTag) {
    const targetOp = distToIsla < 10.5 ? 0.96 : 0.62;
    u.nameTag.material.opacity = THREE.MathUtils.lerp(u.nameTag.material.opacity, targetOp, Math.min(1, delta * 5));
  }
}

// Compute a spacious, non-overlapping home position across the 2x larger clearing for the Nth cat
export function computeCatMeadowPosition(existingCats) {
  const goldenAngle = 2.399963229728653;
  for (let idx = existingCats.length; idx < existingCats.length + 240; idx++) {
    const angle = idx * goldenAngle + 0.55;
    const radius = 6.8 + Math.sqrt(idx + 0.6) * 2.8;
    const clampedR = Math.min(radius, 28.5);
    const x = Math.cos(angle) * clampedR;
    const z = Math.sin(angle) * clampedR;

    // Avoid standing on paths, reading bench, sign, Cat Store, Podcast Stations, Reading House, or Fish Pond
    if (Math.abs(x) < 2.6 && z > 3.5 && z < 19.0) continue;
    if (Math.hypot(x - 14.5, z - 13.8) < 2.8) continue;
    if (Math.hypot(x - 19.5, z - 3.0) < 3.6) continue;
    if (Math.hypot(x - 28.5, z - 18.5) < 5.5) continue;
    if (Math.hypot(x + 16.5, z + 15.5) < 3.0) continue;
    if (Math.hypot(x - 16.5, z + 15.0) < 3.0) continue;
    if (Math.hypot(x - POND_CENTER.x, z - POND_CENTER.z) < POND_RADIUS + 1.8) continue;
    if (Math.hypot(x + 4.4, z - 13.8) < 2.8) continue;

    // Comfortable wide spacing between cats
    let tooClose = false;
    for (const c of existingCats) {
      if (c.position && Math.hypot(c.position.x - x, c.position.z - z) < 3.15) {
        tooClose = true;
        break;
      }
    }
    if (!tooClose) {
      return { x: Number(x.toFixed(2)), z: Number(z.toFixed(2)) };
    }
  }
  const fallbackAngle = Math.random() * Math.PI * 2;
  return {
    x: Number((Math.cos(fallbackAngle) * 14).toFixed(2)),
    z: Number((Math.sin(fallbackAngle) * 14).toFixed(2)),
  };
}

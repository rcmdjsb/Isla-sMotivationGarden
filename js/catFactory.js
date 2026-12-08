import * as THREE from "three";
import { COAT_STYLES, EYE_COLORS } from "./readingData.js";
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

  const collarMesh = buildCollarMesh(collar, 0.57, accent);
  if (collarMesh) u.collarSlot.add(collarMesh);
}

export function createBookCat(catRecord) {
  const traits = catRecord.traits || {};
  const coat = COAT_STYLES.find((c) => c.id === traits.coatId) || COAT_STYLES[0];
  const eyeStyle = EYE_COLORS.find((e) => e.id === traits.eyeId) || EYE_COLORS[0];

  const primaryMat = new THREE.MeshStandardMaterial({ color: coat.primary, roughness: 0.86 });
  const secondaryMat = new THREE.MeshStandardMaterial({ color: coat.secondary, roughness: 0.86 });
  const stripeMat = coat.stripes ? new THREE.MeshStandardMaterial({ color: coat.stripes, roughness: 0.88 }) : null;
  const patchMat = coat.patch ? new THREE.MeshStandardMaterial({ color: coat.patch, roughness: 0.88 }) : null;
  const noseMat = new THREE.MeshStandardMaterial({ color: coat.nose || "#eb969e", roughness: 0.65 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: "#f0b2bc", roughness: 0.78 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: "#191518", roughness: 0.2 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });

  const eyeMatL = new THREE.MeshStandardMaterial({
    color: eyeStyle.color,
    emissive: eyeStyle.color,
    emissiveIntensity: 0.14,
    roughness: 0.25,
  });
  const eyeMatR = traits.oddEye
    ? new THREE.MeshStandardMaterial({ color: "#5cb8ff", emissive: "#3b88cc", emissiveIntensity: 0.14, roughness: 0.25 })
    : eyeMatL;

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const chonk = traits.chonk || 1.0;

  // Rounded feline torso (horizontal meadow cat stance!)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24 * chonk, 0.42, 10, 14), primaryMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.42, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Soft chest bib / belly
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.21 * chonk, 14, 12), secondaryMat);
  chest.position.set(0, 0.42, 0.22);
  bodyGroup.add(chest);

  // Coat-specific pattern details
  if (stripeMat) {
    for (let i = -1; i <= 1; i++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.235 * chonk, 0.032, 6, 16, Math.PI * 1.1), stripeMat);
      band.position.set(0, 0.44, i * 0.14);
      band.rotation.z = -Math.PI * 0.05;
      bodyGroup.add(band);
    }
  }
  if (patchMat) {
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.18 * chonk, 10, 10), secondaryMat);
    p1.position.set(0.13, 0.5, -0.08);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.17 * chonk, 10, 10), patchMat);
    p2.position.set(-0.12, 0.48, 0.06);
    bodyGroup.add(p1, p2);
  }

  // Four animated legs + cute paws
  const legGeo = new THREE.CapsuleGeometry(0.065, 0.22, 6, 8);
  const pawGeo = new THREE.SphereGeometry(0.078, 10, 8);
  const legPositions = [
    [-0.14, 0.22, 0.22],
    [0.14, 0.22, 0.22],
    [-0.14, 0.22, -0.22],
    [0.14, 0.22, -0.22],
  ];
  const legs = [];
  const pawMat = coat.id === "tuxedo" || coat.points ? secondaryMat : primaryMat;

  for (const [lx, ly, lz] of legPositions) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly + 0.12, lz);
    const legMesh = new THREE.Mesh(legGeo, primaryMat);
    legMesh.position.y = -0.14;
    legMesh.castShadow = true;
    const paw = new THREE.Mesh(pawGeo, pawMat);
    paw.scale.set(1, 0.7, 1.2);
    paw.position.set(0, -0.27, 0.025);
    pivot.add(legMesh, paw);
    bodyGroup.add(pivot);
    legs.push(pivot);
  }

  // Expressive Head
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0.32);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), primaryMat);
  skull.scale.set(1.08, 0.94, 0.96);
  skull.castShadow = true;
  head.add(skull);

  // Siamese mask or tuxedo cheek muzzle
  if (coat.points) {
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), secondaryMat);
    mask.position.set(0, -0.02, 0.15);
    head.add(mask);
  }

  // Ears
  const earMat = coat.points ? secondaryMat : primaryMat;
  const outerEarGeo = new THREE.ConeGeometry(0.11, 0.22, 4);
  const innerEarGeo = new THREE.ConeGeometry(0.065, 0.14, 4);
  for (const side of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(side * 0.16, 0.22, -0.01);
    ear.rotation.z = -side * 0.26;
    ear.rotation.y = side * 0.2;

    const outer = new THREE.Mesh(outerEarGeo, earMat);
    outer.castShadow = true;
    const inner = new THREE.Mesh(innerEarGeo, innerEarMat);
    inner.position.set(0, -0.015, 0.036);
    ear.add(outer, inner);
    head.add(ear);
  }

  // Eyes with catchlights
  const eyes = [];
  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.1, 0.025, 0.225);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), side === -1 ? eyeMatL : eyeMatR);
    iris.scale.set(1, 1, 0.58);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), pupilMat);
    pupil.scale.set(0.68, 1.0, 0.5);
    pupil.position.z = 0.024;
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), catchlightMat);
    shine.position.set(0.016, 0.018, 0.034);

    eyeGroup.add(iris, pupil, shine);
    head.add(eyeGroup);
    eyes.push(eyeGroup);
  }

  // Nose & muzzle puffs
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), noseMat);
  nose.scale.set(1.25, 0.8, 0.9);
  nose.position.set(0, -0.04, 0.255);
  head.add(nose);

  const muzzleMat = coat.id === "tuxedo" ? secondaryMat : primaryMat;
  for (const side of [-1, 1]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), muzzleMat);
    puff.position.set(side * 0.055, -0.075, 0.225);
    head.add(puff);
  }

  buildWhiskers(head, -0.06, 0.23, 0.12);
  bodyGroup.add(head);

  // Dynamic equipment slots so Isla can gift & swap hats and collars from the Cat Store!
  const hatSlot = new THREE.Group();
  head.add(hatSlot);
  const collarSlot = new THREE.Group();
  bodyGroup.add(collarSlot);

  // Expressive upright curved tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.48, -0.32);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.18, -0.18),
    new THREE.Vector3(0, 0.45, -0.24),
    new THREE.Vector3(0, 0.62, -0.1),
  ]);
  const tailMesh = new THREE.Mesh(
    new THREE.TubeGeometry(tailCurve, 16, 0.058, 8, false),
    coat.points ? secondaryMat : primaryMat
  );
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);
  bodyGroup.add(tailPivot);

  // Soft ground shadow disc
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 16),
    new THREE.MeshBasicMaterial({ color: "#1c3b17", transparent: true, opacity: 0.22, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  // Floating nameplate above cat (shows name + book title softly)
  const nameTag = createNameTagSprite(catRecord.name, catRecord.bookTitle);
  nameTag.position.set(0, 1.38, 0.12);
  nameTag.userData = { catId: catRecord.id };
  root.add(nameTag);

  // Generous clickable hit sphere
  const hitBox = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 12, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.set(0, 0.62, 0.05);
  hitBox.userData = { catId: catRecord.id };
  root.add(hitBox);

  const scale = traits.scale || 1.0;
  bodyGroup.scale.setScalar(scale);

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
  tag.position.set(0, 1.38, 0.12);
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
    const baseScale = u.record?.traits?.scale || 1;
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

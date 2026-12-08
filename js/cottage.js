import * as THREE from "three";
import { hashString } from "./readingData.js";

export const COTTAGE_CENTER = { x: 28.5, z: 18.5 };
export const COTTAGE_ROT_Y = -2.25; // Nestled outside the meadow on the southeast garden lane, facing the clearing

const BOOK_SPINE_COLORS = [
  "#d95763", "#4c89c8", "#e5b44b", "#5aa66c", "#946bc9",
  "#e07b4f", "#3f9c98", "#d6689c", "#6c87d9", "#c95b42",
  "#66a352", "#b878c9",
];

function createCottageSignSprite() {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 104;
  const ctx = canvas.getContext("2d");
  const r = 24;
  ctx.fillStyle = "rgba(255, 250, 238, 0.94)";
  ctx.strokeStyle = "#c96f4b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(r + 12, 12);
  ctx.lineTo(388 - r, 12);
  ctx.quadraticCurveTo(388, 12, 388, 12 + r);
  ctx.lineTo(388, 92 - r);
  ctx.quadraticCurveTo(388, 92, 388 - r, 92);
  ctx.lineTo(r + 12, 92);
  ctx.quadraticCurveTo(12, 92, 12, 92 - r);
  ctx.lineTo(12, 12 + r);
  ctx.quadraticCurveTo(12, 12, r + 12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#5c3322";
  ctx.font = "bold 31px Georgia, serif";
  ctx.fillText("🏡 Isla's Reading House", 200, 50);
  ctx.fillStyle = "#346949";
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("Walk Inside to See Your Bookshelf!", 200, 80);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(2.85, 0.74, 1);
  return sprite;
}

export function getBookSpineColor(bookTitle = "", index = 0) {
  const h = hashString(String(bookTitle || "") + index);
  return BOOK_SPINE_COLORS[h % BOOK_SPINE_COLORS.length];
}

export function buildReadingCottage(scene, getGroundHeight) {
  const root = new THREE.Group();
  const gy = getGroundHeight(COTTAGE_CENTER.x, COTTAGE_CENTER.z);
  root.position.set(COTTAGE_CENTER.x, gy, COTTAGE_CENTER.z);
  root.rotation.y = COTTAGE_ROT_Y;

  const creamWall = new THREE.MeshStandardMaterial({ color: "#faf1df", roughness: 0.88 });
  const innerWall = new THREE.MeshStandardMaterial({ color: "#fff6e3", roughness: 0.9 });
  const timber = new THREE.MeshStandardMaterial({ color: "#7d502e", roughness: 0.9 });
  const darkWood = new THREE.MeshStandardMaterial({ color: "#5c391e", roughness: 0.92 });
  const floorWood = new THREE.MeshStandardMaterial({ color: "#c28e5a", roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#c8644f", roughness: 0.84 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: "#b6b3a8", roughness: 0.92 });
  const windowGlow = new THREE.MeshStandardMaterial({
    color: "#fff4c2",
    emissive: "#ffd57a",
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });

  // Interior dimensions: width 4.8 (X: -2.4..2.4), depth 4.2 (Z: -2.1..2.1), height 2.8
  // Local +Z is the front doorway!

  // 1) Warm wooden floor & stone porch doorstep
  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.14, 4.4), floorWood);
  floor.position.y = 0.07;
  floor.receiveShadow = true;
  floor.castShadow = true;
  root.add(floor);

  const doorstep = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 0.75), stoneMat);
  doorstep.position.set(0, 0.06, 2.45);
  doorstep.receiveShadow = true;
  root.add(doorstep);

  // 2) Permanent back, left, and right walls (stay solid when cutaway reveals interior!)
  const wallH = 2.85;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, wallH, 0.2), creamWall);
  backWall.position.set(0, wallH / 2 + 0.14, -2.05);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);

  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, wallH, 4.2), creamWall);
    sideWall.position.set(sx * 2.35, wallH / 2 + 0.14, 0);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    root.add(sideWall);

    // Side glowing paned window
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.95, 1.05), windowGlow);
    win.position.set(sx * 2.36, 1.65, -0.1);
    root.add(win);

    // Window frame & flowerbox
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 1.2), timber);
    sill.position.set(sx * 2.52, 1.08, -0.1);
    root.add(sill);
  }

  // Timber corner beams
  for (const sx of [-2.38, 2.38]) {
    for (const sz of [-2.08, 2.08]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallH + 0.1, 0.24), timber);
      beam.position.set(sx, wallH / 2 + 0.14, sz);
      beam.castShadow = true;
      root.add(beam);
    }
  }

  // 3) Cutaway exterior group (front wall + pitched roof + chimney — lifts away cleanly when Isla steps inside!)
  const cutawayGroup = new THREE.Group();
  root.add(cutawayGroup);

  // Left & right front wall panels framing an inviting open doorway (width 1.45)
  for (const sx of [-1, 1]) {
    const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(1.65, wallH, 0.2), creamWall);
    frontPanel.position.set(sx * 1.56, wallH / 2 + 0.14, 2.05);
    frontPanel.castShadow = true;
    cutawayGroup.add(frontPanel);

    const frontWin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.24), windowGlow);
    frontWin.position.set(sx * 1.56, 1.68, 2.06);
    cutawayGroup.add(frontWin);
  }

  // Lintel above front door
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.65, 0.22), creamWall);
  lintel.position.set(0, 2.66, 2.05);
  cutawayGroup.add(lintel);

  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.14, 0.28), timber);
  doorFrameTop.position.set(0, 2.32, 2.06);
  cutawayGroup.add(doorFrameTop);

  // Swinging cozy front door (opens gracefully as Isla approaches!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.7, 0.14, 2.06);
  const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.16, 0.1), darkWood);
  doorMesh.position.set(0.68, 1.08, 0);
  doorMesh.castShadow = true;
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 8, 8),
    new THREE.MeshStandardMaterial({ color: "#f2c64b", metalness: 0.7, roughness: 0.25 })
  );
  knob.position.set(1.16, 1.04, 0.08);
  doorPivot.add(doorMesh, knob);
  cutawayGroup.add(doorPivot);

  // Pitched terracotta gable roof
  const roofSlopeGeo = new THREE.BoxGeometry(5.85, 0.16, 3.05);
  const frontSlope = new THREE.Mesh(roofSlopeGeo, roofMat);
  frontSlope.position.set(0, 3.85, 1.15);
  frontSlope.rotation.x = 0.62;
  frontSlope.castShadow = true;
  cutawayGroup.add(frontSlope);

  const backSlope = new THREE.Mesh(roofSlopeGeo, roofMat);
  backSlope.position.set(0, 3.85, -1.15);
  backSlope.rotation.x = -0.62;
  backSlope.castShadow = true;
  cutawayGroup.add(backSlope);

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.22, 0.26), timber);
  ridge.position.set(0, 4.74, 0);
  cutawayGroup.add(ridge);

  // Stone chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.65, 0.75), stoneMat);
  chimney.position.set(-1.55, 4.45, -0.85);
  chimney.castShadow = true;
  cutawayGroup.add(chimney);

  // 4) COZY FURNISHED INTERIOR (Always visible when roof lifts away!)
  // Warm reading rug
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(1.32, 1.35, 0.04, 24),
    new THREE.MeshStandardMaterial({ color: "#c95b74", roughness: 0.94 })
  );
  rug.position.set(0, 0.16, 0.25);
  rug.receiveShadow = true;
  root.add(rug);

  const rugInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.94, 0.045, 24),
    new THREE.MeshStandardMaterial({ color: "#f2d694", roughness: 0.94 })
  );
  rugInner.position.set(0, 0.165, 0.25);
  root.add(rugInner);

  // Cozy reading armchair in the right corner
  const chairGroup = new THREE.Group();
  const chairMat = new THREE.MeshStandardMaterial({ color: "#528a74", roughness: 0.88 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.36, 0.95), chairMat);
  seat.position.y = 0.32;
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.75, 0.22), chairMat);
  chairBack.position.set(0, 0.72, -0.38);
  for (const sx of [-0.46, 0.46]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.92), chairMat);
    arm.position.set(sx, 0.54, 0);
    chairGroup.add(arm);
  }
  chairGroup.add(seat, chairBack);
  chairGroup.position.set(1.45, 0.14, -0.35);
  chairGroup.rotation.y = -0.6;
  root.add(chairGroup);

  // Warm reading floor lamp beside the bookshelf
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.08, 10), darkWood);
  lampBase.position.set(-1.72, 0.18, -1.28);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.85, 8), darkWood);
  lampPole.position.set(-1.72, 1.1, -1.28);
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.38, 12, 1, true),
    new THREE.MeshStandardMaterial({
      color: "#fff0ba",
      emissive: "#ffca66",
      emissiveIntensity: 0.8,
      side: THREE.DoubleSide,
    })
  );
  lampShade.position.set(-1.72, 2.02, -1.28);
  const interiorLight = new THREE.PointLight("#ffd68a", 2.1, 10, 1.5);
  interiorLight.position.set(0, 2.35, -0.2);
  root.add(lampBase, lampPole, lampShade, interiorLight);

  // 5) ISLA'S 3D WOODEN BOOKSHELF AGAINST THE BACK WALL!
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-0.15, 0.14, -1.62);
  root.add(shelfGroup);

  const shelfWidth = 2.65;
  const shelfHeight = 2.35;
  const shelfDepth = 0.52;

  const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(shelfWidth, shelfHeight, 0.08), darkWood);
  shelfBack.position.set(0, shelfHeight / 2, -shelfDepth / 2 + 0.04);
  shelfGroup.add(shelfBack);

  for (const sx of [-shelfWidth / 2 + 0.06, shelfWidth / 2 - 0.06]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.12, shelfHeight, shelfDepth), timber);
    side.position.set(sx, shelfHeight / 2, 0);
    side.castShadow = true;
    shelfGroup.add(side);
  }

  // 5 horizontal wooden planks creating 4 spacious shelves for Isla's books!
  const shelfLevelsY = [0.1, 0.64, 1.18, 1.72, 2.28];
  for (const sy of shelfLevelsY) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(shelfWidth, 0.08, shelfDepth), timber);
    plank.position.set(0, sy, 0);
    plank.receiveShadow = true;
    shelfGroup.add(plank);
  }

  // Dynamic container for all 3D books Isla has read!
  const booksContainer = new THREE.Group();
  shelfGroup.add(booksContainer);

  // Clickable bookshelf hitbox (opens Isla's interactive visual Bookshelf modal!)
  const bookshelfHitBox = new THREE.Mesh(
    new THREE.BoxGeometry(shelfWidth + 0.4, shelfHeight + 0.3, 1.0),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  bookshelfHitBox.position.set(0, shelfHeight / 2, 0.15);
  bookshelfHitBox.userData = { isBookshelf: true };
  shelfGroup.add(bookshelfHitBox);

  // Exterior nameplate above the cottage roof
  const nameTag = createCottageSignSprite();
  nameTag.position.set(0, 5.45, 0.3);
  nameTag.userData = { isCottage: true };
  root.add(nameTag);

  // Exterior clickable cottage hitbox (active when Isla is outside; clicking walks her inside or opens bookshelf!)
  const exteriorHitBox = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 4.0, 4.5),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  exteriorHitBox.position.set(0, 2.0, 0);
  exteriorHitBox.userData = { isCottage: true };
  root.add(exteriorHitBox);

  // Compute world-space solid colliders for the back, left, and right walls (leaving the front doorway OPEN!)
  const wallColliders = [];
  const addLocalCollider = (lx, lz, r) => {
    const v = new THREE.Vector3(lx, 0, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), COTTAGE_ROT_Y);
    wallColliders.push({ x: COTTAGE_CENTER.x + v.x, z: COTTAGE_CENTER.z + v.z, r });
  };
  // Back wall colliders
  for (const lx of [-2.0, -1.0, 0, 1.0, 2.0]) addLocalCollider(lx, -2.05, 0.52);
  // Left & right wall colliders
  for (const lz of [-1.2, -0.3, 0.6, 1.5]) {
    addLocalCollider(-2.35, lz, 0.45);
    addLocalCollider(2.35, lz, 0.45);
  }
  // Front wall flanks (leaving doorway lx in -0.7..+0.7 wide open so Isla can walk right inside!)
  addLocalCollider(-1.85, 2.05, 0.48);
  addLocalCollider(1.85, 2.05, 0.48);

  scene.add(root);

  // Helper to convert a world XZ point into cottage-local XZ coordinates
  function worldToLocal(wx, wz) {
    const dx = wx - COTTAGE_CENTER.x;
    const dz = wz - COTTAGE_CENTER.z;
    const cos = Math.cos(-COTTAGE_ROT_Y);
    const sin = Math.sin(-COTTAGE_ROT_Y);
    return {
      x: dx * cos - dz * sin,
      z: dx * sin + dz * cos,
    };
  }

  function localToWorld(lx, lz) {
    const cos = Math.cos(COTTAGE_ROT_Y);
    const sin = Math.sin(COTTAGE_ROT_Y);
    return {
      x: COTTAGE_CENTER.x + (lx * cos - lz * sin),
      z: COTTAGE_CENTER.z + (lx * sin + lz * cos),
    };
  }

  const doorwayOutsideWorld = localToWorld(0, 3.15);
  const insideCenterWorld = localToWorld(0, 0.35);

  return {
    root,
    cutawayGroup,
    doorPivot,
    booksContainer,
    bookshelfHitBox,
    exteriorHitBox,
    nameTag,
    wallColliders,
    interiorLight,
    doorwayOutsideWorld,
    insideCenterWorld,
    isInside: false,

    // Rebuild 3D books standing neatly on the 4 wooden shelves whenever Isla adds/edits/removes a book!
    syncBooks(catsList) {
      while (booksContainer.children.length > 0) {
        const child = booksContainer.children[0];
        booksContainer.remove(child);
      }

      const maxPerShelf = 14;
      const shelfYs = [1.76, 1.22, 0.68, 0.14]; // Fill from top eye-level shelf downward!

      catsList.forEach((cat, idx) => {
        const shelfIdx = Math.floor(idx / maxPerShelf);
        if (shelfIdx >= shelfYs.length) return;
        const posOnShelf = idx % maxPerShelf;

        const h = hashString((cat.bookTitle || "") + idx);
        const bookH = 0.34 + (h % 9) * 0.014;
        const bookW = 0.115 + (h % 4) * 0.015;
        const bookD = 0.34;
        const color = getBookSpineColor(cat.bookTitle, idx);

        const bookGroup = new THREE.Group();
        const cover = new THREE.Mesh(
          new THREE.BoxGeometry(bookW, bookH, bookD),
          new THREE.MeshStandardMaterial({ color, roughness: 0.68 })
        );
        cover.castShadow = true;
        bookGroup.add(cover);

        // Cream paper page edge & tiny gold spine stripe
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(bookW + 0.005, 0.032, 0.02),
          new THREE.MeshStandardMaterial({ color: "#f5d77f", metalness: 0.45, roughness: 0.35 })
        );
        stripe.position.set(0, bookH * 0.24, bookD / 2 + 0.004);
        bookGroup.add(stripe);

        const x = -1.12 + posOnShelf * 0.168;
        const y = shelfYs[shelfIdx] + bookH / 2;
        bookGroup.position.set(x, y, 0.02);
        // Slight charming tilt on the last book of each shelf
        if (posOnShelf === (catsList.length - 1) % maxPerShelf && posOnShelf > 0 && posOnShelf < maxPerShelf - 1) {
          bookGroup.rotation.z = -0.06;
        }
        booksContainer.add(bookGroup);
      });
    },

    update(islaPos, delta) {
      const local = worldToLocal(islaPos.x, islaPos.z);
      const nearDoor = Math.abs(local.x) < 1.8 && local.z > 0.6 && local.z < 4.2;
      const inside = Math.abs(local.x) < 2.25 && local.z > -1.95 && local.z < 2.05;
      this.isInside = inside;

      // Smoothly swing door open as Isla approaches or walks inside
      const targetDoorRot = nearDoor || inside ? -1.85 : 0;
      doorPivot.rotation.y = THREE.MathUtils.lerp(doorPivot.rotation.y, targetDoorRot, Math.min(1, delta * 7));

      // Cutaway roof & front facade smoothly when Isla steps inside so she sees her 3D bookshelf!
      cutawayGroup.visible = !inside;
      nameTag.visible = !inside;
      // Disable exterior box when inside so clicks hit the 3D bookshelf directly!
      exteriorHitBox.visible = false;
      return { inside, nearDoor };
    },
  };
}

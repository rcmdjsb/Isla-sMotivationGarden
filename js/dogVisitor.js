import * as THREE from "three";

// Goofy, bouncy Golden Meadow Pup that randomly visits to chase Isla's cats—
// Isla can shoo/chase him away OR throw a bouncing neon-green tennis ball that he zooms after!

function createTennisBallMesh() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#c8f53b";
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(32, 32, 22, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(96, 32, 22, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 14, 12),
    new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.68,
      emissive: "#85b518",
      emissiveIntensity: 0.18,
    })
  );
  ball.castShadow = true;
  return ball;
}

function createDogLabelSprite() {
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  const r = 22;
  ctx.fillStyle = "rgba(255, 245, 225, 0.94)";
  ctx.strokeStyle = "#e07b39";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(r + 10, 10);
  ctx.lineTo(350 - r, 10);
  ctx.quadraticCurveTo(350, 10, 350, 10 + r);
  ctx.lineTo(350, 86 - r);
  ctx.quadraticCurveTo(350, 86, 350 - r, 86);
  ctx.lineTo(r + 10, 86);
  ctx.quadraticCurveTo(10, 86, 10, 86 - r);
  ctx.lineTo(10, 10 + r);
  ctx.quadraticCurveTo(10, 10, r + 10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#8a3e14";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("🐶 Goofy Pup!", 180, 44);
  ctx.fillStyle = "#366345";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("Chase Away or Throw Ball (T)!", 180, 74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(2.4, 0.64, 1);
  return sprite;
}

function buildGoofyDogMesh() {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const goldMat = new THREE.MeshStandardMaterial({ color: "#e3a64b", roughness: 0.85 });
  const lightGold = new THREE.MeshStandardMaterial({ color: "#f7d99c", roughness: 0.85 });
  const earBrown = new THREE.MeshStandardMaterial({ color: "#b8762d", roughness: 0.88 });
  const bandanaMat = new THREE.MeshStandardMaterial({ color: "#d94f5c", roughness: 0.78 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#211c1a", roughness: 0.35 });
  const tongueMat = new THREE.MeshStandardMaterial({ color: "#ff7a98", roughness: 0.65 });

  // Bouncy dog torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.62, 10, 14), goldMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.58, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), lightGold);
  chest.position.set(0, 0.56, 0.3);
  bodyGroup.add(chest);

  // Red bandana collar
  const bandana = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.055, 8, 18), bandanaMat);
  bandana.rotation.x = Math.PI / 2;
  bandana.position.set(0, 0.72, 0.34);
  bodyGroup.add(bandana);

  // 4 animated legs
  const legGeo = new THREE.CapsuleGeometry(0.085, 0.3, 6, 8);
  const legSpecs = [
    [-0.19, 0.38, 0.32],
    [0.19, 0.38, 0.32],
    [-0.19, 0.38, -0.32],
    [0.19, 0.38, -0.32],
  ];
  const legs = [];
  for (const [lx, ly, lz] of legSpecs) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly, lz);
    const m = new THREE.Mesh(legGeo, goldMat);
    m.position.y = -0.18;
    m.castShadow = true;
    pivot.add(m);
    bodyGroup.add(pivot);
    legs.push(pivot);
  }

  // Goofy happy head
  const head = new THREE.Group();
  head.position.set(0, 0.96, 0.48);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), goldMat);
  skull.castShadow = true;
  head.add(skull);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.3), lightGold);
  snout.position.set(0, -0.05, 0.28);
  snout.castShadow = true;
  head.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), darkMat);
  nose.position.set(0, 0.0, 0.44);
  head.add(nose);

  const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.09, 6, 8), tongueMat);
  tongue.position.set(0, -0.15, 0.34);
  tongue.rotation.x = 0.4;
  head.add(tongue);

  // Tennis ball slot right inside the pup's mouth when he catches it!
  const mouthBall = createTennisBallMesh();
  mouthBall.scale.setScalar(0.85);
  mouthBall.position.set(0, -0.08, 0.44);
  mouthBall.visible = false;
  head.add(mouthBall);

  // Floppy bouncing ears!
  const ears = [];
  for (const s of [-1, 1]) {
    const earPivot = new THREE.Group();
    earPivot.position.set(s * 0.27, 0.12, -0.02);
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.22, 6, 8), earBrown);
    ear.position.y = -0.14;
    ear.rotation.z = s * 0.24;
    ear.castShadow = true;
    earPivot.add(ear);
    head.add(earPivot);
    ears.push(earPivot);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), darkMat);
    eye.position.set(s * 0.11, 0.08, 0.25);
    head.add(eye);
  }

  bodyGroup.add(head);

  // Rapidly wagging fluffy tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.68, -0.45);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.36, 6, 8), lightGold);
  tail.position.set(0, 0.18, -0.1);
  tail.rotation.x = -0.65;
  tail.castShadow = true;
  tailPivot.add(tail);
  bodyGroup.add(tailPivot);

  const label = createDogLabelSprite();
  label.position.set(0, 1.85, 0.1);
  root.add(label);

  root.userData = {
    bodyGroup,
    head,
    legs,
    ears,
    tailPivot,
    mouthBall,
    label,
    gallopCycle: 0,
  };
  return root;
}

export function createDogAndBallController(scene, getGroundHeight, callbacks) {
  const dog = buildGoofyDogMesh();
  dog.visible = false;
  scene.add(dog);

  // Active thrown tennis balls in flight/rolling
  const activeBalls = [];

  // State machine: "hidden" | "chasingCat" | "chasingBall" | "fleeing"
  const state = {
    mode: "hidden",
    nextVisitTimer: 34 + Math.random() * 24, // First playful visit after ~34-58s
    visitTimer: 0,
    targetCatId: null,
    targetBall: null,
    exitPoint: new THREE.Vector3(26, 0, -24),
    barkTimer: 0,
  };

  function pickOuterSpawnPoint() {
    const angles = [-2.4, -1.0, 0.85, 2.35];
    const a = angles[Math.floor(Math.random() * angles.length)] + (Math.random() - 0.5) * 0.4;
    const r = 25;
    return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
  }

  function startVisit(catMeshesMap) {
    if (state.mode !== "hidden") return;
    const spawn = pickOuterSpawnPoint();
    dog.position.set(spawn.x, getGroundHeight(spawn.x, spawn.z), spawn.z);
    dog.visible = true;
    dog.userData.mouthBall.visible = false;
    state.mode = "chasingCat";
    state.visitTimer = 26;
    state.targetBall = null;
    state.barkTimer = 0.4;

    // Pick a cat to playfully chase (if any exist!)
    const catIds = Array.from(catMeshesMap.keys());
    state.targetCatId = catIds.length > 0 ? catIds[Math.floor(Math.random() * catIds.length)] : null;
    state.exitPoint = pickOuterSpawnPoint();

    callbacks.onDogArrive?.();
  }

  function throwTennisBall(islaPos, islaYaw) {
    const ball = createTennisBallMesh();
    const dirX = Math.sin(islaYaw);
    const dirZ = Math.cos(islaYaw);

    ball.position.set(islaPos.x + dirX * 0.55, islaPos.y + 1.15, islaPos.z + dirZ * 0.55);
    scene.add(ball);

    const record = {
      mesh: ball,
      vx: dirX * 11.5,
      vy: 5.8,
      vz: dirZ * 11.5,
      age: 0,
      maxAge: 14,
      caught: false,
    };
    activeBalls.push(record);

    // If the goofy pup is currently visiting, he IMMEDIATELY chases the tennis ball!
    if (state.mode === "chasingCat" || state.mode === "chasingBall") {
      state.mode = "chasingBall";
      state.targetBall = record;
      callbacks.onDogSpotBall?.();
    }

    return record;
  }

  function scareDogAway(reason = "chased") {
    if (state.mode === "hidden" || state.mode === "fleeing") return;
    state.mode = "fleeing";
    state.targetBall = null;
    state.targetCatId = null;

    // Run straight away from Isla toward the outer hills
    const angleAway = Math.atan2(dog.position.z - callbacks.getIslaPos().z, dog.position.x - callbacks.getIslaPos().x);
    state.exitPoint = new THREE.Vector3(Math.cos(angleAway) * 28, 0, Math.sin(angleAway) * 28);
    callbacks.onDogShooed?.(reason);
  }

  function update(elapsed, delta, islaPos, catMeshesMap, anyDialogOpen) {
    // 1) Update all thrown bouncing tennis balls!
    for (let i = activeBalls.length - 1; i >= 0; i--) {
      const b = activeBalls[i];
      b.age += delta;
      if (b.caught || b.age >= b.maxAge) {
        scene.remove(b.mesh);
        b.mesh.material.dispose();
        activeBalls.splice(i, 1);
        continue;
      }

      b.vy -= 18.0 * delta;
      b.mesh.position.x += b.vx * delta;
      b.mesh.position.y += b.vy * delta;
      b.mesh.position.z += b.vz * delta;
      b.mesh.rotation.x += delta * 7;
      b.mesh.rotation.z += delta * 5;

      const gy = getGroundHeight(b.mesh.position.x, b.mesh.position.z) + 0.18;
      if (b.mesh.position.y <= gy) {
        b.mesh.position.y = gy;
        if (Math.abs(b.vy) > 1.1) {
          b.vy = -b.vy * 0.56;
        } else {
          b.vy = 0;
        }
        b.vx *= Math.pow(0.18, delta);
        b.vz *= Math.pow(0.18, delta);
      }
    }

    // 2) Random dog visit timer (only starts when Isla has cats & no dialog is open!)
    if (state.mode === "hidden") {
      if (!anyDialogOpen && catMeshesMap.size > 0) {
        state.nextVisitTimer -= delta;
        if (state.nextVisitTimer <= 0) {
          startVisit(catMeshesMap);
        }
      }
      return;
    }

    // 3) Dog active movement & behaviors
    const u = dog.userData;
    state.visitTimer -= delta;
    state.barkTimer -= delta;
    if (state.barkTimer <= 0 && (state.mode === "chasingCat" || state.mode === "chasingBall")) {
      state.barkTimer = 3.8 + Math.random() * 2.5;
      callbacks.onDogBark?.(state.mode === "chasingBall");
    }

    // Check if Isla ran right up to chase the dog away!
    const distToIsla = Math.hypot(islaPos.x - dog.position.x, islaPos.z - dog.position.z);
    if (state.mode === "chasingCat" && distToIsla < 3.4) {
      scareDogAway("chased");
    }

    let goalX = state.exitPoint.x;
    let goalZ = state.exitPoint.z;
    let moveSpeed = 4.6;

    if (state.mode === "chasingCat") {
      if (state.visitTimer <= 0) {
        state.mode = "fleeing";
      } else {
        // Chase a cat that is still on the ground (or playfully circle near the trees!)
        let targetMesh = state.targetCatId ? catMeshesMap.get(state.targetCatId) : null;
        if (!targetMesh || targetMesh.userData.state === "inTree") {
          // Pick another ground cat if available, else bounce around the meadow
          const groundCats = Array.from(catMeshesMap.values()).filter((m) => m.userData.state !== "inTree");
          if (groundCats.length > 0) {
            targetMesh = groundCats[0];
            state.targetCatId = targetMesh.userData.catId;
          }
        }
        if (targetMesh) {
          goalX = targetMesh.position.x;
          goalZ = targetMesh.position.z;
        } else {
          // All cats are safe up in trees! Goofy pup trots playfully around the center until Isla shoos him or throws a ball!
          goalX = Math.cos(elapsed * 0.7) * 7.5;
          goalZ = Math.sin(elapsed * 0.7) * 7.5;
        }
        moveSpeed = 3.95;
      }
    } else if (state.mode === "chasingBall") {
      if (state.targetBall && !state.targetBall.caught) {
        goalX = state.targetBall.mesh.position.x;
        goalZ = state.targetBall.mesh.position.z;
        moveSpeed = 6.4;
        const distBall = Math.hypot(goalX - dog.position.x, goalZ - dog.position.z);
        if (distBall < 0.95) {
          // Pup caught the tennis ball!! Bounds happily off into the hills with his prize!
          state.targetBall.caught = true;
          u.mouthBall.visible = true;
          scareDogAway("ball");
        }
      } else {
        scareDogAway("ball");
      }
    } else if (state.mode === "fleeing") {
      moveSpeed = 6.8;
      if (Math.hypot(dog.position.x, dog.position.z) > 26) {
        dog.visible = false;
        state.mode = "hidden";
        state.nextVisitTimer = 48 + Math.random() * 35;
        return;
      }
    }

    const dx = goalX - dog.position.x;
    const dz = goalZ - dog.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.2) {
      const step = Math.min(dist, moveSpeed * delta);
      dog.position.x += (dx / dist) * step;
      dog.position.z += (dz / dist) * step;
      const targetAngle = Math.atan2(dx, dz);
      let diff = targetAngle - dog.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      dog.rotation.y += diff * Math.min(1, delta * 7.5);
    }

    dog.position.y = getGroundHeight(dog.position.x, dog.position.z);

    // Playful bounding gallop animation!
    u.gallopCycle += delta * (moveSpeed * 2.6);
    const swing = Math.sin(u.gallopCycle) * 0.65;
    u.legs[0].rotation.x = swing;
    u.legs[1].rotation.x = swing * 0.9;
    u.legs[2].rotation.x = -swing;
    u.legs[3].rotation.x = -swing * 0.9;
    u.bodyGroup.position.y = Math.abs(Math.sin(u.gallopCycle)) * 0.14;
    u.bodyGroup.rotation.x = Math.cos(u.gallopCycle) * 0.08;
    u.ears.forEach((e, i) => {
      e.rotation.z = (i === 0 ? -1 : 1) * (0.2 + Math.abs(Math.sin(u.gallopCycle)) * 0.32);
    });
    u.tailPivot.rotation.z = Math.sin(elapsed * 14) * 0.45;
  }

  return {
    dog,
    getMode: () => state.mode,
    isThreatActive: () => state.mode === "chasingCat",
    getDogPosition: () => (dog.visible ? dog.position : null),
    throwTennisBall,
    triggerVisitNow: startVisit,
    update,
  };
}

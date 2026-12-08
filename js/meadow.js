import * as THREE from "three";

// Height function: spacious 2x walkable central meadow (r <= 36) + flat lakeside terrace (pond)
// + flat cottage terrace (Reading House outside the meadow), surrounded by rolling hills!
export function getGroundHeight(x, z) {
  const distPond = Math.hypot(x + 33.5, z - 2.5);
  const distHouse = Math.hypot(x - 28.5, z - 18.5);
  const r = Math.hypot(x, z);
  if (r <= 36 || distPond <= 9.5 || distHouse <= 8.5) return 0;

  const meadowT = Math.min(1, Math.max(0, (r - 36) / 34));
  const pondT = Math.min(1, Math.max(0, (distPond - 9.5) / 14));
  const houseT = Math.min(1, Math.max(0, (distHouse - 8.5) / 14));
  const t = Math.min(meadowT, pondT, houseT);
  const smooth = t * t * (3 - 2 * t);
  const hills =
    Math.sin(x * 0.055) * Math.cos(z * 0.05) * 3.0 +
    Math.sin(x * 0.03 + z * 0.035) * 2.4 +
    Math.cos(r * 0.08) * 1.1 +
    3.0;
  return smooth * Math.max(0.25, hills);
}

function createMeadowTexture() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  // Warm sunlit meadow base
  ctx.fillStyle = "#76b85a";
  ctx.fillRect(0, 0, size, size);

  // Soft painterly patches of clover, sunbeams, and mossy greens
  const patches = [
    { color: "rgba(136, 198, 92, 0.32)", count: 240, minR: 16, maxR: 65 },
    { color: "rgba(92, 158, 72, 0.28)", count: 220, minR: 18, maxR: 70 },
    { color: "rgba(166, 212, 108, 0.22)", count: 160, minR: 12, maxR: 48 },
    { color: "rgba(74, 134, 62, 0.20)", count: 120, minR: 20, maxR: 80 },
  ];

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (const p of patches) {
    ctx.fillStyle = p.color;
    for (let i = 0; i < p.count; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = p.minR + rand() * (p.maxR - p.minR);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle grass blade strokes
  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const h = 4 + rand() * 8;
    ctx.strokeStyle = rand() > 0.5 ? "rgba(182, 224, 120, 0.25)" : "rgba(62, 120, 50, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 4, y - h);
    ctx.stroke();
  }

  // Tiny scattered clover & wildflower specks
  const speckColors = ["#fff9d8", "#ffd4e2", "#e5d4ff", "#ffe57f"];
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = speckColors[Math.floor(rand() * speckColors.length)];
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, 1.4 + rand() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyDome() {
  const geo = new THREE.SphereGeometry(210, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color("#68b5e8") },
      midColor: { value: new THREE.Color("#b8e2f5") },
      horizonColor: { value: new THREE.Color("#fff3d6") },
      bottomColor: { value: new THREE.Color("#9ad086") },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        vec3 col;
        if (h < 0.0) {
          col = mix(horizonColor, bottomColor, clamp(-h * 3.0, 0.0, 1.0));
        } else if (h < 0.25) {
          col = mix(horizonColor, midColor, smoothstep(0.0, 0.25, h));
        } else {
          col = mix(midColor, topColor, smoothstep(0.25, 0.85, h));
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

function createWoodenSign() {
  const group = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({ color: "#8a5a36", roughness: 0.9 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: "#653e22", roughness: 0.92 });

  // Posts
  const postGeo = new THREE.CylinderGeometry(0.11, 0.14, 2.35, 10);
  const leftPost = new THREE.Mesh(postGeo, woodMat);
  leftPost.position.set(-1.15, 1.15, 0);
  leftPost.castShadow = true;
  leftPost.receiveShadow = true;
  group.add(leftPost);

  const rightPost = new THREE.Mesh(postGeo, woodMat);
  rightPost.position.set(1.15, 1.15, 0);
  rightPost.castShadow = true;
  rightPost.receiveShadow = true;
  group.add(rightPost);

  // Clean pitched wooden gable roof over the sign
  const roofPlankGeo = new THREE.BoxGeometry(2.85, 0.1, 0.62);
  const frontRoof = new THREE.Mesh(roofPlankGeo, darkWoodMat);
  frontRoof.position.set(0, 2.38, 0.22);
  frontRoof.rotation.x = 0.42;
  frontRoof.castShadow = true;
  group.add(frontRoof);

  const backRoof = new THREE.Mesh(roofPlankGeo, darkWoodMat);
  backRoof.position.set(0, 2.38, -0.22);
  backRoof.rotation.x = -0.42;
  backRoof.castShadow = true;
  group.add(backRoof);

  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.11, 0.12), darkWoodMat);
  ridgeBeam.position.set(0, 2.52, 0);
  group.add(ridgeBeam);

  // Hand-painted sign board canvas
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#f4e2c2";
  ctx.fillRect(0, 0, 512, 256);

  // Wood grain border
  ctx.strokeStyle = "#8a5a36";
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 494, 238);

  ctx.strokeStyle = "#cfa56b";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 208);

  // Cute decorative pawprints & stars
  ctx.fillStyle = "#c9854c";
  ctx.font = "28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("✿  🐾  ✿", 256, 68);

  ctx.fillStyle = "#4b2e19";
  ctx.font = "bold 50px Georgia, serif";
  ctx.fillText("Isla's", 256, 130);

  ctx.fillStyle = "#2f6b47";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText("Cat Clearing", 256, 184);

  ctx.fillStyle = "#8c6139";
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillText("A Meadow of Stories", 256, 218);

  const signTex = new THREE.CanvasTexture(canvas);
  signTex.colorSpace = THREE.SRGBColorSpace;

  const boardGeo = new THREE.BoxGeometry(2.55, 1.25, 0.14);
  const boardMats = [
    woodMat,
    woodMat,
    woodMat,
    woodMat,
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.78 }),
    woodMat,
  ];
  const board = new THREE.Mesh(boardGeo, boardMats);
  board.position.set(0, 1.55, 0);
  board.castShadow = true;
  board.receiveShadow = true;
  group.add(board);

  // Little flower cluster at sign base
  const flowerColors = ["#ff8cb3", "#ffe169", "#c8a2ff"];
  for (let i = 0; i < 6; i++) {
    const f = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({ color: flowerColors[i % 3], roughness: 0.7 })
    );
    f.position.set(-1.3 + i * 0.52, 0.12, 0.25 + (i % 2) * 0.12);
    group.add(f);
  }

  return group;
}

function createCentralSanctuary() {
  const group = new THREE.Group();

  // Mossy stone dais
  const stoneMat = new THREE.MeshStandardMaterial({ color: "#d6cfc0", roughness: 0.92 });
  const mossMat = new THREE.MeshStandardMaterial({ color: "#6ba353", roughness: 0.95 });

  const dais = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.6, 0.28, 32), stoneMat);
  dais.position.y = 0.14;
  dais.receiveShadow = true;
  dais.castShadow = true;
  group.add(dais);

  // Outer decorative border stones
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32 + (i % 3) * 0.05, 0),
      i % 4 === 0 ? mossMat : stoneMat
    );
    stone.scale.set(1.2, 0.55, 0.9);
    stone.position.set(Math.cos(angle) * 3.45, 0.13, Math.sin(angle) * 3.45);
    stone.rotation.y = angle;
    stone.receiveShadow = true;
    stone.castShadow = true;
    group.add(stone);
  }

  // Woven storybook circular rug
  const rugCanvas = document.createElement("canvas");
  rugCanvas.width = 256;
  rugCanvas.height = 256;
  const ctx = rugCanvas.getContext("2d");
  ctx.fillStyle = "#b85c68";
  ctx.fillRect(0, 0, 256, 256);
  const rings = [
    { r: 120, color: "#e5be6b" },
    { r: 108, color: "#9c4755" },
    { r: 86, color: "#f2dfbc" },
    { r: 74, color: "#557d64" },
    { r: 52, color: "#e8c474" },
    { r: 42, color: "#b55664" },
  ];
  for (const ring of rings) {
    ctx.beginPath();
    ctx.arc(128, 128, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.color;
    ctx.fill();
  }
  const rugTex = new THREE.CanvasTexture(rugCanvas);
  rugTex.colorSpace = THREE.SRGBColorSpace;
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.15, 0.06, 32),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 })
  );
  rug.position.y = 0.31;
  rug.receiveShadow = true;
  group.add(rug);

  // Cozy blossom arbor arch curving behind Momma Cat
  const archGroup = new THREE.Group();
  const vineWoodMat = new THREE.MeshStandardMaterial({ color: "#7b5233", roughness: 0.9 });
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.65, 0.2, -1.35),
    new THREE.Vector3(-2.55, 2.5, -1.45),
    new THREE.Vector3(-1.4, 4.15, -1.5),
    new THREE.Vector3(0, 4.55, -1.5),
    new THREE.Vector3(1.4, 4.15, -1.5),
    new THREE.Vector3(2.55, 2.5, -1.45),
    new THREE.Vector3(2.65, 0.2, -1.35),
  ]);
  const archTube = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 36, 0.14, 10, false), vineWoodMat);
  archTube.castShadow = true;
  archGroup.add(archTube);

  // Blossoms and foliage clusters along the arch
  const leafMat = new THREE.MeshStandardMaterial({ color: "#5da657", roughness: 0.85 });
  const blossomMats = [
    new THREE.MeshStandardMaterial({ color: "#ffb7cf", roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: "#ffd8e6", roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: "#fff3c4", roughness: 0.7 }),
  ];

  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const pt = archCurve.getPoint(t);
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + (i % 3) * 0.06, 0), leafMat);
    leaf.position.copy(pt).add(new THREE.Vector3(Math.sin(i * 2.1) * 0.22, Math.cos(i * 1.7) * 0.18, Math.sin(i) * 0.2));
    leaf.castShadow = true;
    archGroup.add(leaf);

    if (i % 2 === 0 && t > 0.08 && t < 0.92) {
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.16 + (i % 2) * 0.05, 8, 8),
        blossomMats[i % blossomMats.length]
      );
      bloom.position.copy(pt).add(new THREE.Vector3(Math.cos(i * 3) * 0.24, Math.sin(i * 2) * 0.2, 0.2));
      archGroup.add(bloom);
    }
  }
  group.add(archGroup);

  // Two warm glowing meadow lanterns flanking the dais entrance
  const lanternLights = [];
  for (const side of [-1, 1]) {
    const lantern = new THREE.Group();
    lantern.position.set(side * 2.75, 0, 2.05);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.0, 8), vineWoodMat);
    pole.position.y = 1.0;
    pole.castShadow = true;
    lantern.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 0.07), vineWoodMat);
    arm.position.set(-side * 0.22, 1.92, 0);
    lantern.add(arm);

    const glowBulb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.19, 1),
      new THREE.MeshStandardMaterial({
        color: "#fff2b2",
        emissive: "#ffbe55",
        emissiveIntensity: 1.5,
        roughness: 0.3,
      })
    );
    glowBulb.position.set(-side * 0.42, 1.66, 0);
    lantern.add(glowBulb);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 6), vineWoodMat);
    cap.position.set(-side * 0.42, 1.84, 0);
    lantern.add(cap);

    const light = new THREE.PointLight("#ffd082", 1.8, 9, 1.6);
    light.position.set(-side * 0.42, 1.62, 0);
    lantern.add(light);
    lanternLights.push(light);

    group.add(lantern);
  }

  // Stepping stone path leading from the entrance toward Momma Cat
  const pathPoints = [
    [0, 4.6], [0.3, 6.2], [-0.2, 7.8], [0.2, 9.4], [-0.2, 11.0], [0.15, 12.6], [-0.1, 14.2], [0.2, 15.8], [0, 17.5],
  ];
  // Winding meadow footpath leading west all the way out to the Lakeside Fish Pond & Auntie Juniper
  const pondPathPoints = [
    [-5.5, 1.4], [-8.2, 1.8], [-11.0, 1.5], [-13.8, 2.0], [-16.6, 1.8], [-19.4, 2.2], [-22.2, 2.0], [-24.8, 2.3],
  ];
  // Winding garden path leading southeast out to Isla's Reading House
  const housePathPoints = [
    [4.5, 6.2], [7.2, 8.0], [10.0, 9.8], [13.0, 11.4], [16.2, 12.8], [19.4, 14.2], [22.4, 15.6],
  ];
  for (let i = 0; i < pathPoints.length; i++) {
    const [px, pz] = pathPoints[i];
    const stepStone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58 + (i % 2) * 0.1, 0.65, 0.1, 10),
      stoneMat
    );
    stepStone.scale.set(1.1, 1, 0.78);
    stepStone.rotation.y = (i * 0.7) % Math.PI;
    stepStone.position.set(px, 0.04, pz);
    stepStone.receiveShadow = true;
    group.add(stepStone);
  }
  for (const trail of [pondPathPoints, housePathPoints]) {
    for (let i = 0; i < trail.length; i++) {
      const [px, pz] = trail[i];
      const stepStone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52 + (i % 2) * 0.08, 0.6, 0.09, 10),
        stoneMat
      );
      stepStone.scale.set(1.15, 1, 0.8);
      stepStone.rotation.y = (i * 0.6) % Math.PI;
      stepStone.position.set(px, 0.04, pz);
      stepStone.receiveShadow = true;
      group.add(stepStone);
    }
  }

  return { group, lanternLights };
}

function createStorybookTree(type = "oak", scale = 1) {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    color: type === "blossom" ? "#754c3b" : "#7c5234",
    roughness: 0.94,
  });

  if (type === "pine") {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 2.2, 8), trunkMat);
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    const pineMat = new THREE.MeshStandardMaterial({ color: "#3d7a4c", roughness: 0.88 });
    const layers = [
      { y: 2.3, r: 1.8, h: 2.3 },
      { y: 3.6, r: 1.4, h: 2.1 },
      { y: 4.8, r: 0.95, h: 1.8 },
    ];
    for (const l of layers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(l.r, l.h, 8), pineMat);
      cone.position.y = l.y;
      cone.castShadow = true;
      cone.receiveShadow = true;
      tree.add(cone);
    }
  } else {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 2.7, 9), trunkMat);
    trunk.position.y = 1.35;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    const palette =
      type === "blossom"
        ? ["#ffb3ca", "#ffc9da", "#ff9ebb"]
        : type === "golden"
          ? ["#91c45c", "#a8cf68", "#7db34f"]
          : ["#5aa152", "#6db55c", "#4b8c47"];

    const puffs = [
      [0, 3.6, 0, 1.55],
      [-1.0, 3.1, 0.5, 1.1],
      [1.05, 3.15, -0.35, 1.15],
      [0.2, 3.25, 0.95, 1.05],
      [-0.4, 3.3, -0.95, 1.05],
      [0.15, 4.45, 0.1, 1.05],
    ];
    puffs.forEach(([px, py, pz, pr], idx) => {
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(pr, 1),
        new THREE.MeshStandardMaterial({ color: palette[idx % palette.length], roughness: 0.85 })
      );
      puff.position.set(px, py, pz);
      puff.castShadow = true;
      puff.receiveShadow = true;
      tree.add(puff);
    });
  }

  tree.scale.setScalar(scale);
  return tree;
}

function createCatStoreBooth() {
  const booth = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: "#9c683d", roughness: 0.88 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: "#6d4426", roughness: 0.9 });
  const counterTopMat = new THREE.MeshStandardMaterial({ color: "#e8cfab", roughness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#f2c144", metalness: 0.65, roughness: 0.28 });

  // Main wooden counter
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.05, 1.25), woodMat);
  counter.position.set(0, 0.525, 0);
  counter.castShadow = true;
  counter.receiveShadow = true;
  booth.add(counter);

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 1.42), counterTopMat);
  counterTop.position.set(0, 1.08, 0.04);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  booth.add(counterTop);

  // Corner posts supporting the striped awning
  const postGeo = new THREE.CylinderGeometry(0.08, 0.09, 2.55, 8);
  for (const sx of [-1.28, 1.28]) {
    for (const sz of [-0.52, 0.52]) {
      const post = new THREE.Mesh(postGeo, darkWoodMat);
      post.position.set(sx, 1.28, sz);
      post.castShadow = true;
      booth.add(post);
    }
  }

  // Striped rose & cream storybook market awning
  const stripeColors = ["#d95d7a", "#fff7e8"];
  for (let i = 0; i < 7; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.09, 1.75),
      new THREE.MeshStandardMaterial({ color: stripeColors[i % 2], roughness: 0.78 })
    );
    stripe.position.set(-1.35 + i * 0.45, 2.66, 0.14);
    stripe.rotation.x = 0.22;
    stripe.castShadow = true;
    booth.add(stripe);
  }

  // Painted Cat Store wooden fascia sign
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff4dc";
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = "#8a5a36";
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.textAlign = "center";
  ctx.fillStyle = "#b84461";
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText("🛍️ Cat Store", 256, 66);
  ctx.fillStyle = "#4c6f52";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("Hats • Collars • Special Treats", 256, 102);

  const signTex = new THREE.CanvasTexture(canvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const fascia = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.62, 0.1),
    [
      darkWoodMat,
      darkWoodMat,
      darkWoodMat,
      darkWoodMat,
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.75 }),
      darkWoodMat,
    ]
  );
  fascia.position.set(0, 2.28, 0.6);
  fascia.castShadow = true;
  booth.add(fascia);

  // Cute display items on the counter: tiny crown, wizard hat, and salmon treat jars!
  const miniCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.16, 8), goldMat);
  miniCrown.position.set(-0.85, 1.22, 0.2);
  booth.add(miniCrown);

  const miniHatCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.34, 10),
    new THREE.MeshStandardMaterial({ color: "#6b5bc2", roughness: 0.75 })
  );
  miniHatCone.position.set(-0.22, 1.32, 0.16);
  booth.add(miniHatCone);

  const jarColors = ["#ff9a6c", "#74d4a8", "#ffd46b"];
  jarColors.forEach((col, i) => {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.26, 10),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
    );
    jar.position.set(0.45 + i * 0.3, 1.27, 0.16);
    booth.add(jar);
  });

  // Warm cozy shop lantern
  const shopLight = new THREE.PointLight("#ffd68a", 1.4, 8, 1.6);
  shopLight.position.set(0, 2.15, 0.85);
  booth.add(shopLight);

  // Floating clickable nameplate
  const badgeCanvas = document.createElement("canvas");
  badgeCanvas.width = 384;
  badgeCanvas.height = 104;
  const bctx = badgeCanvas.getContext("2d");
  const r = 24;
  bctx.fillStyle = "rgba(255, 248, 235, 0.94)";
  bctx.strokeStyle = "#d95d7a";
  bctx.lineWidth = 5;
  bctx.beginPath();
  bctx.moveTo(r + 12, 12);
  bctx.lineTo(372 - r, 12);
  bctx.quadraticCurveTo(372, 12, 372, 12 + r);
  bctx.lineTo(372, 92 - r);
  bctx.quadraticCurveTo(372, 92, 372 - r, 92);
  bctx.lineTo(r + 12, 92);
  bctx.quadraticCurveTo(12, 92, 12, 92 - r);
  bctx.lineTo(12, 12 + r);
  bctx.quadraticCurveTo(12, 12, r + 12, 12);
  bctx.closePath();
  bctx.fill();
  bctx.stroke();
  bctx.textAlign = "center";
  bctx.fillStyle = "#9e314e";
  bctx.font = "bold 34px Georgia, serif";
  bctx.fillText("🛍️ Cat Store", 192, 50);
  bctx.fillStyle = "#345c3c";
  bctx.font = "bold 22px Georgia, serif";
  bctx.fillText("Click to Spend Paw Points!", 192, 80);

  const badgeTex = new THREE.CanvasTexture(badgeCanvas);
  badgeTex.colorSpace = THREE.SRGBColorSpace;
  const nameTag = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthWrite: false })
  );
  nameTag.scale.set(2.3, 0.64, 1);
  nameTag.position.set(0, 3.4, 0.2);
  nameTag.userData = { isCatStore: true };
  booth.add(nameTag);

  // Generous clickable hit box
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 2.9, 1.9),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.set(0, 1.45, 0.1);
  hitBox.userData = { isCatStore: true };
  booth.add(hitBox);

  booth.userData = { hitBox, nameTag, shopLight };
  return booth;
}

function createReadingBench() {
  const bench = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: "#98663d", roughness: 0.88 });
  const darkWood = new THREE.MeshStandardMaterial({ color: "#684225", roughness: 0.9 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.72), woodMat);
  seat.position.y = 0.62;
  seat.castShadow = true;
  seat.receiveShadow = true;
  bench.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.52, 0.1), woodMat);
  back.position.set(0, 1.06, -0.32);
  back.rotation.x = -0.12;
  back.castShadow = true;
  bench.add(back);

  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-0.26, 0.26]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.62, 0.12), darkWood);
      leg.position.set(sx, 0.31, sz);
      leg.castShadow = true;
      bench.add(leg);
    }
  }

  // Cute stack of storybooks resting on the bench!
  const bookColors = ["#d95763", "#4c89c8", "#e5b84b"];
  bookColors.forEach((col, i) => {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.42 - i * 0.03, 0.09, 0.3),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 })
    );
    book.position.set(0.65, 0.735 + i * 0.092, 0.02);
    book.rotation.y = (i - 1) * 0.18;
    book.castShadow = true;
    bench.add(book);
  });

  return bench;
}

function createMushroomCluster(x, z) {
  const g = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: "#f6ebd9", roughness: 0.85 });
  const capMat = new THREE.MeshStandardMaterial({ color: "#dd5252", roughness: 0.75 });
  const spotMat = new THREE.MeshStandardMaterial({ color: "#fff8eb", roughness: 0.7 });

  const sizes = [
    [0, 0, 1.0],
    [0.24, 0.14, 0.68],
    [-0.2, 0.18, 0.55],
  ];
  for (const [dx, dz, s] of sizes) {
    const m = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.24, 7), stemMat);
    stem.position.y = 0.12;
    m.add(stem);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
    cap.position.y = 0.2;
    cap.castShadow = true;
    m.add(cap);

    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), spotMat);
    dot.position.set(0.07, 0.32, 0.05);
    m.add(dot);

    m.position.set(dx, 0, dz);
    m.scale.setScalar(s);
    g.add(m);
  }
  g.position.set(x, getGroundHeight(x, z), z);
  return g;
}

function createWildflowers() {
  const group = new THREE.Group();
  const colors = ["#fffdf2", "#ffd95e", "#ff9ec4", "#b89bff", "#89d4ff", "#ffa86e"];
  const stemMat = new THREE.MeshStandardMaterial({ color: "#4e9447", roughness: 0.9 });
  const centerMat = new THREE.MeshStandardMaterial({ color: "#ffd24d", roughness: 0.7 });

  let seed = 4242;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const stemGeo = new THREE.CylinderGeometry(0.015, 0.02, 0.28, 5);
  const bloomGeo = new THREE.DodecahedronGeometry(0.095, 0);
  const centerGeo = new THREE.SphereGeometry(0.045, 6, 6);

  const bloomMats = colors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 }));

  // Scatter 260 lush wildflower clusters spaciously across the 2x larger meadow
  for (let i = 0; i < 260; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 5.5 + Math.pow(rand(), 0.75) * 42;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    // Keep the stepping-stone paths, outer Lakeside Fish Pond, and outer Reading House clear
    if (Math.abs(x) < 2.2 && z > 3.2 && z < 19.0) continue;
    if (Math.hypot(x + 33.5, z - 2.5) < 7.2) continue;
    if (Math.hypot(x - 28.5, z - 18.5) < 5.5) continue;

    const y = getGroundHeight(x, z);
    const cluster = new THREE.Group();
    const count = 2 + Math.floor(rand() * 3);
    const matIdx = Math.floor(rand() * bloomMats.length);

    for (let j = 0; j < count; j++) {
      const fx = (rand() - 0.5) * 0.45;
      const fz = (rand() - 0.5) * 0.45;
      const hScale = 0.75 + rand() * 0.6;

      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.set(fx, 0.14 * hScale, fz);
      stem.scale.y = hScale;
      cluster.add(stem);

      const bloom = new THREE.Mesh(bloomGeo, bloomMats[matIdx]);
      bloom.scale.set(1.2, 0.55, 1.2);
      bloom.position.set(fx, 0.28 * hScale, fz);
      cluster.add(bloom);

      if (matIdx === 0) {
        const c = new THREE.Mesh(centerGeo, centerMat);
        c.position.set(fx, 0.31 * hScale, fz);
        cluster.add(c);
      }
    }

    cluster.position.set(x, y, z);
    cluster.userData.swayOffset = rand() * Math.PI * 2;
    group.add(cluster);
  }

  return group;
}

function createCelestialBodies() {
  const group = new THREE.Group();

  // Glowing Sun orb + warm halo
  const sunGroup = new THREE.Group();
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(3.4, 20, 16),
    new THREE.MeshBasicMaterial({ color: "#fff5cc", fog: false })
  );
  const sunCanvas = document.createElement("canvas");
  sunCanvas.width = 128;
  sunCanvas.height = 128;
  const sctx = sunCanvas.getContext("2d");
  const sgrad = sctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  sgrad.addColorStop(0, "rgba(255, 245, 195, 0.95)");
  sgrad.addColorStop(0.4, "rgba(255, 215, 130, 0.45)");
  sgrad.addColorStop(1, "rgba(255, 190, 90, 0)");
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 128, 128);
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(sunCanvas),
      transparent: true,
      depthWrite: false,
      fog: false,
    })
  );
  sunHalo.scale.set(20, 20, 1);
  sunGroup.add(sunMesh, sunHalo);
  group.add(sunGroup);

  // Glowing Moon orb + soft silver-blue moonbeam halo
  const moonGroup = new THREE.Group();
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.7, 20, 16),
    new THREE.MeshBasicMaterial({ color: "#f6f2e2", fog: false })
  );
  const moonCanvas = document.createElement("canvas");
  moonCanvas.width = 128;
  moonCanvas.height = 128;
  const mctx = moonCanvas.getContext("2d");
  const mgrad = mctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  mgrad.addColorStop(0, "rgba(240, 245, 255, 0.9)");
  mgrad.addColorStop(0.45, "rgba(180, 205, 255, 0.35)");
  mgrad.addColorStop(1, "rgba(140, 175, 255, 0)");
  mctx.fillStyle = mgrad;
  mctx.fillRect(0, 0, 128, 128);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(moonCanvas),
      transparent: true,
      depthWrite: false,
      fog: false,
    })
  );
  moonHalo.scale.set(16, 16, 1);
  moonGroup.add(moonMesh, moonHalo);
  group.add(moonGroup);

  return { group, sunGroup, moonGroup, sunMesh, sunHalo };
}

function createClouds() {
  const group = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.95,
    emissive: "#fff5e4",
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.95,
  });

  const positions = [
    [-48, 32, -56, 1.8],
    [28, 35, -62, 2.0],
    [62, 30, -18, 1.6],
    [-58, 34, 22, 1.7],
    [8, 38, 48, 1.9],
    [-28, 31, 58, 1.5],
  ];

  for (const [x, y, z, s] of positions) {
    const cloud = new THREE.Group();
    const spheres = [
      [0, 0, 0, 2.2],
      [-1.8, -0.3, 0.3, 1.6],
      [1.9, -0.25, -0.2, 1.7],
      [0.5, 0.65, 0.2, 1.5],
      [-0.7, 0.45, -0.4, 1.4],
    ];
    for (const [cx, cy, cz, r] of spheres) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      puff.position.set(cx, cy, cz);
      cloud.add(puff);
    }
    cloud.position.set(x, y, z);
    cloud.scale.setScalar(s);
    cloud.userData.speed = 0.25 + Math.random() * 0.25;
    group.add(cloud);
  }

  return group;
}

function createButterflies() {
  const butterflies = [];
  const palette = ["#ffd166", "#ff99c8", "#8ecae6", "#cdb4db", "#ffe699"];

  for (let i = 0; i < 9; i++) {
    const b = new THREE.Group();
    const wingMat = new THREE.MeshStandardMaterial({
      color: palette[i % palette.length],
      side: THREE.DoubleSide,
      roughness: 0.4,
      emissive: palette[i % palette.length],
      emissiveIntensity: 0.18,
    });

    const wingGeo = new THREE.CircleGeometry(0.13, 6);
    const leftPivot = new THREE.Group();
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.x = -0.11;
    leftWing.rotation.x = -Math.PI / 2;
    leftPivot.add(leftWing);

    const rightPivot = new THREE.Group();
    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.x = 0.11;
    rightWing.rotation.x = -Math.PI / 2;
    rightPivot.add(rightWing);

    b.add(leftPivot, rightPivot);
    const orbitRadius = 6.5 + (i % 5) * 5.2;
    const centerAngle = (i / 9) * Math.PI * 2;
    b.userData = {
      leftPivot,
      rightPivot,
      orbitRadius,
      centerAngle,
      speed: 0.28 + (i % 3) * 0.12,
      phase: i * 1.4,
      height: 1.15 + (i % 4) * 0.35,
    };
    butterflies.push(b);
  }
  return butterflies;
}

function createPollenMotes() {
  const count = 200;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = 2.0 + Math.random() * 40;
    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = 0.5 + Math.random() * 5.2;
    positions[i * 3 + 2] = Math.sin(angle) * r;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  // Soft glowing circular mote texture (no square pixels!)
  const moteCanvas = document.createElement("canvas");
  moteCanvas.width = 64;
  moteCanvas.height = 64;
  const mctx = moteCanvas.getContext("2d");
  const grad = mctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(255, 250, 200, 1)");
  grad.addColorStop(0.45, "rgba(255, 238, 150, 0.75)");
  grad.addColorStop(1, "rgba(255, 238, 150, 0)");
  mctx.fillStyle = grad;
  mctx.fillRect(0, 0, 64, 64);
  const moteTex = new THREE.CanvasTexture(moteCanvas);
  moteTex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.PointsMaterial({
    map: moteTex,
    color: "#fff8c8",
    size: 0.28,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  return points;
}

// Walkable storybook explorer avatar representing Isla — fully customizable!
export function createIslaAvatar(initialConfig = {}) {
  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: initialConfig.skin || "#f6cfb0", roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: initialConfig.hairColor || "#69422b", roughness: 0.85 });
  const dressMat = new THREE.MeshStandardMaterial({ color: initialConfig.outfitColor || "#528a74", roughness: 0.8 });
  const sweaterMat = new THREE.MeshStandardMaterial({ color: "#f2e3c6", roughness: 0.82 });
  const bootMat = new THREE.MeshStandardMaterial({ color: "#6e462d", roughness: 0.85 });
  const satchelMat = new THREE.MeshStandardMaterial({ color: initialConfig.satchelColor || "#c95b5b", roughness: 0.78 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: "#282220", roughness: 0.3 });

  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.12, 0.42, 0);
  const legGeo = new THREE.CapsuleGeometry(0.065, 0.24, 6, 8);
  const lLegMesh = new THREE.Mesh(legGeo, sweaterMat);
  lLegMesh.position.y = -0.18;
  lLegMesh.castShadow = true;
  const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.2), bootMat);
  lBoot.position.set(0, -0.34, 0.03);
  leftLeg.add(lLegMesh, lBoot);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.12, 0.42, 0);
  const rLegMesh = new THREE.Mesh(legGeo, sweaterMat);
  rLegMesh.position.y = -0.18;
  rLegMesh.castShadow = true;
  const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.2), bootMat);
  rBoot.position.set(0, -0.34, 0.03);
  rightLeg.add(rLegMesh, rBoot);
  bodyPivot.add(rightLeg);

  // Cozy meadow tunic / dress
  const torso = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.68, 14), dressMat);
  torso.position.y = 0.72;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Little book satchel on her hip
  const satchel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.24), satchelMat);
  satchel.position.set(0.27, 0.58, 0.02);
  satchel.rotation.z = -0.15;
  satchel.castShadow = true;
  bodyPivot.add(satchel);

  // Arms
  const armGeo = new THREE.CapsuleGeometry(0.055, 0.24, 6, 8);
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24, 0.94, 0);
  const lArmMesh = new THREE.Mesh(armGeo, sweaterMat);
  lArmMesh.position.y = -0.15;
  lArmMesh.rotation.z = 0.2;
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.24, 0.94, 0);
  const rArmMesh = new THREE.Mesh(armGeo, sweaterMat);
  rArmMesh.position.y = -0.15;
  rArmMesh.rotation.z = -0.2;
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);
  bodyPivot.add(rightArm);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 1.24, 0);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 14), skinMat);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Dynamic hair style slot & head accessory slot!
  const hairSlot = new THREE.Group();
  head.add(hairSlot);
  const headAccSlot = new THREE.Group();
  head.add(headAccSlot);

  // Eyes (facing +Z local forward)
  for (const sx of [-0.085, 0.085]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
    eye.position.set(sx, 0.01, 0.225);
    head.add(eye);
  }

  bodyPivot.add(head);

  // Soft shadow disc under feet
  const shadowRing = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 20),
    new THREE.MeshBasicMaterial({ color: "#1d3d18", transparent: true, opacity: 0.22, depthWrite: false })
  );
  shadowRing.rotation.x = -Math.PI / 2;
  shadowRing.position.y = 0.02;
  group.add(shadowRing);

  group.userData = {
    bodyPivot,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    head,
    hairSlot,
    headAccSlot,
    materials: { skinMat, hairMat, dressMat, satchelMat },
    walkCycle: 0,
  };

  updateIslaAppearance(group, initialConfig);
  return group;
}

export function updateIslaAppearance(islaGroup, cfg = {}) {
  const u = islaGroup.userData;
  if (!u || !u.materials) return;

  if (cfg.skin) u.materials.skinMat.color.set(cfg.skin);
  if (cfg.hairColor) u.materials.hairMat.color.set(cfg.hairColor);
  if (cfg.outfitColor) u.materials.dressMat.color.set(cfg.outfitColor);
  if (cfg.satchelColor) u.materials.satchelMat.color.set(cfg.satchelColor);

  const hairMat = u.materials.hairMat;
  const hairStyle = cfg.hairStyle || "bob";
  const headAcc = cfg.headAccessory || "daisy";

  // Rebuild hairstyle cleanly
  while (u.hairSlot.children.length > 0) u.hairSlot.remove(u.hairSlot.children[0]);

  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.272, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairTop.position.y = 0.02;
  hairTop.castShadow = true;
  u.hairSlot.add(hairTop);

  if (hairStyle === "bob") {
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), hairMat);
    hairBack.position.set(0, -0.05, -0.12);
    u.hairSlot.add(hairBack);
  } else if (hairStyle === "pigtails") {
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), hairMat);
    back.position.set(0, -0.03, -0.12);
    u.hairSlot.add(back);
    for (const s of [-1, 1]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), hairMat);
      puff.position.set(s * 0.28, 0.06, -0.05);
      puff.castShadow = true;
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.16, 6, 8), hairMat);
      tail.position.set(s * 0.31, -0.09, -0.06);
      tail.rotation.z = s * 0.18;
      u.hairSlot.add(puff, tail);
    }
  } else if (hairStyle === "ponytail") {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), hairMat);
    bun.position.set(0, 0.14, -0.24);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 8), hairMat);
    tail.position.set(0, -0.04, -0.3);
    tail.rotation.x = 0.28;
    tail.castShadow = true;
    u.hairSlot.add(bun, tail);
  } else if (hairStyle === "long") {
    const mane = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.34, 8, 12), hairMat);
    mane.position.set(0, -0.18, -0.13);
    mane.castShadow = true;
    u.hairSlot.add(mane);
  }

  // Rebuild head accessory cleanly
  while (u.headAccSlot.children.length > 0) u.headAccSlot.remove(u.headAccSlot.children[0]);

  if (headAcc === "daisy") {
    const clip = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 8, 8),
      new THREE.MeshStandardMaterial({ color: "#ffe36e", roughness: 0.6 })
    );
    clip.position.set(0.2, 0.14, 0.12);
    u.headAccSlot.add(clip);
  } else if (headAcc === "cat-ears") {
    const bandMat = new THREE.MeshStandardMaterial({ color: "#382c36", roughness: 0.65 });
    const innerMat = new THREE.MeshStandardMaterial({ color: "#ff9ec4", roughness: 0.65 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.02, 8, 20, Math.PI), bandMat);
    band.position.y = 0.05;
    u.headAccSlot.add(band);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 4), bandMat);
      ear.position.set(s * 0.16, 0.32, 0.02);
      ear.rotation.z = -s * 0.24;
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.11, 4), innerMat);
      inner.position.set(s * 0.16, 0.31, 0.052);
      inner.rotation.z = -s * 0.24;
      u.headAccSlot.add(ear, inner);
    }
  } else if (headAcc === "flower-crown") {
    const cols = ["#fffef5", "#ffd966", "#ffa6c9", "#cbb2ff", "#98d8ff"];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 8, 8),
        new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.65 })
      );
      fl.position.set(Math.cos(a) * 0.24, 0.21, Math.sin(a) * 0.24);
      u.headAccSlot.add(fl);
    }
  } else if (headAcc === "sunhat") {
    const strawMat = new THREE.MeshStandardMaterial({ color: "#e8c67e", roughness: 0.85 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: "#d95d7a", roughness: 0.72 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.03, 18), strawMat);
    brim.position.y = 0.24;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 14), strawMat);
    crown.position.y = 0.33;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.022, 8, 18), ribbonMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = 0.28;
    u.headAccSlot.add(brim, crown, rib);
  } else if (headAcc === "tiara") {
    const goldMat = new THREE.MeshStandardMaterial({ color: "#f5c84c", metalness: 0.72, roughness: 0.24 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 8, 18, Math.PI), goldMat);
    band.rotation.x = -0.3;
    band.position.set(0, 0.21, 0.08);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), goldMat);
    star.position.set(0, 0.31, 0.16);
    u.headAccSlot.add(band, star);
  }
}

export function buildMeadow(scene) {
  // Sky dome
  const sky = createSkyDome();
  scene.add(sky);

  // Ground mesh 2x larger (260x260) with gentle surrounding hills far out on the horizon
  const groundGeo = new THREE.PlaneGeometry(260, 260, 128, 128);
  groundGeo.rotateX(-Math.PI / 2);
  const pos = groundGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, getGroundHeight(x, z));
  }
  groundGeo.computeVertexNormals();

  const groundMat = new THREE.MeshStandardMaterial({
    map: createMeadowTexture(),
    roughness: 0.96,
    metalness: 0.0,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  ground.name = "meadow-ground";
  scene.add(ground);

  // Central sanctuary dais + arch + lanterns + stepping stones
  const sanctuary = createCentralSanctuary();
  scene.add(sanctuary.group);

  // Collect solid 2D obstacle colliders { x, z, r } so Isla walks smoothly around trees, sign, bench, store & rocks!
  const obstacles = [
    // Entrance wooden sign (two posts + wide board)
    { x: -4.4, z: 13.8, r: 1.45 },
    { x: -5.35, z: 14.15, r: 0.65 },
    { x: -3.45, z: 13.45, r: 0.65 },
    // Reading bench
    { x: 14.5, z: 13.8, r: 1.38 },
    // Cat Store booth
    { x: 19.5, z: 3.0, r: 1.9 },
    // Two sanctuary lantern poles
    { x: -2.75, z: 2.05, r: 0.45 },
    { x: 2.75, z: 2.05, r: 0.45 },
  ];

  // Entrance sign ("Isla's Cat Clearing") spaciously placed beside the entry path
  const sign = createWoodenSign();
  sign.position.set(-4.4, 0, 13.8);
  sign.rotation.y = 0.34;
  scene.add(sign);

  // Cozy reading bench along the garden lane toward Isla's Reading House
  const bench = createReadingBench();
  bench.position.set(14.5, 0, 13.8);
  bench.rotation.y = -0.82;
  scene.add(bench);

  // Cozy Meadow Cat Store Boutique spaced generously to the east
  const catStore = createCatStoreBooth();
  catStore.position.set(19.5, 0, 3.0);
  catStore.rotation.y = -1.35;
  scene.add(catStore);

  // Wide perimeter trees ringing the 2x larger meadow, lakeside pond bank, and outer Reading House
  const treeSpecs = [
    [-26, -24, "blossom", 1.35],
    [-34, -14, "oak", 1.4],
    [-42, -5, "blossom", 1.45],
    [-43, 8, "oak", 1.4],
    [-36, 16, "pine", 1.35],
    [-24, 26, "blossom", 1.3],
    [-12, 34, "golden", 1.35],
    [12, 34, "blossom", 1.3],
    [24, 30, "oak", 1.35],
    [36, 26, "blossom", 1.4],
    [38, 12, "pine", 1.4],
    [36, -4, "oak", 1.45],
    [32, -18, "blossom", 1.35],
    [24, -28, "golden", 1.4],
    [12, -34, "pine", 1.45],
    [0, -37, "oak", 1.5],
    [-12, -34, "pine", 1.45],
    [-22, -30, "golden", 1.35],
    // A few scenic inner-edge accent trees (great for cats to climb!) spaced generously apart
    [-18, 16, "blossom", 1.2],
    [-22, -12, "pine", 1.25],
    [22, -14, "blossom", 1.25],
    [25, 8, "golden", 1.2],
    [-12, -24, "oak", 1.25],
    [13, -24, "pine", 1.25],
  ];

  const treePositions = [];
  for (const [tx, tz, type, sc] of treeSpecs) {
    const t = createStorybookTree(type, sc);
    const ty = getGroundHeight(tx, tz);
    t.position.set(tx, ty - 0.1, tz);
    t.rotation.y = (tx * 1.7 + tz) % (Math.PI * 2);
    scene.add(t);
    obstacles.push({ x: tx, z: tz, r: 0.72 * sc });
    treePositions.push({ x: tx, z: tz, y: ty, scale: sc, perchY: ty + (type === "pine" ? 2.5 : 2.85) * sc });
  }

  // Mossy boulders & mushrooms spread thoughtfully around the wide meadow
  const rockMat = new THREE.MeshStandardMaterial({ color: "#9da39a", roughness: 0.94 });
  const boulderSpecs = [
    [-19.5, -13.5, 1.2],
    [20.5, -12.5, 1.1],
    [-17.5, 17.5, 1.0],
    [24.5, 4.5, 1.15],
    [7.5, -26.5, 1.3],
  ];
  for (const [bx, bz, bs] of boulderSpecs) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(bs, 1), rockMat);
    rock.scale.set(1.25, 0.65, 1.0);
    rock.position.set(bx, getGroundHeight(bx, bz) + bs * 0.25, bz);
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
    scene.add(createMushroomCluster(bx + bs * 1.1, bz + 0.5));
    obstacles.push({ x: bx, z: bz, r: bs * 1.18 });
  }

  // Wildflowers
  const wildflowers = createWildflowers();
  scene.add(wildflowers);

  // Drifting clouds
  const clouds = createClouds();
  scene.add(clouds);

  // Sun & Moon orbs arcing across the sky with real time of day
  const celestial = createCelestialBodies();
  scene.add(celestial.group);

  // Butterflies
  const butterflies = createButterflies();
  for (const b of butterflies) scene.add(b);

  // Sunlit pollen motes
  const pollen = createPollenMotes();
  scene.add(pollen);

  // Walk destination ripple ring
  const walkMarker = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.42, 24),
    new THREE.MeshBasicMaterial({
      color: "#fff2a8",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  walkMarker.rotation.x = -Math.PI / 2;
  walkMarker.position.y = 0.05;
  scene.add(walkMarker);

  return {
    sky,
    celestial,
    ground,
    wildflowers,
    clouds,
    butterflies,
    pollen,
    lanternLights: [...sanctuary.lanternLights, catStore.userData.shopLight],
    catStore,
    obstacles,
    treePositions,
    walkMarker,
  };
}

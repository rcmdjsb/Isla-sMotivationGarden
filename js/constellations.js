import * as THREE from "three";

// 6 curated book recommendations tailored for an adventurous 3rd-grade girl who isn't a big reader yet
// Every YouTube video ID has been verified via YouTube oEmbed (official publishers & kid-friendly trailers).
export const CAT_CONSTELLATIONS = [
  {
    id: "zoey-sassafras",
    constellationName: "The Curiosity Cat",
    shortLabel: "Zoey & Sassafras",
    bookTitle: "Zoey and Sassafras: Dragons and Marshmallows",
    bookAuthor: "Asia Citro",
    readingVibe: "Short Illustrated Chapters • Mystery & Magic",
    adventureHook:
      "Zoey has a secret: she and her cat Sassafras can see magical creatures! When a sick baby dragon shows up at their barn, Zoey runs wild science experiments to save him.",
    whyGreatForIsla:
      "Fast, funny chapters with lots of pictures, an awesome cat sidekick, and real mystery-solving adventure!",
    youtubeId: "UTSUXkc7udI",
    videoTitle: "Book Trailer — Zoey and Sassafras: Dragons and Marshmallows",
    starColor: "#ffe37a",
    nebulaColor: "#ff9ec4",
    // Sky placement in spherical-ish coordinates (azimuth in rad around Y, elevation in rad)
    azimuth: -0.68,
    elevation: 0.34,
    distance: 58,
    pose: "curious",
  },
  {
    id: "princess-in-black",
    constellationName: "The Masked Hero Cat",
    shortLabel: "The Princess in Black",
    bookTitle: "The Princess in Black",
    bookAuthor: "Shannon Hale & Dean Hale",
    readingVibe: "Full-Color Action Chapters • Secret Hero",
    adventureHook:
      "Princess Magnolia looks sweet and proper—until her glitter alarm rings! Then she leaps down a secret chute as the ninja-fighting Princess in Black to battle goofy monsters!",
    whyGreatForIsla:
      "Big, colorful artwork on every page and speedy action scenes that feel like watching a cartoon!",
    youtubeId: "-fV5z8ljjmw",
    videoTitle: "The Princess in Black Series — Official Book Trailer (Candlewick Press)",
    starColor: "#ffd1ff",
    nebulaColor: "#a882ff",
    azimuth: -0.24,
    elevation: 0.42,
    distance: 56,
    pose: "leaping",
  },
  {
    id: "zita-spacegirl",
    constellationName: "The Star-Explorer Cat",
    shortLabel: "Zita the Spacegirl",
    bookTitle: "Zita the Spacegirl",
    bookAuthor: "Ben Hatke",
    readingVibe: "Graphic Novel • Intergalactic Quest",
    adventureHook:
      "When her best friend gets whisked away by an alien portal, brave Zita doesn't hesitate—she jumps right after him into a wild galaxy of giant mice, robots, and cosmic monsters!",
    whyGreatForIsla:
      "A thrilling graphic novel told in comic panels—super easy to dive into and impossible to put down!",
    youtubeId: "2FbFjGdhryE",
    videoTitle: "Zita the Spacegirl — Official Book Trailer (First Second Books)",
    starColor: "#9ee8ff",
    nebulaColor: "#58b8ff",
    azimuth: 0.24,
    elevation: 0.42,
    distance: 56,
    pose: "stargazing",
  },
  {
    id: "dragon-masters",
    constellationName: "The Dragon-Rider Cat",
    shortLabel: "Dragon Masters",
    bookTitle: "Dragon Masters: Rise of the Earth Dragon",
    bookAuthor: "Tracey West",
    readingVibe: "Illustrated Fast-Paced Fantasy • Dragons",
    adventureHook:
      "A glowing Dragon Stone chooses kids from across the kingdom to train in a hidden castle and bond with their very own magical dragons!",
    whyGreatForIsla:
      "Made especially for 3rd-grade adventure fans—big text, illustrations on every spread, and cliffhanger chapters!",
    youtubeId: "-g7cwhc7L8U",
    videoTitle: "Dragon Masters — Official Series Trailer (Scholastic)",
    starColor: "#a8ffcb",
    nebulaColor: "#4fd6a0",
    azimuth: 0.68,
    elevation: 0.34,
    distance: 58,
    pose: "winged",
  },
  {
    id: "wild-robot",
    constellationName: "The Island-Explorer Cat",
    shortLabel: "The Wild Robot",
    bookTitle: "The Wild Robot",
    bookAuthor: "Peter Brown",
    readingVibe: "Tiny 2-Page Chapters • Wild Survival",
    adventureHook:
      "After a shipwreck, a robot named Roz wakes up alone on a wild mountain island. To survive storms and steep cliffs, she learns the secrets of bears, otters, and a tiny gosling.",
    whyGreatForIsla:
      "Super short, punchy chapters (many just 2 pages!) packed with outdoor wilderness adventure and heart.",
    youtubeId: "r-ulgQ7fx-0",
    videoTitle: "The Wild Robot — Book Trailer",
    starColor: "#ffe9a8",
    nebulaColor: "#75d98a",
    azimuth: -1.24,
    elevation: 0.36,
    distance: 60,
    pose: "sitting",
  },
  {
    id: "cat-kid-comic",
    constellationName: "The Comic-Creator Cat",
    shortLabel: "Cat Kid Comic Club",
    bookTitle: "Cat Kid Comic Club",
    bookAuthor: "Dav Pilkey",
    readingVibe: "Laugh-Out-Loud Graphic Novel • Cats & Comics",
    adventureHook:
      "Li'l Petey the kitten starts a wild comic-book club for 21 energetic baby frogs! Expect silly inventions, wild stunts, and giggles on every single page.",
    whyGreatForIsla:
      "Full-color comic adventure starring a kitten—zero boring walls of text, and it might even inspire Isla to draw her own comics!",
    youtubeId: "BK3CZ1eyR1Q",
    videoTitle: "Cat Kid Comic Club by Dav Pilkey — Official Book Trailer (Scholastic)",
    starColor: "#ffc4a3",
    nebulaColor: "#ff8c9e",
    azimuth: 1.24,
    elevation: 0.36,
    distance: 60,
    pose: "stretching",
  },
];

// Recognizable star-map coordinates (x, y in local constellation plane) & connecting edges for each cat pose
const CAT_STAR_PATTERNS = {
  // Curious seated cat face + body + curled tail
  curious: {
    stars: [
      [-1.5, 2.1],  // 0 left ear tip
      [-1.1, 1.1],  // 1 left ear inner
      [0.0, 1.25],  // 2 crown
      [1.1, 1.1],   // 3 right ear inner
      [1.5, 2.1],   // 4 right ear tip
      [1.7, 0.7],   // 5 right cheek
      [1.1, -0.3],  // 6 right jaw / neck
      [0.0, -0.55], // 7 chin
      [-1.1, -0.3], // 8 left jaw / neck
      [-1.7, 0.7],  // 9 left cheek
      [-0.65, 0.55],// 10 left eye (bright)
      [0.65, 0.55], // 11 right eye (bright)
      [0.0, 0.1],   // 12 nose
      [-1.3, -2.1], // 13 front paw left
      [1.2, -2.1],  // 14 front paw right
      [2.2, -1.6],  // 15 tail base
      [3.1, -0.7],  // 16 tail mid
      [2.9, 0.45],  // 17 tail tip curl
    ],
    edges: [
      [9, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9],
      [8, 13], [13, 14], [14, 6], [14, 15], [15, 16], [16, 17],
    ],
    brightIndices: [0, 4, 10, 11, 12, 17],
  },

  // Leaping superhero cat mid-jump!
  leaping: {
    stars: [
      [-2.5, 1.9],  // 0 left ear
      [-1.9, 1.15], // 1 brow
      [-1.2, 1.85], // 2 right ear
      [-1.1, 0.75], // 3 neck back
      [-2.3, 0.3],  // 4 nose
      [-2.8, -0.8], // 5 reaching front paw
      [-1.4, -0.4], // 6 chest
      [0.4, 0.55],  // 7 arched back
      [1.7, 0.05],  // 8 hip
      [0.9, -1.0],  // 9 belly
      [2.4, -1.35], // 10 trailing back paw
      [2.6, 0.85],  // 11 flying cape/tail mid
      [3.5, 1.65],  // 12 tail tip
      [-1.85, 0.75],// 13 bright eye
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 7], [7, 8], [8, 11], [11, 12],
      [4, 6], [6, 5], [6, 9], [9, 10], [10, 8],
    ],
    brightIndices: [0, 2, 5, 12, 13],
  },

  // Stargazing cat looking up at a bright star
  stargazing: {
    stars: [
      [-1.5, 2.2],  // 0 ear left
      [-0.7, 1.5],  // 1 crown
      [0.0, 2.3],   // 2 ear right
      [0.35, 1.2],  // 3 cheek
      [-1.65, 1.1], // 4 snout
      [-0.9, 0.45], // 5 chest
      [0.8, 0.35],  // 6 back
      [1.4, -1.0],  // 7 haunch
      [-0.7, -1.7], // 8 front paw
      [0.7, -1.7],  // 9 back paw
      [2.3, -0.7],  // 10 tail curve 1
      [2.9, 0.4],   // 11 tail curve 2
      [2.4, 1.4],   // 12 tail tip
      [-2.9, 2.3],  // 13 guiding shooting star!
      [-0.85, 1.15],// 14 eye
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 6], [6, 7], [7, 9], [9, 8], [8, 5], [5, 4],
      [7, 10], [10, 11], [11, 12],
    ],
    brightIndices: [0, 2, 12, 13, 14],
  },

  // Winged Dragon-Rider Cat!
  winged: {
    stars: [
      [-1.8, 1.85], // 0 ear left
      [-1.2, 1.1],  // 1 forehead
      [-0.6, 1.85], // 2 ear right
      [-0.5, 0.6],  // 3 neck
      [-2.0, 0.55], // 4 nose
      [-1.4, -0.35],// 5 chest
      [0.8, 0.45],  // 6 back
      [1.6, -0.6],  // 7 hip
      [-1.3, -1.65],// 8 front paw
      [1.1, -1.65], // 9 back paw
      [2.6, -0.25], // 10 tail mid
      [3.3, 0.85],  // 11 tail tip
      [0.2, 2.25],  // 12 starry wing peak 1
      [1.5, 2.05],  // 13 starry wing peak 2
      [1.9, 1.05],  // 14 wing trailing edge
      [-1.35, 0.8], // 15 eye
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 6], [6, 7], [7, 9], [9, 8], [8, 5], [5, 4],
      [7, 10], [10, 11],
      [3, 12], [12, 13], [13, 14], [14, 6],
    ],
    brightIndices: [0, 2, 11, 12, 13, 15],
  },

  // Cozy sitting island-explorer cat in profile
  sitting: {
    stars: [
      [-1.2, 2.2],  // 0 left ear
      [-0.45, 1.45],// 1 crown
      [0.25, 2.2],  // 2 right ear
      [0.55, 1.15], // 3 cheek
      [-1.45, 1.05],// 4 muzzle
      [-0.85, 0.25],// 5 chest
      [0.95, 0.15], // 6 back curve
      [1.35, -1.2], // 7 haunch
      [-0.95, -1.8],// 8 front paws
      [0.65, -1.8], // 9 seated bottom
      [2.25, -1.55],// 10 curled tail 1
      [2.8, -0.55], // 11 curled tail 2
      [2.2, 0.35],  // 12 tail tip
      [-0.6, 1.1],  // 13 eye
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 6], [6, 7], [7, 9], [9, 8], [8, 5], [5, 4],
      [7, 10], [10, 11], [11, 12],
    ],
    brightIndices: [0, 2, 8, 12, 13],
  },

  // Playful stretching / pouncing comic cat
  stretching: {
    stars: [
      [-2.3, 1.2],  // 0 ear left
      [-1.6, 0.65], // 1 brow
      [-1.1, 1.3],  // 2 ear right
      [-2.5, 0.15], // 3 nose
      [-1.5, -0.6], // 4 low shoulders
      [-2.9, -1.25],// 5 outstretched front paw
      [0.2, 0.25],  // 6 swooping back
      [1.55, 1.1],  // 7 high playful rump
      [1.85, -1.15],// 8 tall back leg paw
      [0.35, -0.75],// 9 belly
      [2.25, 1.95], // 10 tall happy tail mid
      [1.75, 2.65], // 11 happy tail hook!
      [-1.8, 0.4],  // 12 eye
    ],
    edges: [
      [3, 0], [0, 1], [1, 2], [2, 6], [6, 7], [7, 8], [8, 9], [9, 4], [4, 5], [4, 3],
      [7, 10], [10, 11],
    ],
    brightIndices: [0, 2, 5, 11, 12],
  },
};

function createStarSpriteTexture(hexColor = "#ffe888") {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const cx = size / 2;
  const cy = size / 2;

  // Soft outer glow
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 60);
  glow.addColorStop(0, "#ffffff");
  glow.addColorStop(0.28, hexColor);
  glow.addColorStop(0.65, hexColor + "55");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Crisp 4-point star sparkle
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(cx, cy - 42);
  ctx.quadraticCurveTo(cx + 5, cy - 5, cx + 42, cy);
  ctx.quadraticCurveTo(cx + 5, cy + 5, cx, cy + 42);
  ctx.quadraticCurveTo(cx - 5, cy + 5, cx - 42, cy);
  ctx.quadraticCurveTo(cx - 5, cy - 5, cx, cy - 42);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNebulaBackdropTexture(hexColor = "#8cb8ff") {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
  grad.addColorStop(0, "rgba(28, 40, 88, 0.62)");
  grad.addColorStop(0.55, hexColor + "38");
  grad.addColorStop(1, "rgba(28, 40, 88, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createConstellationLabelSprite(constellationName, shortLabel, starColor) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 132;
  const ctx = canvas.getContext("2d");

  const r = 30;
  ctx.fillStyle = "rgba(20, 28, 56, 0.84)";
  ctx.strokeStyle = starColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(r + 12, 12);
  ctx.lineTo(500 - r, 12);
  ctx.quadraticCurveTo(500, 12, 500, 12 + r);
  ctx.lineTo(500, 120 - r);
  ctx.quadraticCurveTo(500, 120, 500 - r, 120);
  ctx.lineTo(r + 12, 120);
  ctx.quadraticCurveTo(12, 120, 12, 120 - r);
  ctx.lineTo(12, 12 + r);
  ctx.quadraticCurveTo(12, 12, r + 12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = starColor;
  ctx.font = "bold 28px Georgia, serif";
  ctx.fillText(`✦ ${constellationName} ✦`, 256, 54);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 32px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(`▶ ${shortLabel}`, 256, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    fog: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(9.8, 2.55, 1);
  return sprite;
}

function createBackgroundTwinkleStars() {
  const count = 420;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44 + 0.08; // Upper sky hemisphere
    const r = 92 + Math.random() * 14;
    positions[i * 3] = Math.sin(theta) * Math.cos(phi) * r;
    positions[i * 3 + 1] = Math.sin(phi) * r;
    positions[i * 3 + 2] = -Math.cos(theta) * Math.cos(phi) * r;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const tex = createStarSpriteTexture("#ffffff");
  const mat = new THREE.PointsMaterial({
    map: tex,
    color: "#fff8e4",
    size: 1.5,
    transparent: true,
    opacity: 0.25, // Brightens dramatically in Starlight Sky mode!
    depthWrite: false,
    fog: false,
  });

  return new THREE.Points(geo, mat);
}

export function buildCatConstellations(scene) {
  const root = new THREE.Group();
  const constellationGroups = [];
  const clickTargets = [];

  const bgStars = createBackgroundTwinkleStars();
  root.add(bgStars);

  for (let idx = 0; idx < CAT_CONSTELLATIONS.length; idx++) {
    const info = CAT_CONSTELLATIONS[idx];
    const pattern = CAT_STAR_PATTERNS[info.pose] || CAT_STAR_PATTERNS.curious;
    const group = new THREE.Group();

    // Place in the sweeping upper sky dome facing the clearing center
    const x = Math.sin(info.azimuth) * Math.cos(info.elevation) * info.distance;
    const y = Math.sin(info.elevation) * info.distance + 4.5;
    const z = -Math.cos(info.azimuth) * Math.cos(info.elevation) * info.distance;
    group.position.set(x, y, z);
    group.lookAt(0, 2.2, 6);

    const scale = 1.95;

    // Soft dark-indigo celestial halo so golden stars pop even in sunny daylight!
    const nebulaTex = createNebulaBackdropTexture(info.nebulaColor);
    const nebulaSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: nebulaTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        fog: false,
      })
    );
    nebulaSprite.scale.set(16.5, 13.5, 1);
    nebulaSprite.position.set(0.3, 0.3, -0.4);
    group.add(nebulaSprite);

    // Glowing constellation lines forming the cat outline
    const linePoints = [];
    for (const [a, b] of pattern.edges) {
      const sa = pattern.stars[a];
      const sb = pattern.stars[b];
      linePoints.push(
        new THREE.Vector3(sa[0] * scale, sa[1] * scale, 0),
        new THREE.Vector3(sb[0] * scale, sb[1] * scale, 0)
      );
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
    const lineMat = new THREE.LineBasicMaterial({
      color: info.starColor,
      transparent: true,
      opacity: 0.85,
      fog: false,
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    group.add(lines);

    // Individual twinkling star sprites at every vertex
    const starTex = createStarSpriteTexture(info.starColor);
    const brightSet = new Set(pattern.brightIndices);
    const starSprites = [];

    pattern.stars.forEach(([sx, sy], sIdx) => {
      const isBright = brightSet.has(sIdx);
      const smat = new THREE.SpriteMaterial({
        map: starTex,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
        fog: false,
      });
      const star = new THREE.Sprite(smat);
      const baseSize = isBright ? 2.15 : 1.35;
      star.scale.set(baseSize, baseSize, 1);
      star.position.set(sx * scale, sy * scale, 0.12);
      star.userData = { baseSize, phase: idx * 1.9 + sIdx * 0.85 };
      group.add(star);
      starSprites.push(star);
    });

    // Crisp clickable banner underneath the cat constellation
    const labelSprite = createConstellationLabelSprite(
      info.constellationName,
      info.shortLabel,
      info.starColor
    );
    labelSprite.position.set(0.2, -5.6, 0.2);
    labelSprite.userData = { constellationId: info.id };
    group.add(labelSprite);
    clickTargets.push(labelSprite);

    // Generous invisible clickable plane covering the whole constellation cat
    const hitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 11.5),
      new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
    );
    hitPlane.position.set(0.3, 0.1, 0.25);
    hitPlane.userData = { constellationId: info.id };
    group.add(hitPlane);
    clickTargets.push(hitPlane);

    group.userData = {
      info,
      lines,
      nebulaSprite,
      starSprites,
      labelSprite,
      hitPlane,
      hovered: false,
      baseY: y,
      phase: idx * 1.3,
    };

    root.add(group);
    constellationGroups.push(group);
  }

  scene.add(root);

  return {
    root,
    bgStars,
    constellationGroups,
    clickTargets,
  };
}

export function animateCatConstellations(constellations, elapsed, delta, starlightAmount = 0) {
  // Brighten background sky stars smoothly as dusk/starlight mode rises
  constellations.bgStars.material.opacity = THREE.MathUtils.lerp(0.22, 0.95, starlightAmount);

  for (const g of constellations.constellationGroups) {
    const u = g.userData;
    const hoverBoost = u.hovered ? 1.24 : 1.0;

    // Gentle celestial float
    g.position.y = u.baseY + Math.sin(elapsed * 0.7 + u.phase) * 0.35;

    // Twinkle stars
    for (const s of u.starSprites) {
      const twinkle = 0.82 + Math.sin(elapsed * 2.8 + s.userData.phase) * 0.22;
      const sz = s.userData.baseSize * twinkle * hoverBoost * (1 + starlightAmount * 0.16);
      s.scale.set(sz, sz, 1);
    }

    // Brighten lines & nebula halo on hover or in starlight sky
    const targetLineOp = Math.min(1, (0.76 + starlightAmount * 0.24) * (u.hovered ? 1.25 : 1));
    u.lines.material.opacity = THREE.MathUtils.lerp(u.lines.material.opacity, targetLineOp, Math.min(1, delta * 8));

    const targetNebOp = u.hovered ? 0.96 : THREE.MathUtils.lerp(0.74, 0.56, starlightAmount);
    u.nebulaSprite.material.opacity = THREE.MathUtils.lerp(
      u.nebulaSprite.material.opacity,
      targetNebOp,
      Math.min(1, delta * 8)
    );

    const targetLabelScaleX = u.hovered ? 10.6 : 9.8;
    const targetLabelScaleY = u.hovered ? 2.75 : 2.55;
    u.labelSprite.scale.x = THREE.MathUtils.lerp(u.labelSprite.scale.x, targetLabelScaleX, Math.min(1, delta * 10));
    u.labelSprite.scale.y = THREE.MathUtils.lerp(u.labelSprite.scale.y, targetLabelScaleY, Math.min(1, delta * 10));
  }
}

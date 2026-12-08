import * as THREE from "three";

// 6 hidden 3D woodland Easter Egg animals around the meadow & lakeside pond.
// Each reveals an authentic story about the name "Isla" or a famous/legendary Isla!
export const ISLA_EASTER_EGGS = [
  {
    id: "egg-fox-islay",
    animalName: "Pip the Red Fox",
    animalEmoji: "🦊",
    species: "fox",
    badge: "Scottish Origin",
    title: "The Emerald Isle of Islay — Queen of the Hebrides",
    story:
      "Your name comes from Islay (pronounced 'Eye-la', spelled Ìle in Scottish Gaelic)—a wild, emerald-green island off the coast of Scotland known as the 'Queen of the Hebrides'! It's famous for crashing ocean waves, golden beaches, soaring eagles, and ancient hilltop castles.",
    funFact:
      "In ancient Gaelic, Islay was linked to flowing water and rugged rocky shores—the perfect name for an adventurer!",
    hint: "Peek near the mossy boulders and red mushrooms in the northwest pine grove.",
    youtubeId: "87F1rrDNtBY",
    videoTitle: "Isle of Islay, Scotland — Aerial Drone Tour",
    position: { x: -19.2, z: -11.9 },
    rotY: 0.7,
    bonusPoints: 15,
  },
  {
    id: "egg-owl-yula",
    animalName: "Barnaby the Snowy Owl",
    animalEmoji: "🦉",
    species: "owl",
    badge: "Celtic Mythology",
    title: "The Legend of Princess Yula (Iula), the Giant Explorer",
    story:
      "According to ancient Scottish Hebridean folklore, a fearless giant princess named Yula (or Iula) traveled across the stormy northern seas looking for adventure! As she walked, magical stones tumbled from her apron to create islands—and the grandest, final stone she dropped became the Isle of Islay, giving your name its legendary story.",
    funFact:
      "Islay's ancient lochs were also said to be home to magical shape-shifting water horses called kelpies!",
    hint: "Look beside the mossy rocks near the northeast blossom grove and Wow in the World.",
    youtubeId: "wv6NhdtnPVk",
    videoTitle: "How to Escape a Waterhorse — Celtic Folk & Fairy Tales (Lari Don)",
    position: { x: 20.1, z: -11.0 },
    rotY: -0.9,
    bonusPoints: 15,
  },
  {
    id: "egg-turtle-island",
    animalName: "Coral the Sunbeam Turtle",
    animalEmoji: "🐢",
    species: "turtle",
    badge: "Two Languages of Nature",
    title: "\"Isla\" Means Island in Spanish—and Two Scottish Rivers!",
    story:
      "All on its own in Spanish, the word 'isla' means 'island' (from the ancient Latin word 'insula'), bringing to mind sunny treasure islands and ocean voyages! And back in Scotland, there are ALSO two sparkling rivers named the River Isla—tying your name to both wild seas and rushing freshwater streams.",
    funFact:
      "Not many names carry a double meaning in nature—both a sunlit island AND a winding river!",
    hint: "Stroll all the way around to the quiet far bank of the big Lakeside Fish Pond.",
    youtubeId: "bSI5zw5mt2c",
    videoTitle: "Reekie Linn Waterfall on the River Isla, Scotland",
    position: { x: -38.4, z: -2.2 },
    rotY: 0.9,
    bonusPoints: 15,
  },
  {
    id: "egg-hedgehog-stclair",
    animalName: "Bramble the Hedgehog",
    animalEmoji: "🦔",
    species: "hedgehog",
    badge: "Music & Folklore History",
    title: "Isla St Clair — Keeper of Scottish Songs & Stories",
    story:
      "Isla St Clair is a celebrated Scottish folk singer, storyteller, and actress who grew up learning ancient Scottish ballads and legends from her family! She shared centuries-old songs and stories with audiences all over the world—proving that Islas have storytelling magic in their hearts.",
    funFact:
      "She even hosted a beloved British TV game show and recorded whole albums of traditional folk tales!",
    hint: "Check quietly behind the wooden Reading Bench along the lane toward Isla's Reading House.",
    youtubeId: "9MOUcIp5W34",
    videoTitle: "Isla St Clair — When the Pipers Play (Scottish Folk Song)",
    position: { x: 16.4, z: 14.9 },
    rotY: -2.1,
    bonusPoints: 15,
  },
  {
    id: "egg-bunny-fisher",
    animalName: "Clover the Cottontail Bunny",
    animalEmoji: "🐰",
    species: "bunny",
    badge: "Famous Author & Star",
    title: "Isla Fisher — Movie Star & Children's Book Author!",
    story:
      "Named after the Scottish island of Islay by her Scottish parents, Isla Fisher grew up to become a world-famous comedic actress—AND a published children's book author! She wrote the wildly funny 'Marge in Charge' chapter-book series about a mischievous rainbow-haired babysitter who turns ordinary days into crazy adventures.",
    funFact:
      "Before becoming an actress, she wrote her very first books as a teenager because she loved making people laugh!",
    hint: "Look near the southern blossom tree and mossy stones past the entrance sign.",
    youtubeId: "8JsNmBYtRkA",
    videoTitle: "What Would Marge Do? With Isla Fisher | Marge in Charge (HarperKids)",
    position: { x: -16.8, z: 18.8 },
    rotY: 0.5,
    bonusPoints: 15,
  },
  {
    id: "egg-fawn-history",
    animalName: "Fern the Woodland Fawn",
    animalEmoji: "🦌",
    species: "fawn",
    badge: "Centuries of History",
    title: "From 1700s Scottish Leaders to Modern Royalty",
    story:
      "For hundreds of years, your name was a rare, treasured Scottish secret—first spelled 'Ilay' in the 1700s (like Ilay Campbell, one of Scotland's most famous judges!) before blossoming into the graceful spelling 'Isla.' Today it's even carried by British royalty—Isla Phillips, great-granddaughter of Queen Elizabeth II!",
    funFact:
      "For centuries almost nobody outside Scotland knew the name Isla—now it's celebrated all around the globe!",
    hint: "Explore the mossy boulders and pine trees far behind Momma Aurelia's blossom arch.",
    youtubeId: "K_BcTlVP904",
    videoTitle: "ISLA Name Meaning, Origin & History",
    position: { x: 6.2, z: -25.4 },
    rotY: 0.15,
    bonusPoints: 15,
  },
];

function createSparkleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(48, 48, 3, 48, 48, 44);
  grad.addColorStop(0, "rgba(255, 255, 235, 1)");
  grad.addColorStop(0.35, "rgba(255, 224, 110, 0.85)");
  grad.addColorStop(1, "rgba(255, 210, 90, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(48, 14);
  ctx.quadraticCurveTo(52, 44, 82, 48);
  ctx.quadraticCurveTo(52, 52, 48, 82);
  ctx.quadraticCurveTo(44, 52, 14, 48);
  ctx.quadraticCurveTo(44, 44, 48, 14);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildFox() {
  const g = new THREE.Group();
  const orange = new THREE.MeshStandardMaterial({ color: "#e06d32", roughness: 0.84 });
  const cream = new THREE.MeshStandardMaterial({ color: "#fbf3e4", roughness: 0.86 });
  const dark = new THREE.MeshStandardMaterial({ color: "#2b2526", roughness: 0.5 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.34, 8, 10), orange);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.32, 0);
  body.castShadow = true;
  g.add(body);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), cream);
  chest.position.set(0, 0.34, 0.2);
  g.add(chest);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), orange);
  head.position.set(0, 0.55, 0.26);
  head.castShadow = true;
  g.add(head);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 8), cream);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 0.5, 0.44);
  g.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), dark);
  nose.position.set(0, 0.51, 0.54);
  g.add(nose);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 4), orange);
    ear.position.set(s * 0.13, 0.74, 0.24);
    ear.rotation.z = -s * 0.22;
    g.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), dark);
    eye.position.set(s * 0.08, 0.58, 0.42);
    g.add(eye);
  }

  // Fluffy white-tipped fox tail!
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 8, 10), orange);
  tail.position.set(0.14, 0.26, -0.34);
  tail.rotation.set(0.9, 0.35, -0.3);
  tail.castShadow = true;
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), cream);
  tailTip.position.set(0.24, 0.38, -0.52);
  g.add(tail, tailTip);
  return g;
}

function buildOwl() {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: "#f6f5f0", roughness: 0.85 });
  const speck = new THREE.MeshStandardMaterial({ color: "#b6bcc4", roughness: 0.88 });
  const beakMat = new THREE.MeshStandardMaterial({ color: "#eba834", roughness: 0.6 });
  const eyeGold = new THREE.MeshStandardMaterial({ color: "#ffd24d", emissive: "#b87a00", emissiveIntensity: 0.3 });
  const pupil = new THREE.MeshBasicMaterial({ color: "#1a1718" });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), white);
  body.scale.set(0.95, 1.25, 0.9);
  body.position.y = 0.34;
  body.castShadow = true;
  g.add(body);

  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), speck);
    wing.scale.set(0.42, 1.15, 0.8);
    wing.position.set(s * 0.22, 0.34, -0.02);
    g.add(wing);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), white);
  head.position.set(0, 0.66, 0.03);
  head.castShadow = true;
  g.add(head);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeGold);
    eye.position.set(s * 0.085, 0.68, 0.19);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), pupil);
    p.position.set(s * 0.085, 0.68, 0.235);
    g.add(eye, p);
  }

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 4), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.63, 0.24);
  g.add(beak);
  return g;
}

function buildTurtle() {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color: "#4d8c52", roughness: 0.78 });
  const rimMat = new THREE.MeshStandardMaterial({ color: "#d6b96b", roughness: 0.82 });
  const skinMat = new THREE.MeshStandardMaterial({ color: "#7cc274", roughness: 0.8 });
  const dark = new THREE.MeshBasicMaterial({ color: "#1c201c" });

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    shellMat
  );
  shell.scale.set(0.95, 0.82, 1.18);
  shell.position.y = 0.14;
  shell.castShadow = true;
  g.add(shell);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 18), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(0.95, 1.16, 1);
  rim.position.y = 0.15;
  g.add(rim);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), skinMat);
  head.position.set(0, 0.22, 0.42);
  head.castShadow = true;
  g.add(head);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), dark);
    eye.position.set(s * 0.06, 0.25, 0.5);
    g.add(eye);
    for (const lz of [-0.18, 0.18]) {
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), skinMat);
      foot.scale.set(1.1, 0.6, 1.2);
      foot.position.set(s * 0.26, 0.08, lz);
      g.add(foot);
    }
  }
  return g;
}

function buildHedgehog() {
  const g = new THREE.Group();
  const quillMat = new THREE.MeshStandardMaterial({ color: "#6b503c", roughness: 0.95 });
  const faceMat = new THREE.MeshStandardMaterial({ color: "#e6cbb0", roughness: 0.84 });
  const dark = new THREE.MeshBasicMaterial({ color: "#1c1816" });

  const quills = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), quillMat);
  quills.scale.set(0.95, 0.85, 1.2);
  quills.position.set(0, 0.24, -0.04);
  quills.castShadow = true;
  g.add(quills);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 10), faceMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 0.2, 0.28);
  g.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), dark);
  nose.position.set(0, 0.21, 0.42);
  g.add(nose);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), dark);
    eye.position.set(s * 0.085, 0.27, 0.26);
    g.add(eye);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), faceMat);
    ear.position.set(s * 0.16, 0.36, 0.12);
    g.add(ear);
  }
  return g;
}

function buildBunny() {
  const g = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: "#f2e7d8", roughness: 0.88 });
  const pink = new THREE.MeshStandardMaterial({ color: "#f2a6b6", roughness: 0.78 });
  const dark = new THREE.MeshBasicMaterial({ color: "#1c1818" });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), fur);
  body.scale.set(0.95, 1.0, 1.15);
  body.position.set(0, 0.24, 0);
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), fur);
  head.position.set(0, 0.48, 0.16);
  head.castShadow = true;
  g.add(head);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.28, 6, 8), fur);
    ear.position.set(s * 0.09, 0.78, 0.12);
    ear.rotation.z = -s * 0.18;
    ear.castShadow = true;
    g.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), dark);
    eye.position.set(s * 0.08, 0.51, 0.31);
    g.add(eye);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), pink);
  nose.position.set(0, 0.46, 0.34);
  const cottonTail = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), fur);
  cottonTail.position.set(0, 0.22, -0.26);
  g.add(nose, cottonTail);
  return g;
}

function buildFawn() {
  const g = new THREE.Group();
  const coat = new THREE.MeshStandardMaterial({ color: "#c28654", roughness: 0.86 });
  const cream = new THREE.MeshStandardMaterial({ color: "#f6ebd9", roughness: 0.86 });
  const dark = new THREE.MeshBasicMaterial({ color: "#211b18" });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.44, 8, 12), coat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.56, 0);
  body.castShadow = true;
  g.add(body);

  // Cute white fawn spots on back!
  const spotCoords = [[-0.1, 0.72, -0.08], [0.1, 0.73, 0.05], [-0.08, 0.71, 0.14], [0.11, 0.7, -0.16]];
  for (const [sx, sy, sz] of spotCoords) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), cream);
    sp.position.set(sx, sy, sz);
    g.add(sp);
  }

  // Slender fawn legs
  const legGeo = new THREE.CylinderGeometry(0.04, 0.032, 0.54, 7);
  for (const lx of [-0.12, 0.12]) {
    for (const lz of [-0.2, 0.2]) {
      const leg = new THREE.Mesh(legGeo, coat);
      leg.position.set(lx, 0.27, lz);
      leg.castShadow = true;
      g.add(leg);
    }
  }

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.38, 8), coat);
  neck.position.set(0, 0.82, 0.24);
  neck.rotation.x = 0.22;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), coat);
  head.scale.set(0.88, 0.9, 1.25);
  head.position.set(0, 1.02, 0.34);
  head.castShadow = true;
  g.add(head);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), dark);
  nose.position.set(0, 1.0, 0.52);
  g.add(nose);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 5), coat);
    ear.position.set(s * 0.13, 1.15, 0.27);
    ear.rotation.z = -s * 0.55;
    g.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), dark);
    eye.position.set(s * 0.085, 1.05, 0.44);
    g.add(eye);
  }

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), cream);
  tail.position.set(0, 0.62, -0.34);
  g.add(tail);
  return g;
}

export function buildEasterEggs(scene, getGroundHeight) {
  const root = new THREE.Group();
  scene.add(root);

  const sparkleTex = createSparkleTexture();
  const eggMeshes = [];
  const hitboxes = [];

  for (let i = 0; i < ISLA_EASTER_EGGS.length; i++) {
    const egg = ISLA_EASTER_EGGS[i];
    const group = new THREE.Group();

    let animal = null;
    if (egg.species === "fox") animal = buildFox();
    else if (egg.species === "owl") animal = buildOwl();
    else if (egg.species === "turtle") animal = buildTurtle();
    else if (egg.species === "hedgehog") animal = buildHedgehog();
    else if (egg.species === "bunny") animal = buildBunny();
    else animal = buildFawn();
    group.add(animal);

    // Subtle twinkling golden easter-egg sparkle above the woodland friend
    const sparkle = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sparkleTex,
        color: "#ffe47a",
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    sparkle.scale.set(0.62, 0.62, 1);
    sparkle.position.set(0, egg.species === "fawn" ? 1.55 : 1.12, 0);
    group.add(sparkle);

    // Generous clickable hitbox
    const hitBox = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 10, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 0.55;
    hitBox.userData = { easterEggId: egg.id };
    group.add(hitBox);
    hitboxes.push(hitBox);

    const gy = getGroundHeight(egg.position.x, egg.position.z);
    group.position.set(egg.position.x, gy, egg.position.z);
    group.rotation.y = egg.rotY || 0;

    group.userData = {
      egg,
      animal,
      sparkle,
      hitBox,
      found: false,
      baseY: gy,
      phase: i * 1.4,
      hopTimer: 0,
    };

    root.add(group);
    eggMeshes.push(group);
  }

  return {
    root,
    eggMeshes,
    hitboxes,
    markFound(foundIds) {
      const set = new Set(foundIds);
      for (const m of eggMeshes) {
        const isFound = set.has(m.userData.egg.id);
        m.userData.found = isFound;
        // Undiscovered = bright golden sparkle; Discovered = soft mint-green star
        m.userData.sparkle.material.color.set(isFound ? "#9df5b8" : "#ffe47a");
      }
    },
    hop(eggId) {
      const m = eggMeshes.find((g) => g.userData.egg.id === eggId);
      if (m) m.userData.hopTimer = 1.0;
      return m;
    },
    animate(elapsed, delta, islaPos) {
      for (const m of eggMeshes) {
        const u = m.userData;
        let hopY = 0;
        if (u.hopTimer > 0) {
          u.hopTimer = Math.max(0, u.hopTimer - delta * 2.2);
          hopY = Math.sin(u.hopTimer * Math.PI) * 0.42;
        }
        // Subtle playful idle bob / breathing
        const idleBob = Math.sin(elapsed * 2.1 + u.phase) * 0.025;
        u.animal.position.y = idleBob + hopY;

        // Gently turn toward Isla when she walks close
        const dist = Math.hypot(islaPos.x - m.position.x, islaPos.z - m.position.z);
        if (dist < 6.0) {
          const targetAngle = Math.atan2(islaPos.x - m.position.x, islaPos.z - m.position.z);
          let diff = targetAngle - m.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          m.rotation.y += diff * Math.min(1, delta * 3.2);
        }

        // Twinkle the discovery sparkle gently
        const baseScale = u.found ? 0.36 : 0.62;
        const pulse = 0.82 + Math.sin(elapsed * 3.4 + u.phase) * 0.24;
        u.sparkle.scale.set(baseScale * pulse, baseScale * pulse, 1);
        u.sparkle.position.y = (u.egg.species === "fawn" ? 1.55 : 1.12) + Math.sin(elapsed * 2.2 + u.phase) * 0.08;
      }
    },
  };
}

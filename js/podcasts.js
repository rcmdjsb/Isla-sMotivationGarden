import * as THREE from "three";

// Two interactive 3D Podcast Listening Stations in Isla's Cat Clearing:
// 1) Greeking Out (National Geographic Kids) — Ancient Greek Mythology
// 2) Wow in the World (Tinkercast / WowTube) — Hilarious Science & Wonder
export const PODCAST_STATIONS = [
  {
    id: "greeking-out",
    name: "Greeking Out",
    emoji: "🏛️",
    tagline: "National Geographic Kids • Wild Greek Mythology",
    description:
      "Pull up a marble seat and listen to Kenny Curtis & the Oracle of WiFi tell the wildest stories of Pegasus, Athena, Zeus, Circe, and brave Greek heroes!",
    channelUrl: "https://www.youtube.com/@natgeokids",
    channelLabel: "More on Nat Geo Kids YouTube ↗",
    accentColor: "#e6b84c",
    position: { x: -16.5, z: -15.5 },
    rotY: 0.72,
    episodes: [
      {
        title: "How to Defeat a Monster ft. Perseus & Pegasus",
        meta: "Full Episode • Adventure & Flying Horses",
        youtubeId: "httS5N9FuHs",
      },
      {
        title: "Circe's Potions, Spells, and Big Mistakes",
        meta: "Full Episode • Magic & Island Lore",
        youtubeId: "5wANYZSdl5s",
      },
      {
        title: "The Scariest Ancient Greek Monster Mashup",
        meta: "Full Episode • Mythical Creatures",
        youtubeId: "I3abQzLOv2A",
      },
      {
        title: "Athena 101 🛡️ (Minute Myths)",
        meta: "Quick 2-Minute Myth • Goddess of Wisdom",
        youtubeId: "seHP1Bz6NPk",
      },
      {
        title: "Zeus 101 ⚡ (Minute Myths)",
        meta: "Quick 2-Minute Myth • King of Olympus",
        youtubeId: "0bzYwhvx804",
      },
    ],
  },
  {
    id: "wow-in-the-world",
    name: "Wow in the World",
    emoji: "🔬",
    tagline: "Tinkercast • Hilarious Science & Curious Adventures",
    description:
      "Tune in with Mindy Thomas and Guy Raz for goofy science experiments, brain-blowing discoveries, and laugh-out-loud adventures!",
    channelUrl: "https://www.youtube.com/@WowInTheWorld",
    channelLabel: "More on Wow in the World YouTube ↗",
    accentColor: "#4fb8d6",
    position: { x: 16.5, z: -15.0 },
    rotY: -0.78,
    episodes: [
      {
        title: "Do We Really Have to Practice, Practice, Practice?!",
        meta: "Full Episode • How Practice Builds Brain Superpowers!",
        youtubeId: "UBZKwnQYRcg",
      },
      {
        title: "Mindy's Funniest Moments on Wow in the World",
        meta: "1-Hour Full Episodes Marathon • Laugh-Out-Loud Science",
        youtubeId: "NRWt6i_3TBw",
      },
      {
        title: "Summer of WOW with Guy Raz & Mindy Thomas",
        meta: "Official Tinkercast & Wondery Feature",
        youtubeId: "JHzZdQqSWNM",
      },
    ],
  },
];

function createStationBadge(title, subtitle, borderColor) {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 104;
  const ctx = canvas.getContext("2d");
  const r = 24;
  ctx.fillStyle = "rgba(255, 251, 240, 0.94)";
  ctx.strokeStyle = borderColor;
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
  ctx.fillStyle = "#362519";
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillText(title, 200, 50);

  ctx.fillStyle = "#325e49";
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText(subtitle, 200, 80);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(2.35, 0.62, 1);
  return sprite;
}

function createSoundWaveSprite(color = "#ffe47a") {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.font = "bold 60px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🎧", 48, 50);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.9, depthWrite: false })
  );
}

function buildGreekingOutStation() {
  const g = new THREE.Group();
  const marble = new THREE.MeshStandardMaterial({ color: "#f2ece0", roughness: 0.72 });
  const gold = new THREE.MeshStandardMaterial({ color: "#e8b84b", metalness: 0.62, roughness: 0.28 });
  const royalBlue = new THREE.MeshStandardMaterial({ color: "#3d66a8", roughness: 0.75 });

  // Mini Greek marble pedestal + fluted pillar
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 1.15), marble);
  plinth.position.y = 0.11;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.32, 12), marble);
  pillar.position.y = 0.88;
  pillar.castShadow = true;
  g.add(pillar);

  const capital = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.92), marble);
  capital.position.y = 1.62;
  capital.castShadow = true;
  g.add(capital);

  // Cute golden Greek radio speaker / lyre-box on top
  const radio = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.42), royalBlue);
  radio.position.y = 1.92;
  radio.castShadow = true;
  g.add(radio);

  const dial = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 16), gold);
  dial.position.set(-0.14, 1.92, 0.22);
  const dial2 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 16), gold);
  dial2.position.set(0.14, 1.92, 0.22);
  g.add(dial, dial2);

  // Golden lightning bolt antenna (Zeus!)
  const antenna = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.42, 5), gold);
  antenna.position.set(0, 2.34, 0);
  antenna.rotation.z = -0.18;
  g.add(antenna);

  // Cozy round listening cushion right beside the marble stand
  const cushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.58, 0.18, 18),
    new THREE.MeshStandardMaterial({ color: "#e09c48", roughness: 0.88 })
  );
  cushion.position.set(0.95, 0.09, 0.42);
  cushion.castShadow = true;
  cushion.receiveShadow = true;
  g.add(cushion);

  return g;
}

function buildWowWorldStation() {
  const g = new THREE.Group();
  const stumpMat = new THREE.MeshStandardMaterial({ color: "#8a5a36", roughness: 0.9 });
  const tealMat = new THREE.MeshStandardMaterial({ color: "#3aa8c4", roughness: 0.48 });
  const coralMat = new THREE.MeshStandardMaterial({ color: "#f0687c", roughness: 0.52 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: "#ffd859", roughness: 0.45 });

  // Cozy wooden tree-stump podcast desk
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 1.15, 14), stumpMat);
  stump.position.y = 0.575;
  stump.castShadow = true;
  stump.receiveShadow = true;
  g.add(stump);

  // Bright whimsical Tinkercast science radio boombox!
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.46), tealMat);
  box.position.y = 1.41;
  box.castShadow = true;
  g.add(box);

  for (const sx of [-0.26, 0.26]) {
    const speaker = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 16), coralMat);
    speaker.rotation.x = Math.PI / 2;
    speaker.position.set(sx, 1.41, 0.24);
    g.add(speaker);
  }

  // Spinning miniature glowing planet / atom orb floating above the antenna!
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.46, 6), yellowMat);
  pole.position.y = 1.9;
  g.add(pole);

  const planetPivot = new THREE.Group();
  planetPivot.position.y = 2.25;
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#ffd859", emissive: "#e6a82e", emissiveIntensity: 0.35 })
  );
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.022, 6, 20), coralMat);
  ring.rotation.x = 1.1;
  planetPivot.add(planet, ring);
  g.add(planetPivot);

  // Cozy listening pouf right beside the radio stump
  const pouf = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.58, 0.18, 18),
    new THREE.MeshStandardMaterial({ color: "#4fb8d6", roughness: 0.86 })
  );
  pouf.position.set(-0.92, 0.09, 0.42);
  pouf.castShadow = true;
  pouf.receiveShadow = true;
  g.add(pouf);

  g.userData.planetPivot = planetPivot;
  return g;
}

export function buildPodcastStations(scene, getGroundHeight) {
  const root = new THREE.Group();
  scene.add(root);

  const stations = [];
  const hitboxes = [];
  const obstacles = [];

  for (let i = 0; i < PODCAST_STATIONS.length; i++) {
    const info = PODCAST_STATIONS[i];
    const group = new THREE.Group();

    const model = info.id === "greeking-out" ? buildGreekingOutStation() : buildWowWorldStation();
    group.add(model);

    // Floating bobbing headphone sparkle
    const iconSprite = createSoundWaveSprite(info.accentColor);
    iconSprite.scale.set(0.55, 0.55, 1);
    iconSprite.position.set(0, 2.72, 0);
    group.add(iconSprite);

    // Crisp clickable nameplate
    const badge = createStationBadge(
      `${info.emoji} ${info.name}`,
      "Click to Play Podcast!",
      info.accentColor
    );
    badge.position.set(0, 3.35, 0);
    badge.userData = { podcastId: info.id };
    group.add(badge);
    hitboxes.push(badge);

    // Generous clickable hitbox
    const hitBox = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 2.6, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 1.3;
    hitBox.userData = { podcastId: info.id };
    group.add(hitBox);
    hitboxes.push(hitBox);

    const gy = getGroundHeight(info.position.x, info.position.z);
    group.position.set(info.position.x, gy, info.position.z);
    group.rotation.y = info.rotY || 0;

    group.userData = {
      info,
      model,
      iconSprite,
      phase: i * 1.9,
    };

    root.add(group);
    stations.push(group);
    obstacles.push({ x: info.position.x, z: info.position.z, r: 0.95 });
  }

  return {
    root,
    stations,
    hitboxes,
    obstacles,
    animate(elapsed, delta) {
      for (const s of stations) {
        const u = s.userData;
        u.iconSprite.position.y = 2.72 + Math.sin(elapsed * 2.4 + u.phase) * 0.1;
        if (u.model.userData.planetPivot) {
          u.model.userData.planetPivot.rotation.y += delta * 1.4;
          u.model.userData.planetPivot.rotation.z = Math.sin(elapsed * 1.6) * 0.2;
        }
      }
    },
  };
}

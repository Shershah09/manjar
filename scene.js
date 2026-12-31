import * as THREE from './vendor/three.module.js';

/**
 * Generates a dreamy illustrated polaroid fallback canvas so photo frames
 * look magical immediately even before real photos are dropped into photos/.
 */
export function createFallbackMemoryCanvas(memory, index = 0) {
  const w = 640;
  const h = 480;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const [c1, c2, c3] = memory.palette || ['#ff7597', '#7b4397', '#ffd194'];
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, c2);
  grad.addColorStop(0.55, c1);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft glowing bokeh circles
  for (let i = 0; i < 18; i++) {
    const x = ((i * 137 + index * 53) % w);
    const y = ((i * 97 + index * 31) % (h * 0.72));
    const r = 14 + (i % 5) * 12;
    const rad = ctx.createRadialGradient(x, y, 1, x, y, r);
    rad.addColorStop(0, 'rgba(255,248,236,0.34)');
    rad.addColorStop(1, 'rgba(255,248,236,0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moon glow
  ctx.fillStyle = 'rgba(255, 245, 224, 0.85)';
  ctx.beginPath();
  ctx.arc(w * 0.78, h * 0.24, 34, 0, Math.PI * 2);
  ctx.fill();

  // Gentle horizon hills / waves
  ctx.fillStyle = 'rgba(32, 18, 52, 0.42)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.72);
  ctx.quadraticCurveTo(w * 0.28, h * 0.62, w * 0.52, h * 0.73);
  ctx.quadraticCurveTo(w * 0.78, h * 0.82, w, h * 0.68);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Center glowing heart
  ctx.save();
  ctx.translate(w / 2, h * 0.43);
  const s = 1.9;
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(255, 246, 250, 0.92)';
  ctx.shadowColor = 'rgba(255, 190, 215, 0.9)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.bezierCurveTo(-24, -4, -30, -28, -14, -32);
  ctx.bezierCurveTo(-4, -34, 0, -24, 0, -18);
  ctx.bezierCurveTo(0, -24, 4, -34, 14, -32);
  ctx.bezierCurveTo(30, -28, 24, -4, 0, 14);
  ctx.fill();
  ctx.restore();

  // Cute tiny couple silhouette at bottom
  const drawHead = (cx, cy, r) => {
    ctx.fillStyle = 'rgba(28, 15, 42, 0.85)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.fillStyle = 'rgba(28, 15, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 44, h * 0.72, 34, 58, 14);
  ctx.roundRect(w / 2 + 10, h * 0.74, 32, 56, 14);
  ctx.fill();
  drawHead(w / 2 - 27, h * 0.67, 17);
  drawHead(w / 2 + 26, h * 0.69, 16);

  // Subtle romantic label overlay (clean art, no developer clutter!)
  ctx.fillStyle = 'rgba(255, 250, 245, 0.96)';
  ctx.font = 'italic 600 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(memory.title || 'Our Memory', w / 2, h * 0.905);

  return canvas;
}

function createTextSignTexture(text, opts = {}) {
  const w = opts.width || 1024;
  const h = opts.height || 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = opts.font || 'italic 600 108px Georgia, serif';
  ctx.shadowColor = opts.glow || '#ff77c8';
  ctx.shadowBlur = opts.blur || 32;
  ctx.fillStyle = opts.color || '#fff3fb';
  ctx.fillText(text, w / 2, h / 2);
  ctx.shadowBlur = 12;
  ctx.fillText(text, w / 2, h / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPolaroidTexture(canvasOrImg, title, dateLabel) {
  const w = 512;
  const h = 580;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm white polaroid paper
  ctx.fillStyle = '#fff9f2';
  ctx.fillRect(0, 0, w, h);

  // Subtle inner frame edge
  const pad = 26;
  const imgW = w - pad * 2;
  const imgH = 388;

  // Cover-fit image with smart upper-center face-safe framing for tall portrait photos
  const srcW = canvasOrImg.width || canvasOrImg.naturalWidth || imgW;
  const srcH = canvasOrImg.height || canvasOrImg.naturalHeight || imgH;
  const scale = Math.max(imgW / srcW, imgH / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const dx = pad + (imgW - drawW) / 2;
  const dy = pad + (drawH > imgH ? (imgH - drawH) * 0.24 : (imgH - drawH) / 2);

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, imgW, imgH);
  ctx.clip();
  ctx.drawImage(canvasOrImg, dx, dy, drawW, drawH);
  ctx.restore();

  // Soft caption on polaroid bottom margin
  ctx.fillStyle = '#381932';
  ctx.font = 'italic 700 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'Our Memory').slice(0, 26), w / 2, 474);

  ctx.fillStyle = '#a85a82';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText((dateLabel || '').slice(0, 32), w / 2, 514);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class LoveIslandScene {
  constructor(canvas, config, callbacks = {}) {
    this.canvas = canvas;
    this.config = config;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x1f194b, 0.0175);

    this.camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      260
    );

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.clock = new THREE.Clock();
    this.elapsed = 0;

    // Animated scene handles
    this.palmFronds = [];
    this.danceTiles = [];
    this.eqBars = [];
    this.starPoints = null;
    this.oceanGeo = null;
    this.oceanBaseY = null;
    this.ferrisWheelGroup = null;
    this.ferrisGondolas = [];
    this.ferrisAngle = 0;
    this.ferrisState = 'idle'; // 'idle' | 'riding' | 'descending'
    this.bonfireFlames = [];
    this.bonfireLight = null;
    this.embers = [];
    this.hugGlowLight = null;
    this.heartParticles = [];
    this.fireworks = [];
    this.cruiseBoat = null;
    this.floatingEnvelope = null;
    this.photoFrames = [];
    this.photoHitMeshes = [];
    this.fallbackDataUrls = new Map();
    this.resolvedImageUrls = new Map();

    // Couple state
    this.couple = null;
    this.boy = null;
    this.girl = null;
    this.couplePos = new THREE.Vector3(0, 0.22, 10.6);
    this.coupleYaw = 0; // 0 faces -Z (toward island center!)
    this.pose = 'idle'; // 'idle' | 'walk' | 'run' | 'hug' | 'dance' | 'sit' | 'ferris'
    this.isRunning = false;
    this.walkPhase = 0;
    this.inputVec = { x: 0, y: 0 };

    // Camera orbit state (slightly elevated angle so boardwalk, heart, and dance arch shine below banner)
    this.camYaw = 0; // 0 = behind couple looking -Z
    this.camPitch = 0.21;
    this.camDist = 7.4;
    this.camTarget = new THREE.Vector3();
    this.camPosSmooth = new THREE.Vector3(0, 3.0, 17.8);
    this.hasMovedOnce = false;

    // Interactive zones
    this.zones = [
      {
        id: 'heart',
        label: 'HEART OF LIGHTS',
        button: 'Hug in the heart',
        pos: new THREE.Vector3(0, 0, -1.0),
        radius: 3.1
      },
      {
        id: 'dance',
        label: 'BEACH CLUB',
        button: 'Dance together',
        pos: new THREE.Vector3(0, 0, -11.0),
        radius: 3.8
      },
      {
        id: 'ferris',
        label: 'FERRIS WHEEL',
        button: 'Ride Ferris Wheel',
        pos: new THREE.Vector3(9.4, 0, -5.8),
        radius: 4.5
      },
      {
        id: 'bonfire',
        label: 'BONFIRE & SONG',
        button: 'Sit by Bonfire',
        pos: new THREE.Vector3(-7.6, 0, 5.8),
        radius: 3.5
      },
      {
        id: 'letter',
        label: 'LOVE MAILBOX',
        button: 'Read Love Letter',
        pos: new THREE.Vector3(5.4, 0, 4.6),
        radius: 2.8
      },
      {
        id: 'cruise',
        label: 'TWILIGHT CRUISE',
        button: 'Launch Fireworks ✨',
        pos: new THREE.Vector3(0, 0, -19.2),
        radius: 4.0
      }
    ];
    this.activeZone = null;
    this.activePhoto = null;

    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();

    this._buildLighting();
    this._buildSky();
    this._buildOceanAndIsland();
    this._buildBoardwalk();
    this._buildPalmsAndProps();
    this._buildHeartOfLights();
    this._buildDanceFloor();
    this._buildFerrisWheel();
    this._buildBonfire();
    this._buildCruiseAndPier();
    this._buildMailbox();
    this._buildMemoryGallery();
    this._buildCouple();
    this._buildHeartBurstPool();

    this.resizeHandler = () => this.onResize();
    window.addEventListener('resize', this.resizeHandler);
  }

  _buildLighting() {
    const hemi = new THREE.HemisphereLight(0xa38cff, 0x6f3c5c, 1.25);
    this.scene.add(hemi);

    const moon = new THREE.DirectionalLight(0xd9e4ff, 1.15);
    moon.position.set(-14, 24, 14);
    moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    moon.shadow.camera.near = 2;
    moon.shadow.camera.far = 65;
    const d = 22;
    moon.shadow.camera.left = -d;
    moon.shadow.camera.right = d;
    moon.shadow.camera.top = d;
    moon.shadow.camera.bottom = -d;
    moon.shadow.bias = -0.0005;
    this.scene.add(moon);

    const pinkRim = new THREE.DirectionalLight(0xff89c4, 0.75);
    pinkRim.position.set(12, 10, -18);
    this.scene.add(pinkRim);

    const hugLight = new THREE.PointLight(0xffcbe4, 0, 12);
    hugLight.position.set(0, 1.8, -1.0);
    this.scene.add(hugLight);
    this.hugGlowLight = hugLight;

    // Soft warm twilight rim light that gently illuminates the couple's hair & clothes
    const coupleFill = new THREE.PointLight(0xffe1f0, 2.2, 10);
    coupleFill.position.set(0, 3.0, 13.0);
    this.scene.add(coupleFill);
    this.coupleFillLight = coupleFill;
  }

  _buildSky() {
    // Smooth dreamy purple-indigo twilight gradient dome
    const skyGeo = new THREE.SphereGeometry(140, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x0c0e32) },
        midColor: { value: new THREE.Color(0x231d5c) },
        horizonColor: { value: new THREE.Color(0x4b2f6f) },
        bottomColor: { value: new THREE.Color(0x162e59) }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.34, max(h, 0.0)));
          col = mix(col, topColor, smoothstep(0.28, 0.85, max(h, 0.0)));
          col = mix(bottomColor, col, smoothstep(-0.18, 0.05, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Twinkling stars
    const starCount = 650;
    const positions = new Float32Array(starCount * 3);
    const phases = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 82 + Math.random() * 40;
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      positions[i * 3 + 1] = Math.cos(phi) * r + 8;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
      phases[i] = Math.random() * Math.PI * 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xfff3dc,
      size: 0.72,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true
    });
    this.starPoints = new THREE.Points(starGeo, starMat);
    this.starPoints.userData.phases = phases;
    this.scene.add(this.starPoints);

    // Soft glowing moon
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff2d6 })
    );
    moonMesh.position.set(-28, 32, -72);
    this.scene.add(moonMesh);

    const moonGlow = new THREE.Mesh(
      new THREE.SphereGeometry(5.6, 20, 20),
      new THREE.MeshBasicMaterial({
        color: 0xffd9f0,
        transparent: true,
        opacity: 0.14,
        depthWrite: false
      })
    );
    moonGlow.position.copy(moonMesh.position);
    this.scene.add(moonGlow);
  }

  _buildOceanAndIsland() {
    // Ocean plane with animated gentle waves
    const oceanGeo = new THREE.PlaneGeometry(240, 240, 48, 48);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x165e94,
      emissive: 0x0b2a4d,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.45
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = -0.35;
    ocean.receiveShadow = true;
    this.scene.add(ocean);

    this.oceanGeo = oceanGeo;
    this.oceanBaseY = oceanGeo.attributes.position.array.slice();

    // Shallow glowing shore halo
    const foam = new THREE.Mesh(
      new THREE.RingGeometry(16.8, 19.6, 64),
      new THREE.MeshBasicMaterial({
        color: 0x76d6ff,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide
      })
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.y = -0.28;
    this.scene.add(foam);

    // Main twilight lavender-blush sandy island
    const islandGeo = new THREE.CylinderGeometry(16.8, 19.2, 1.15, 64, 1);
    const islandMat = new THREE.MeshStandardMaterial({
      color: 0xc89ab8,
      roughness: 0.9,
      metalness: 0.04
    });
    const island = new THREE.Mesh(islandGeo, islandMat);
    island.position.set(0, -0.56, -2.5);
    island.receiveShadow = true;
    this.scene.add(island);

    // Slightly brighter center plaza glow
    const plaza = new THREE.Mesh(
      new THREE.CircleGeometry(10.5, 48),
      new THREE.MeshStandardMaterial({
        color: 0xd9a8c6,
        emissive: 0x3b1f40,
        emissiveIntensity: 0.25,
        roughness: 0.92
      })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(0, 0.03, -3.5);
    plaza.receiveShadow = true;
    this.scene.add(plaza);
  }

  _buildBoardwalk() {
    const group = new THREE.Group();
    const plankMatA = new THREE.MeshStandardMaterial({ color: 0x754e45, roughness: 0.85 });
    const plankMatB = new THREE.MeshStandardMaterial({ color: 0x67433c, roughness: 0.88 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x4b2f2d, roughness: 0.85 });

    // Individual wooden planks from z = 16 down to z = 2.6
    const plankCount = 28;
    for (let i = 0; i < plankCount; i++) {
      const z = 16.0 - i * 0.48;
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(4.1, 0.14, 0.41),
        i % 2 === 0 ? plankMatA : plankMatB
      );
      plank.position.set(0, 0.11, z);
      plank.receiveShadow = true;
      plank.castShadow = true;
      group.add(plank);
    }

    // Side wooden beams
    for (const sx of [-2.12, 2.12]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 13.8), railMat);
      beam.position.set(sx, 0.14, 9.5);
      beam.receiveShadow = true;
      group.add(beam);
    }

    // Warm square wooden lanterns lining the boardwalk + pathway
    const lanternPositions = [
      [-2.35, 13.2], [2.35, 13.2],
      [-2.35, 9.6], [2.35, 9.6],
      [-2.35, 6.0], [2.35, 6.0],
      [-2.6, 2.5], [2.6, 2.5],
      [-3.5, -3.8], [3.5, -3.8],
      [-3.2, -7.2], [3.2, -7.2],
      [-5.6, -2.0], [-7.4, -0.8],
      [5.5, -3.2], [6.8, -4.6]
    ];
    for (const [x, z] of lanternPositions) {
      group.add(this._createLantern(x, z));
    }

    this.scene.add(group);
  }

  _createLantern(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.65, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x3a252a, roughness: 0.8 })
    );
    base.position.y = 0.32;
    base.castShadow = true;
    g.add(base);

    const glow = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.38, 0.28),
      new THREE.MeshBasicMaterial({ color: 0xffd996 })
    );
    glow.position.y = 0.82;
    g.add(glow);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.08, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x2b1b22, roughness: 0.7 })
    );
    cap.position.y = 1.04;
    g.add(cap);

    return g;
  }

  _buildPalmsAndProps() {
    const palmSpots = [
      [-6.8, 10.2, 0.4, 1.05],
      [6.9, 9.6, -0.6, 1.0],
      [-11.8, 3.8, 0.9, 1.15],
      [11.4, 2.2, -0.8, 1.05],
      [-12.8, -6.2, 1.2, 1.05],
      [12.6, -9.8, -1.1, 1.1],
      [-7.2, -14.0, 0.5, 1.0],
      [6.6, -13.6, -0.5, 0.95]
    ];
    for (const [x, z, rot, scale] of palmSpots) {
      this.scene.add(this._createPalmTree(x, z, rot, scale));
    }

    // Faceted purple-slate rocks & teal bushes
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x454166,
      roughness: 0.9,
      flatShading: true
    });
    const bushMat = new THREE.MeshStandardMaterial({
      color: 0x28565d,
      roughness: 0.88,
      flatShading: true
    });

    const rocks = [
      [-4.2, 10.8, 0.95], [4.5, 10.4, 1.0], [-5.2, 3.5, 0.8],
      [4.6, 2.2, 0.9], [-10.2, 8.8, 1.3], [12.8, 7.6, 1.15],
      [-4.8, -9.6, 1.15], [13.8, -1.8, 1.25], [-13.8, -1.5, 1.4],
      [-9.2, -12.6, 1.25], [12.2, -13.2, 1.15]
    ];
    rocks.forEach(([x, z, s], i) => {
      const m = new THREE.Mesh(
        new THREE.DodecahedronGeometry(s * 0.72, 0),
        i % 2 === 0 ? rockMat : bushMat
      );
      m.position.set(x, s * 0.34, z);
      m.scale.set(1.25, 0.72, 1.05);
      m.rotation.set(i * 0.3, i * 0.8, 0);
      m.castShadow = true;
      m.receiveShadow = true;
      this.scene.add(m);
    });
  }

  _createPalmTree(x, z, rotY, scale = 1) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    g.scale.setScalar(scale);

    // Curved segmented trunk
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e45, roughness: 0.9 });
    let px = 0;
    let py = 0;
    for (let i = 0; i < 8; i++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24 - i * 0.015, 0.28 - i * 0.015, 0.95, 7),
        trunkMat
      );
      px += i * 0.055;
      py += 0.78;
      seg.position.set(px, py, 0);
      seg.rotation.z = -0.07 * (i + 1);
      seg.castShadow = true;
      g.add(seg);
    }

    const crown = new THREE.Group();
    crown.position.set(px + 0.12, py + 0.48, 0);
    g.add(crown);

    const frondMat = new THREE.MeshStandardMaterial({
      color: 0x26626a,
      emissive: 0x102833,
      emissiveIntensity: 0.35,
      roughness: 0.75,
      side: THREE.DoubleSide
    });
    const frondCount = 7;
    for (let i = 0; i < frondCount; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / frondCount) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.3, 4), frondMat);
      blade.scale.set(1, 1, 0.16);
      blade.rotation.z = -Math.PI * 0.58;
      blade.position.set(1.45, -0.35, 0);
      blade.castShadow = true;
      pivot.add(blade);
      crown.add(pivot);
      this.palmFronds.push({ pivot, baseZ: 0, phase: i * 0.8 + x });
    }

    return g;
  }

  _buildHeartOfLights() {
    const group = new THREE.Group();
    group.position.set(0, 0.06, -1.0);

    // Heart-shaped ring of glowing pink/white bulbs on the sand
    const bulbCount = 38;
    const bulbGeo = new THREE.SphereGeometry(0.11, 10, 10);
    const bulbMatA = new THREE.MeshBasicMaterial({ color: 0xffd6ec });
    const bulbMatB = new THREE.MeshBasicMaterial({ color: 0xff7fb8 });

    for (let i = 0; i < bulbCount; i++) {
      const t = (i / bulbCount) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hz = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const bulb = new THREE.Mesh(bulbGeo, i % 2 === 0 ? bulbMatA : bulbMatB);
      bulb.position.set(hx * 0.19, 0.08, hz * 0.19);
      group.add(bulb);
    }

    // Soft glowing pink halo arch over the heart
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.045, 10, 64, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xffa6d1, transparent: true, opacity: 0.72 })
    );
    arch.position.set(0, 0.3, -2.1);
    group.add(arch);

    this.scene.add(group);
  }

  _buildDanceFloor() {
    const group = new THREE.Group();
    group.position.set(0, 0.06, -11.0);

    // Colorful glowing dance floor grid
    const cols = 5;
    const rows = 4;
    const tileSize = 1.05;
    const colors = [0xffcf56, 0x56d6ff, 0xff6fb5, 0x9b72ff, 0xff9f56, 0x62f5c5];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const mat = new THREE.MeshStandardMaterial({
          color: colors[(r * cols + c) % colors.length],
          emissive: colors[(r * cols + c) % colors.length],
          emissiveIntensity: 0.75,
          roughness: 0.25
        });
        const tile = new THREE.Mesh(new THREE.BoxGeometry(tileSize - 0.08, 0.08, tileSize - 0.08), mat);
        tile.position.set(
          (c - (cols - 1) / 2) * tileSize,
          0.02,
          (r - (rows - 1) / 2) * tileSize
        );
        group.add(tile);
        this.danceTiles.push({ mat, idx: r * cols + c, baseColor: colors[(r * cols + c) % colors.length] });
      }
    }

    // Stage base + neon arch reading "Dance With Me"
    const stage = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.5, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x2a1f47, roughness: 0.6 })
    );
    stage.position.set(0, 0.25, -3.1);
    group.add(stage);

    const archMesh = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.09, 12, 64, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xffd1f0 })
    );
    archMesh.position.set(0, 0.45, -2.55);
    group.add(archMesh);

    const neonTex = createTextSignTexture('Dance With Me ♡', {
      glow: '#ff69c0',
      color: '#fff0fb',
      font: 'italic 700 104px Georgia, serif'
    });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 1.45),
      new THREE.MeshBasicMaterial({ map: neonTex, transparent: true, depthWrite: false })
    );
    sign.position.set(0, 3.05, -2.35);
    group.add(sign);

    // Colorful vertical equalizer light bars on stage
    const barColors = [0xff5ea8, 0x5be7ff, 0xffd166, 0xa875ff, 0x64f4c8];
    for (let i = 0; i < 5; i++) {
      const barMat = new THREE.MeshBasicMaterial({ color: barColors[i] });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.9, 0.16), barMat);
      bar.position.set((i - 2) * 0.9, 1.5, -2.75);
      group.add(bar);
      this.eqBars.push({ mesh: bar, phase: i * 1.1 });
    }

    this.scene.add(group);
  }

  _buildFerrisWheel() {
    const base = new THREE.Group();
    base.position.set(9.4, 0, -5.8);
    base.rotation.y = -0.35;

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x765fa8,
      roughness: 0.45,
      metalness: 0.35
    });

    const wheelRadius = 5.4;
    const centerY = 6.2;

    // A-frame support legs
    for (const side of [-1.25, 1.25]) {
      for (const tilt of [-0.36, 0.36]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 7.2, 8), frameMat);
        leg.position.set(Math.sin(tilt) * 2.1, centerY * 0.5, side);
        leg.rotation.z = tilt;
        leg.castShadow = true;
        base.add(leg);
      }
    }

    // Center axle
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.0, 12), frameMat);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(0, centerY, 0);
    base.add(axle);

    // Rotating wheel
    const wheel = new THREE.Group();
    wheel.position.set(0, centerY, 0);
    base.add(wheel);
    this.ferrisWheelGroup = wheel;

    // Glowing outer cyan/white neon rims
    for (const sz of [-0.95, 0.95]) {
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(wheelRadius, 0.085, 10, 64),
        new THREE.MeshBasicMaterial({ color: 0xbaf2ff })
      );
      rim.position.z = sz;
      wheel.add(rim);

      const innerRim = new THREE.Mesh(
        new THREE.TorusGeometry(wheelRadius - 0.55, 0.055, 8, 48),
        new THREE.MeshBasicMaterial({ color: 0xf9a8dc })
      );
      innerRim.position.z = sz;
      wheel.add(innerRim);
    }

    const gondolaCount = 10;
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x9b82dc, roughness: 0.4 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x765ec2, roughness: 0.45 });
    const heartTex = createTextSignTexture('♥', {
      width: 128,
      height: 128,
      font: '700 84px sans-serif',
      color: '#fff4fb',
      glow: '#ff90cf',
      blur: 14
    });

    for (let i = 0; i < gondolaCount; i++) {
      // Start index 0 at bottom (-Math.PI / 2)
      const angle = -Math.PI / 2 + (i / gondolaCount) * Math.PI * 2;
      const gx = Math.cos(angle) * wheelRadius;
      const gy = Math.sin(angle) * wheelRadius;

      // Spokes
      for (const sz of [-0.95, 0.95]) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, wheelRadius, 6), frameMat);
        spoke.position.set(gx * 0.5, gy * 0.5, sz);
        spoke.rotation.z = angle - Math.PI / 2;
        wheel.add(spoke);
      }

      // Swinging gondola (counter-rotated each frame to stay upright!)
      const gondola = new THREE.Group();
      gondola.position.set(gx, gy, 0);

      const floor = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 1.35), seatMat);
      floor.position.y = -1.25;
      gondola.add(floor);

      const frontRail = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 0.1), seatMat);
      frontRail.position.set(0, -0.95, 0.65);
      gondola.add(frontRail);

      const backRail = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.68, 0.1), railMat);
      backRail.position.set(0, -0.88, -0.65);
      gondola.add(backRail);

      // Corner posts + canopy (tall generous headroom so chibi hair never clips!)
      for (const px of [-0.7, 0.7]) {
        for (const pz of [-0.6, 0.6]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.98, 6), railMat);
          post.position.set(px, -0.26, pz);
          gondola.add(post);
        }
      }
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.1, 1.54), seatMat);
      canopy.position.y = 0.74;
      gondola.add(canopy);

      // Glowing white heart emblem on front rail
      const heartEmblem = new THREE.Mesh(
        new THREE.PlaneGeometry(0.42, 0.42),
        new THREE.MeshBasicMaterial({ map: heartTex, transparent: true, depthWrite: false })
      );
      heartEmblem.position.set(0, -0.95, 0.72);
      gondola.add(heartEmblem);

      wheel.add(gondola);
      this.ferrisGondolas.push({ group: gondola, baseAngle: angle });
    }

    this.scene.add(base);
    this.ferrisBase = base;
  }

  _buildBonfire() {
    const group = new THREE.Group();
    group.position.set(-7.6, 0.05, 5.8);

    // Stone ring
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c5368, roughness: 0.9, flatShading: true });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneMat);
      stone.position.set(Math.cos(a) * 0.95, 0.14, Math.sin(a) * 0.95);
      stone.scale.set(1.2, 0.7, 1.0);
      group.add(stone);
    }

    // Firewood logs
    const logMat = new THREE.MeshStandardMaterial({ color: 0x4d3128, roughness: 0.9 });
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.35, 7), logMat);
      log.position.y = 0.22;
      log.rotation.z = Math.PI * 0.36;
      log.rotation.y = (i / 4) * Math.PI;
      group.add(log);
    }

    // Animated flame cones
    const flameColors = [0xff6b2c, 0xffaa33, 0xffe885];
    flameColors.forEach((col, i) => {
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.45 - i * 0.11, 1.25 - i * 0.2, 7),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92 })
      );
      flame.position.y = 0.65 + i * 0.08;
      group.add(flame);
      this.bonfireFlames.push({ mesh: flame, baseScaleY: 1, phase: i * 1.6 });
    });

    // Dynamic warm flickering point light
    const fireLight = new THREE.PointLight(0xff9a44, 3.6, 12);
    fireLight.position.set(0, 1.6, 0);
    group.add(fireLight);
    this.bonfireLight = fireLight;

    // Two cozy log benches facing the fire
    for (const [bx, bz, ry] of [[-1.7, 1.35, 0.75], [1.7, 1.35, -0.75]]) {
      const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.0, 10), logMat);
      bench.rotation.z = Math.PI / 2;
      bench.rotation.y = ry;
      bench.position.set(bx, 0.24, bz);
      bench.castShadow = true;
      group.add(bench);
    }

    // Rising glowing embers
    for (let i = 0; i < 18; i++) {
      const ember = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 6, 6),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffd166 : 0xff7b42 })
      );
      ember.position.set((Math.random() - 0.5) * 0.6, Math.random() * 2.5, (Math.random() - 0.5) * 0.6);
      ember.userData = { speed: 0.7 + Math.random() * 0.8, drift: Math.random() * Math.PI * 2 };
      group.add(ember);
      this.embers.push(ember);
    }

    this.scene.add(group);
  }

  _buildCruiseAndPier() {
    // Wooden pier heading back toward ocean cruise
    const pierGroup = new THREE.Group();
    const plankMat = new THREE.MeshStandardMaterial({ color: 0x6b473e, roughness: 0.85 });
    for (let i = 0; i < 10; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.52), plankMat);
      p.position.set(0, 0.1, -16.8 - i * 0.58);
      pierGroup.add(p);
    }
    this.scene.add(pierGroup);

    // Cute illuminated twilight Cruise Boat bobbing in the water
    const boat = new THREE.Group();
    boat.position.set(0, -0.05, -26.2);
    boat.rotation.y = 0.25;

    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.35, 2.8),
      new THREE.MeshStandardMaterial({ color: 0xf6edf7, roughness: 0.45 })
    );
    hull.position.y = 0.55;
    boat.add(hull);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(7.35, 0.28, 2.9),
      new THREE.MeshBasicMaterial({ color: 0xff9ec7 })
    );
    trim.position.y = 1.15;
    boat.add(trim);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 1.25, 2.1),
      new THREE.MeshStandardMaterial({ color: 0x2d2050, roughness: 0.4 })
    );
    cabin.position.y = 1.85;
    boat.add(cabin);

    // Warm glowing cabin windows
    for (let i = -1; i <= 1; i++) {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.52, 2.16),
        new THREE.MeshBasicMaterial({ color: 0xffe09c })
      );
      win.position.set(i * 1.25, 1.9, 0);
      boat.add(win);
    }

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffd2f0 })
    );
    beacon.position.set(0, 3.0, 0);
    boat.add(beacon);

    this.scene.add(boat);
    this.cruiseBoat = boat;
  }

  _buildMailbox() {
    const g = new THREE.Group();
    g.position.set(5.4, 0, 4.6);
    g.rotation.y = -0.5;

    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 1.15, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x56393c, roughness: 0.85 })
    );
    post.position.y = 0.58;
    post.castShadow = true;
    g.add(post);

    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.52, 0.52),
      new THREE.MeshStandardMaterial({ color: 0xf7a4c6, roughness: 0.45 })
    );
    box.position.y = 1.25;
    box.castShadow = true;
    g.add(box);

    // Floating glowing love letter envelope above mailbox
    const env = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.36, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xfff3e6 })
    );
    env.position.y = 2.05;
    g.add(env);
    this.floatingEnvelope = env;

    const seal = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xe64980 })
    );
    seal.position.set(0, 0, 0.045);
    env.add(seal);

    this.scene.add(g);
  }

  _buildMemoryGallery() {
    const memories = this.config.memories || [];

    // Curved Love Gallery neon arch on left side of island
    const galArch = new THREE.Mesh(
      new THREE.TorusGeometry(3.6, 0.06, 10, 48, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xffd1e8, transparent: true, opacity: 0.82 })
    );
    galArch.position.set(-8.6, 0.1, -3.5);
    galArch.rotation.y = Math.PI * 0.38;
    this.scene.add(galArch);

    const galSignTex = createTextSignTexture('Our Memories ♡', {
      glow: '#ff8fd2',
      color: '#fff6fb',
      font: 'italic 700 100px Georgia, serif'
    });
    const galSign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 1.15),
      new THREE.MeshBasicMaterial({ map: galSignTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    galSign.position.set(-8.6, 3.85, -3.5);
    galSign.rotation.y = Math.PI * 0.38;
    this.scene.add(galSign);

    // Predefined romantic spots:
    // First 4 right along the boardwalk path so you see photos as you roam immediately!
    // Next 4 arranged in a glowing semicircular Love Gallery arc!
    const spots = [
      { x: -3.2, z: 9.8, ry: 0.58 },
      { x: 3.2, z: 9.2, ry: -0.58 },
      { x: -3.4, z: 4.9, ry: 0.62 },
      { x: 3.5, z: 4.4, ry: -0.62 },
      { x: -6.8, z: -0.6, ry: 0.85 },
      { x: -9.8, z: -1.8, ry: 1.12 },
      { x: -10.8, z: -4.8, ry: 1.55 },
      { x: -9.2, z: -7.5, ry: 2.02 }
    ];

    memories.forEach((mem, i) => {
      const spot = spots[i % spots.length];
      const extraRing = i >= spots.length ? Math.floor(i / spots.length) * 1.4 : 0;
      const fx = spot.x - Math.sin(spot.ry) * extraRing;
      const fz = spot.z - Math.cos(spot.ry) * extraRing;

      // Create dreamy illustrated fallback immediately
      const fallbackCanvas = createFallbackMemoryCanvas(mem, i);
      this.fallbackDataUrls.set(mem.id || String(i), fallbackCanvas.toDataURL('image/jpeg', 0.88));
      const initialTex = createPolaroidTexture(fallbackCanvas, mem.title, mem.date);

      const frameGroup = new THREE.Group();
      frameGroup.position.set(fx, 0, fz);
      frameGroup.rotation.y = spot.ry;

      // Wooden easel posts
      const postMat = new THREE.MeshStandardMaterial({ color: 0x4f3235, roughness: 0.85 });
      for (const sx of [-0.62, 0.62]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.35, 7), postMat);
        post.position.set(sx, 1.18, -0.06);
        post.castShadow = true;
        frameGroup.add(post);
      }

      // Warm fairy lights on top of frame
      for (let b = -2; b <= 2; b++) {
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.05, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffe0a3 })
        );
        bulb.position.set(b * 0.34, 2.32 + Math.cos(b * 0.6) * 0.05, 0.05);
        frameGroup.add(bulb);
      }

      // Polaroid front face (clickable!)
      const photoGeo = new THREE.PlaneGeometry(1.52, 1.72);
      const photoMat = new THREE.MeshBasicMaterial({ map: initialTex });
      const photoMesh = new THREE.Mesh(photoGeo, photoMat);
      photoMesh.position.set(0, 1.48, 0.03);
      photoMesh.userData = { memoryIndex: i, memory: mem };
      frameGroup.add(photoMesh);

      // Backing card so it looks solid from behind while orbiting
      const back = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.8, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xf7e7dc, roughness: 0.7 })
      );
      back.position.set(0, 1.48, -0.01);
      back.castShadow = true;
      frameGroup.add(back);

      // Subtle glowing halo behind frame so memories beckon softly in twilight
      const glowRing = new THREE.Mesh(
        new THREE.PlaneGeometry(1.88, 2.08),
        new THREE.MeshBasicMaterial({
          color: 0xffb3d6,
          transparent: true,
          opacity: 0.16,
          depthWrite: false
        })
      );
      glowRing.position.set(0, 1.48, -0.045);
      frameGroup.add(glowRing);

      this.scene.add(frameGroup);
      this.photoHitMeshes.push(photoMesh);
      this.photoFrames.push({
        group: frameGroup,
        mesh: photoMesh,
        glowRing,
        pos: new THREE.Vector3(fx, 0, fz),
        memory: mem,
        index: i
      });

      // Attempt to load the real user photo seamlessly!
      if (mem.image) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const tex = createPolaroidTexture(img, mem.title, mem.date);
          photoMat.map = tex;
          photoMat.needsUpdate = true;
          this.resolvedImageUrls.set(mem.id || String(i), mem.image);
          this.callbacks.onPhotoLoaded?.(i, mem.image);
        };
        img.onerror = () => {
          // Keep the dreamy fallback illustration cleanly with zero errors
        };
        img.src = mem.image;
      }
    });
  }

  getMemoryDisplayUrl(index) {
    const mem = (this.config.memories || [])[index];
    if (!mem) return '';
    const key = mem.id || String(index);
    return this.resolvedImageUrls.get(key) || this.fallbackDataUrls.get(key) || mem.image;
  }

  _buildCouple() {
    const couple = new THREE.Group();
    couple.position.copy(this.couplePos);

    this.boy = this._createBoy();
    this.boy.position.set(-0.36, 0, 0);
    couple.add(this.boy);

    this.girl = this._createGirl();
    this.girl.position.set(0.36, 0, 0);
    couple.add(this.girl);

    this.scene.add(couple);
    this.couple = couple;
  }

  _createChibiFace(headGroup, skinMat) {
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1d1424, roughness: 0.15 });
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff8cb3, transparent: true, opacity: 0.55 });

    // Eyes on -Z face (Wait: couple faces -Z when yaw=0 so walking down boardwalk shows their backs,
    // orbiting around or sitting on Ferris wheel shows their cute faces!)
    for (const ex of [-0.14, 0.14]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), eyeMat);
      eye.position.set(ex, 0.0, -0.355);
      headGroup.add(eye);

      const spark = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), sparkMat);
      spark.position.set(ex + 0.016, 0.02, -0.4);
      headGroup.add(spark);

      const blush = new THREE.Mesh(new THREE.CircleGeometry(0.062, 12), blushMat);
      blush.rotation.y = Math.PI;
      blush.position.set(ex * 1.6, -0.075, -0.352);
      headGroup.add(blush);
    }

    // Sweet tiny smile
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x9b465c })
    );
    smile.rotation.z = Math.PI;
    smile.rotation.y = Math.PI;
    smile.position.set(0, -0.095, -0.365);
    headGroup.add(smile);
  }

  _createBoy() {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4ccb2, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2628, roughness: 0.85 });
    const hoodieMat = new THREE.MeshStandardMaterial({ color: 0xc2b9c7, roughness: 0.72 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x262538, roughness: 0.8 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf5f0f2, roughness: 0.55 });

    // Legs
    const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 10), pantsMat);
    leftLeg.position.set(-0.13, 0.28, 0);
    leftLeg.castShadow = true;
    g.add(leftLeg);

    const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 10), pantsMat);
    rightLeg.position.set(0.13, 0.28, 0);
    rightLeg.castShadow = true;
    g.add(rightLeg);

    const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.11, 0.28), shoeMat);
    leftShoe.position.set(-0.13, 0.06, -0.04);
    g.add(leftShoe);

    const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.11, 0.28), shoeMat);
    rightShoe.position.set(0.13, 0.06, -0.04);
    g.add(rightShoe);

    // Body / hoodie
    const body = new THREE.Group();
    body.position.set(0, 0.72, 0);
    g.add(body);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.28, 8, 14), hoodieMat);
    torso.castShadow = true;
    body.add(torso);

    // Cozy hood draped on back (+Z)
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), hoodieMat);
    hood.scale.set(1.1, 0.75, 0.72);
    hood.position.set(0, 0.22, 0.21);
    body.add(hood);

    // Arms
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 6, 10), hoodieMat);
    leftArm.position.set(-0.32, 0.02, 0);
    leftArm.rotation.z = 0.2;
    body.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 6, 10), hoodieMat);
    rightArm.position.set(0.32, 0.02, 0);
    rightArm.rotation.z = -0.35; // Reaches toward girl's hand
    body.add(rightArm);

    // Head
    const head = new THREE.Group();
    head.position.set(0, 0.62, 0);
    body.add(head);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.39, 20, 18), skinMat);
    skull.castShadow = true;
    head.add(skull);

    this._createChibiFace(head, skinMat);

    // Puffy curly dark brown hair (just like the video!)
    const puffs = [
      [0, 0.2, 0.08, 0.36],
      [-0.22, 0.14, 0.16, 0.26],
      [0.22, 0.14, 0.16, 0.26],
      [-0.26, 0.02, 0.18, 0.22],
      [0.26, 0.02, 0.18, 0.22],
      [0, -0.02, 0.28, 0.26],
      [-0.14, 0.24, -0.1, 0.23],
      [0.14, 0.24, -0.1, 0.23],
      [0, 0.28, -0.18, 0.22]
    ];
    for (const [px, py, pz, r] of puffs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), hairMat);
      puff.position.set(px, py, pz);
      puff.castShadow = true;
      head.add(puff);
    }

    g.userData = { body, head, leftLeg, rightLeg, leftArm, rightArm };
    return g;
  }

  _createGirl() {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf6cfba, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x331f24, roughness: 0.85 });
    const dressMat = new THREE.MeshStandardMaterial({ color: 0xfff3f0, roughness: 0.62 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf69bc2, roughness: 0.55 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf7a8c8, roughness: 0.5 });

    // Legs
    const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.22, 6, 10), skinMat);
    leftLeg.position.set(-0.1, 0.25, 0);
    g.add(leftLeg);

    const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.22, 6, 10), skinMat);
    rightLeg.position.set(0.1, 0.25, 0);
    g.add(rightLeg);

    const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.23), shoeMat);
    leftShoe.position.set(-0.1, 0.05, -0.03);
    g.add(leftShoe);

    const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.23), shoeMat);
    rightShoe.position.set(0.1, 0.05, -0.03);
    g.add(rightShoe);

    // Body / cute flared cream dress with pink accent
    const body = new THREE.Group();
    body.position.set(0, 0.68, 0);
    g.add(body);

    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.68, 16), dressMat);
    skirt.position.y = -0.06;
    skirt.castShadow = true;
    body.add(skirt);

    const top = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), pinkMat);
    top.position.y = 0.14;
    body.add(top);

    // Arms
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.25, 6, 10), skinMat);
    leftArm.position.set(-0.27, 0.04, 0);
    leftArm.rotation.z = 0.35; // Reaches toward boy's hand
    body.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.25, 6, 10), skinMat);
    rightArm.position.set(0.27, 0.04, 0);
    rightArm.rotation.z = -0.2;
    body.add(rightArm);

    // Head
    const head = new THREE.Group();
    head.position.set(0, 0.56, 0);
    body.add(head);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.37, 20, 18), skinMat);
    skull.castShadow = true;
    head.add(skull);

    this._createChibiFace(head, skinMat);

    // Cute round pastel-pink glasses matching Manjar!
    const glassesMat = new THREE.MeshStandardMaterial({
      color: 0xffbfd3,
      roughness: 0.25,
      metalness: 0.15
    });
    for (const gx of [-0.145, 0.145]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.016, 8, 22), glassesMat);
      rim.position.set(gx, 0.0, -0.39);
      head.add(rim);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.018), glassesMat);
    bridge.position.set(0, 0.015, -0.39);
    head.add(bridge);

    // Long flowing dark brown hair + cute pastel pink bow ribbon on back!
    const topHair = new THREE.Mesh(new THREE.SphereGeometry(0.39, 18, 16), hairMat);
    topHair.position.set(0, 0.06, 0.07);
    head.add(topHair);

    const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.54, 10, 14), hairMat);
    backHair.scale.set(1.06, 1, 0.52);
    backHair.position.set(0, -0.26, 0.25);
    backHair.castShadow = true;
    head.add(backHair);

    // Cute bangs framing forehead
    for (const bx of [-0.18, 0.18]) {
      const bang = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), hairMat);
      bang.position.set(bx, 0.18, -0.22);
      head.add(bang);
    }

    // Pink bow ribbon on the back of her hair (iconic from the video!)
    const bow = new THREE.Group();
    bow.position.set(0, -0.02, 0.44);
    const loopL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 8), pinkMat);
    loopL.rotation.z = -Math.PI / 2;
    loopL.position.x = -0.11;
    bow.add(loopL);
    const loopR = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 8), pinkMat);
    loopR.rotation.z = Math.PI / 2;
    loopR.position.x = 0.11;
    bow.add(loopR);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), pinkMat);
    bow.add(knot);
    head.add(bow);

    g.userData = { body, head, leftLeg, rightLeg, leftArm, rightArm };
    return g;
  }

  _buildHeartBurstPool() {
    const tex = createTextSignTexture('♥', {
      width: 128,
      height: 128,
      font: '700 92px sans-serif',
      color: '#ff96c8',
      glow: '#ff5ea8',
      blur: 14
    });
    for (let i = 0; i < 16; i++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false })
      );
      s.scale.setScalar(0.32);
      this.scene.add(s);
      this.heartParticles.push({ sprite: s, life: 0, vel: new THREE.Vector3() });
    }
  }

  spawnHeartBurst(origin) {
    for (const p of this.heartParticles) {
      p.life = 1.1 + Math.random() * 0.9;
      p.sprite.position.set(
        origin.x + (Math.random() - 0.5) * 0.9,
        origin.y + 1.1 + Math.random() * 0.4,
        origin.z + (Math.random() - 0.5) * 0.9
      );
      p.vel.set(
        (Math.random() - 0.5) * 1.1,
        1.1 + Math.random() * 1.2,
        (Math.random() - 0.5) * 1.1
      );
    }
  }

  launchFireworks(count = 4) {
    const palettes = [0xff7eb6, 0x73f2ff, 0xffe066, 0xc38cff, 0x80ffbe, 0xff9f68];
    for (let b = 0; b < count; b++) {
      setTimeout(() => {
        const cx = (Math.random() - 0.5) * 20;
        const cy = 9.5 + Math.random() * 6.5;
        const cz = -22 - Math.random() * 10;
        const color = palettes[(b + Math.floor(Math.random() * palettes.length)) % palettes.length];
        const isHeart = b % 2 === 0;
        const n = 44;
        const positions = new Float32Array(n * 3);
        const velocities = [];

        for (let i = 0; i < n; i++) {
          positions[i * 3] = cx;
          positions[i * 3 + 1] = cy;
          positions[i * 3 + 2] = cz;

          if (isHeart) {
            const t = (i / n) * Math.PI * 2;
            const hx = 16 * Math.pow(Math.sin(t), 3) * 0.24;
            const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.24;
            velocities.push(new THREE.Vector3(hx, hy, (Math.random() - 0.5) * 0.6));
          } else {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const spd = 2.6 + Math.random() * 2.2;
            velocities.push(
              new THREE.Vector3(
                Math.sin(phi) * Math.cos(theta) * spd,
                Math.cos(phi) * spd,
                Math.sin(phi) * Math.sin(theta) * spd
              )
            );
          }
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
          color,
          size: 0.42,
          transparent: true,
          opacity: 1,
          depthWrite: false
        });
        const points = new THREE.Points(geo, mat);
        this.scene.add(points);
        this.fireworks.push({ points, geo, mat, velocities, life: 2.3, maxLife: 2.3 });
      }, b * 420);
    }
  }

  setInput(x, y) {
    this.inputVec.x = x;
    this.inputVec.y = y;
    if (Math.abs(x) > 0.08 || Math.abs(y) > 0.08) {
      if (!this.hasMovedOnce) {
        this.hasMovedOnce = true;
        this.callbacks.onFirstMove?.();
      }
      if (this.ferrisState === 'idle' && (this.pose === 'sit' || this.pose === 'hug' || this.pose === 'dance')) {
        this.pose = 'walk';
        this.callbacks.onPoseChange?.('walk');
      }
    }
  }

  setRunning(val) {
    this.isRunning = Boolean(val);
  }

  setPose(poseName) {
    if (this.ferrisState !== 'idle' && poseName !== 'ferris') return;
    this.pose = poseName;
    if (poseName === 'hug') {
      this.spawnHeartBurst(this.couplePos);
    }
    this.callbacks.onPoseChange?.(poseName);
  }

  orbitCamera(dx, dy) {
    this.camYaw -= dx * 0.0065;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.005, 0.08, 0.92);
  }

  toggleFerrisRide() {
    if (this.ferrisState === 'idle') {
      this.ferrisState = 'riding';
      this.pose = 'ferris';
      this.ferrisAngle = 0;
      this.callbacks.onPoseChange?.('ferris');
      this.callbacks.onFerrisState?.('riding');
      this.callbacks.onToast?.(this.config.messages?.ferrisWheel || 'Higher than the stars, right beside you.');
      return 'riding';
    }
    if (this.ferrisState === 'riding') {
      this.ferrisState = 'descending';
      this.callbacks.onFerrisState?.('descending');
      return 'descending';
    }
    return this.ferrisState;
  }

  teleportTo(targetId) {
    if (this.ferrisState !== 'idle') {
      this.ferrisState = 'idle';
      this.pose = 'idle';
      this.callbacks.onFerrisState?.('idle');
    }
    const map = {
      heart: { pos: [0, 0.22, 0.2], yaw: 0 },
      dance: { pos: [0, 0.22, -10.8], yaw: 0 },
      ferris: { pos: [6.8, 0.22, -4.6], yaw: -1.1 },
      bonfire: { pos: [-7.6, 0.22, 7.6], yaw: 0 },
      gallery: { pos: [-6.4, 0.22, -2.5], yaw: 1.2 },
      cruise: { pos: [0, 0.22, -18.2], yaw: 0 }
    };
    const dest = map[targetId];
    if (!dest) return;
    this.couplePos.set(dest.pos[0], dest.pos[1], dest.pos[2]);
    this.coupleYaw = dest.yaw;
    this.camYaw = dest.yaw;
    this.hasMovedOnce = true;
    this.callbacks.onFirstMove?.();
  }

  pickPhotoAt(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.photoHitMeshes, false);
    if (hits.length > 0) {
      return hits[0].object.userData.memoryIndex;
    }
    return -1;
  }

  start() {
    const loop = () => {
      this._rafId = requestAnimationFrame(loop);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.elapsed += dt;
      this._update(dt);
      this.renderer.render(this.scene, this.camera);
    };
    loop();
  }

  _update(dt) {
    const t = this.elapsed;

    // Ocean gentle wave animation
    if (this.oceanGeo && this.oceanBaseY) {
      const pos = this.oceanGeo.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        const bx = this.oceanBaseY[i];
        const bz = this.oceanBaseY[i + 2];
        pos[i + 1] = Math.sin(bx * 0.14 + t * 1.1) * 0.16 + Math.cos(bz * 0.12 + t * 0.85) * 0.14;
      }
      this.oceanGeo.attributes.position.needsUpdate = true;
    }

    // Swaying palm fronds
    for (const f of this.palmFronds) {
      f.pivot.rotation.z = f.baseZ + Math.sin(t * 1.2 + f.phase) * 0.045;
    }

    // Glowing dance tiles pulsing & color cycling
    for (const tile of this.danceTiles) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 3.4 + tile.idx * 0.7);
      tile.mat.emissiveIntensity = 0.45 + pulse * 0.75;
    }
    for (const bar of this.eqBars) {
      const h = 0.45 + 0.9 * Math.abs(Math.sin(t * 3.8 + bar.phase));
      bar.mesh.scale.y = h;
      bar.mesh.position.y = 0.55 + h * 0.85;
    }

    // Bonfire flicker & embers
    for (const fl of this.bonfireFlames) {
      const s = 0.85 + Math.sin(t * 9.5 + fl.phase) * 0.22 + Math.cos(t * 13 + fl.phase) * 0.1;
      fl.mesh.scale.set(1, s, 1);
    }
    if (this.bonfireLight) {
      this.bonfireLight.intensity = 3.2 + Math.sin(t * 8.5) * 0.65;
    }
    for (const em of this.embers) {
      em.position.y += em.userData.speed * dt;
      em.position.x += Math.sin(t * 2 + em.userData.drift) * 0.25 * dt;
      if (em.position.y > 3.2) {
        em.position.y = 0.35;
        em.position.x = (Math.random() - 0.5) * 0.5;
        em.position.z = (Math.random() - 0.5) * 0.5;
      }
    }

    // Cruise boat gentle bob & floating love letter envelope
    if (this.cruiseBoat) {
      this.cruiseBoat.position.y = -0.05 + Math.sin(t * 1.1) * 0.14;
      this.cruiseBoat.rotation.z = Math.sin(t * 0.8) * 0.03;
    }
    if (this.floatingEnvelope) {
      this.floatingEnvelope.position.y = 2.02 + Math.sin(t * 2.1) * 0.12;
      this.floatingEnvelope.rotation.y = t * 0.9;
    }

    // Ferris wheel rotation & gondola counter-rotation
    if (this.ferrisWheelGroup) {
      if (this.ferrisState === 'riding') {
        this.ferrisAngle += dt * 0.28;
      } else if (this.ferrisState === 'descending') {
        const mod = ((this.ferrisAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        if (mod < 0.06 || mod > Math.PI * 2 - 0.06) {
          this.ferrisAngle = 0;
          this.ferrisState = 'idle';
          this.pose = 'idle';
          this.couplePos.set(6.8, 0.22, -4.6);
          this.coupleYaw = -1.1;
          this.callbacks.onFerrisState?.('idle');
        } else {
          this.ferrisAngle += dt * 0.72 * (mod > Math.PI ? 1 : -1);
        }
      } else {
        this.ferrisAngle += dt * 0.11;
      }
      this.ferrisWheelGroup.rotation.z = this.ferrisAngle;
      for (const g of this.ferrisGondolas) {
        g.group.rotation.z = -this.ferrisAngle;
      }
    }

    // Update couple movement & pose animation
    this._updateCouple(dt, t);

    // Update heart particles & glow
    if (this.hugGlowLight) {
      const targetGlow = this.pose === 'hug' ? 3.5 : 0;
      this.hugGlowLight.intensity = THREE.MathUtils.lerp(this.hugGlowLight.intensity, targetGlow, dt * 4);
      this.hugGlowLight.position.set(this.couplePos.x, this.couplePos.y + 1.5, this.couplePos.z);
    }
    if (this.coupleFillLight) {
      this.coupleFillLight.position.set(
        this.couple.position.x + Math.sin(this.camYaw) * 2.5,
        this.couple.position.y + 2.8,
        this.couple.position.z + Math.cos(this.camYaw) * 2.8
      );
    }
    for (const p of this.heartParticles) {
      if (p.life > 0) {
        p.life -= dt;
        p.sprite.position.addScaledVector(p.vel, dt);
        p.sprite.material.opacity = Math.max(0, Math.min(1, p.life));
      } else {
        p.sprite.material.opacity = 0;
      }
    }

    // Update fireworks
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.life -= dt;
      if (fw.life <= 0) {
        this.scene.remove(fw.points);
        fw.geo.dispose();
        fw.mat.dispose();
        this.fireworks.splice(i, 1);
        continue;
      }
      const arr = fw.geo.attributes.position.array;
      for (let j = 0; j < fw.velocities.length; j++) {
        fw.velocities[j].y -= 2.2 * dt; // Gravity
        fw.velocities[j].multiplyScalar(0.985);
        arr[j * 3] += fw.velocities[j].x * dt;
        arr[j * 3 + 1] += fw.velocities[j].y * dt;
        arr[j * 3 + 2] += fw.velocities[j].z * dt;
      }
      fw.geo.attributes.position.needsUpdate = true;
      fw.mat.opacity = fw.life / fw.maxLife;
    }

    // Softly highlight nearest photo frame
    this._checkZonesAndPhotos(t);

    // Smooth camera tracking
    this._updateCamera(dt);
  }

  _updateCouple(dt, t) {
    if (!this.couple || !this.boy || !this.girl) return;

    if (this.ferrisState !== 'idle' && this.ferrisGondolas.length > 0) {
      // Seat couple snugly inside gondola 0 with legs bent and generous headroom!
      const gWorld = new THREE.Vector3();
      this.ferrisGondolas[0].group.getWorldPosition(gWorld);
      this.couple.position.set(gWorld.x, gWorld.y - 1.38, gWorld.z);
      this.couple.rotation.y = this.ferrisBase.rotation.y + Math.PI; // Faces outward toward camera!
      this.boy.position.set(-0.3, -0.1, 0);
      this.girl.position.set(0.3, -0.1, 0);
      this.boy.rotation.y = 0;
      this.girl.rotation.y = 0;
      this.boy.userData.body.rotation.set(0, 0, 0);
      this.girl.userData.body.rotation.set(0, 0, 0);
      this.boy.userData.leftLeg.rotation.x = Math.PI * 0.4;
      this.boy.userData.rightLeg.rotation.x = Math.PI * 0.4;
      this.girl.userData.leftLeg.rotation.x = Math.PI * 0.4;
      this.girl.userData.rightLeg.rotation.x = Math.PI * 0.4;
      this.boy.userData.head.rotation.set(0.02, 0, -0.05);
      this.girl.userData.head.rotation.set(0.02, 0, 0.22);
      return;
    }

    // Ground roaming movement relative to camera yaw
    const mag = Math.hypot(this.inputVec.x, this.inputVec.y);
    if (mag > 0.06) {
      const speed = this.isRunning ? 7.2 : 3.9;
      const forward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
      const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
      const move = new THREE.Vector3()
        .addScaledVector(right, this.inputVec.x)
        .addScaledVector(forward, this.inputVec.y);
      if (move.lengthSq() > 1) move.normalize();

      this.couplePos.x += move.x * speed * dt;
      this.couplePos.z += move.z * speed * dt;

      // Keep couple smoothly on island OR boardwalk OR back pier
      const onBoardwalk = Math.abs(this.couplePos.x) < 1.85 && this.couplePos.z >= 1 && this.couplePos.z <= 15.6;
      const onPier = Math.abs(this.couplePos.x) < 1.45 && this.couplePos.z <= -15 && this.couplePos.z >= -21.2;
      if (!onBoardwalk && !onPier) {
        const dx = this.couplePos.x;
        const dz = this.couplePos.z + 2.5;
        const dist = Math.hypot(dx, dz);
        const maxR = 14.8;
        if (dist > maxR) {
          this.couplePos.x = (dx / dist) * maxR;
          this.couplePos.z = (dz / dist) * maxR - 2.5;
        }
      }

      const targetYaw = Math.atan2(-move.x, -move.z);
      let diff = targetYaw - this.coupleYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.coupleYaw += diff * Math.min(1, dt * 10);

      this.walkPhase += dt * (this.isRunning ? 12.5 : 8.2);
      if (this.pose !== 'run' && this.pose !== 'walk') {
        this.pose = this.isRunning ? 'run' : 'walk';
      }
    } else if (this.pose === 'walk' || this.pose === 'run') {
      this.pose = 'idle';
    }

    // Ground height (slightly raised on wooden boardwalk)
    const targetY = Math.abs(this.couplePos.x) < 2.05 && this.couplePos.z > 2.2 ? 0.18 : 0.05;
    this.couplePos.y = THREE.MathUtils.lerp(this.couplePos.y, targetY, dt * 10);

    this.couple.position.copy(this.couplePos);
    this.couple.rotation.y = this.coupleYaw;

    // Reset & apply adorable character animations
    const b = this.boy.userData;
    const g = this.girl.userData;

    if (this.pose === 'hug') {
      this.boy.position.lerp(new THREE.Vector3(-0.27, 0, 0), dt * 6);
      this.girl.position.lerp(new THREE.Vector3(0.27, 0, 0), dt * 6);
      this.boy.rotation.y = THREE.MathUtils.lerp(this.boy.rotation.y, -Math.PI * 0.46, dt * 7);
      this.girl.rotation.y = THREE.MathUtils.lerp(this.girl.rotation.y, Math.PI * 0.46, dt * 7);
      b.body.position.y = 0.72 + Math.sin(t * 2.4) * 0.02;
      g.body.position.y = 0.68 + Math.sin(t * 2.4 + 0.5) * 0.02;
      b.head.rotation.z = Math.sin(t * 1.4) * 0.05 - 0.08;
      g.head.rotation.z = -Math.sin(t * 1.4) * 0.05 + 0.1;
      b.leftLeg.rotation.x = 0;
      b.rightLeg.rotation.x = 0;
      g.leftLeg.rotation.x = 0;
      g.rightLeg.rotation.x = 0;
      b.leftArm.rotation.x = -0.65;
      b.rightArm.rotation.x = -0.65;
      g.leftArm.rotation.x = -0.65;
      g.rightArm.rotation.x = -0.65;
    } else if (this.pose === 'dance') {
      const sway = Math.sin(t * 4.5) * 0.18;
      const bounce = Math.abs(Math.sin(t * 4.5)) * 0.12;
      this.boy.position.lerp(new THREE.Vector3(-0.34, bounce, 0), dt * 8);
      this.girl.position.lerp(new THREE.Vector3(0.34, bounce * 0.9, 0), dt * 8);
      this.boy.rotation.y = THREE.MathUtils.lerp(this.boy.rotation.y, -Math.PI * 0.42 + sway * 0.8, dt * 6);
      this.girl.rotation.y = THREE.MathUtils.lerp(this.girl.rotation.y, Math.PI * 0.42 + sway * 0.8, dt * 6);
      b.body.rotation.z = sway;
      g.body.rotation.z = -sway;
      b.head.rotation.z = -sway * 0.4;
      g.head.rotation.z = sway * 0.5;
      b.leftLeg.rotation.x = Math.sin(t * 4.5) * 0.25;
      b.rightLeg.rotation.x = -Math.sin(t * 4.5) * 0.25;
      g.leftLeg.rotation.x = -Math.sin(t * 4.5) * 0.25;
      g.rightLeg.rotation.x = Math.sin(t * 4.5) * 0.25;
      b.leftArm.rotation.x = -0.45 + Math.sin(t * 4.5) * 0.35;
      g.rightArm.rotation.x = -0.45 - Math.sin(t * 4.5) * 0.35;
    } else if (this.pose === 'sit') {
      this.boy.position.lerp(new THREE.Vector3(-0.3, -0.26, 0), dt * 7);
      this.girl.position.lerp(new THREE.Vector3(0.28, -0.26, 0), dt * 7);
      this.boy.rotation.y = THREE.MathUtils.lerp(this.boy.rotation.y, 0, dt * 7);
      this.girl.rotation.y = THREE.MathUtils.lerp(this.girl.rotation.y, 0, dt * 7);
      b.body.rotation.z = 0;
      g.body.rotation.z = 0.08;
      // Girl gently leans her head on boy's shoulder (matching video 00:03-00:05!)
      b.head.rotation.z = -0.05;
      g.head.rotation.z = 0.28;
      b.leftLeg.rotation.x = Math.PI * 0.42;
      b.rightLeg.rotation.x = Math.PI * 0.42;
      g.leftLeg.rotation.x = Math.PI * 0.42;
      g.rightLeg.rotation.x = Math.PI * 0.42;
      b.leftArm.rotation.x = -0.25;
      g.rightArm.rotation.x = -0.25;
    } else {
      // Idle / Walk / Run holding hands!
      const isMoving = mag > 0.06;
      const swing = isMoving ? Math.sin(this.walkPhase) * (this.isRunning ? 0.62 : 0.42) : 0;
      const bob = isMoving ? Math.abs(Math.cos(this.walkPhase)) * (this.isRunning ? 0.1 : 0.06) : Math.sin(t * 2) * 0.018;

      this.boy.position.lerp(new THREE.Vector3(-0.35, bob, 0), dt * 9);
      this.girl.position.lerp(new THREE.Vector3(0.35, bob * 0.92, 0), dt * 9);
      this.boy.rotation.y = THREE.MathUtils.lerp(this.boy.rotation.y, 0, dt * 8);
      this.girl.rotation.y = THREE.MathUtils.lerp(this.girl.rotation.y, 0, dt * 8);

      b.body.rotation.set(isMoving && this.isRunning ? -0.14 : 0, 0, 0);
      g.body.rotation.set(isMoving && this.isRunning ? -0.12 : 0, 0, 0);
      b.head.rotation.set(0, 0, Math.sin(t * 1.4) * 0.03);
      g.head.rotation.set(0, 0, -Math.sin(t * 1.4) * 0.03);

      b.leftLeg.rotation.x = swing;
      b.rightLeg.rotation.x = -swing;
      g.leftLeg.rotation.x = -swing;
      g.rightLeg.rotation.x = swing;

      b.leftArm.rotation.x = -swing * 0.85;
      b.rightArm.rotation.x = 0.05; // Holding hand
      g.leftArm.rotation.x = 0.05;  // Holding hand
      g.rightArm.rotation.x = swing * 0.85;
    }
  }

  _checkZonesAndPhotos(t) {
    // Check nearest interactive zone
    let bestZone = null;
    let bestDist = Infinity;

    if (this.ferrisState !== 'idle') {
      bestZone = {
        id: 'ferris',
        label: 'FERRIS WHEEL',
        button: this.ferrisState === 'descending' ? 'Coming down…' : 'Exit Wheel'
      };
    } else {
      for (const z of this.zones) {
        const d = Math.hypot(this.couplePos.x - z.pos.x, this.couplePos.z - z.pos.z);
        if (d < z.radius && d < bestDist) {
          bestDist = d;
          bestZone = z;
        }
      }
    }

    // Check nearest photo stand (so roaming near photos prompts "View Memory"!)
    let bestPhoto = null;
    let bestPhotoDist = Infinity;
    for (const pf of this.photoFrames) {
      const d = Math.hypot(this.couplePos.x - pf.pos.x, this.couplePos.z - pf.pos.z);
      pf.glowRing.material.opacity = d < 3.4 ? 0.42 + Math.sin(t * 4) * 0.14 : 0.15;
      if (d < 3.1 && d < bestPhotoDist && this.ferrisState === 'idle') {
        bestPhotoDist = d;
        bestPhoto = pf;
      }
    }

    if (bestPhoto && !bestZone) {
      bestZone = {
        id: 'photo',
        label: (bestPhoto.memory.title || 'OUR MEMORY').toUpperCase(),
        button: 'View Memory 📸',
        memoryIndex: bestPhoto.index
      };
    }

    const prevKey = this.activeZone ? `${this.activeZone.id}:${this.activeZone.button}:${this.activeZone.memoryIndex ?? ''}` : '';
    const nextKey = bestZone ? `${bestZone.id}:${bestZone.button}:${bestZone.memoryIndex ?? ''}` : '';
    if (prevKey !== nextKey) {
      this.activeZone = bestZone;
      this.callbacks.onZoneChange?.(bestZone);
    }
  }

  _updateCamera(dt) {
    if (this.ferrisState !== 'idle' && this.ferrisGondolas.length > 0) {
      const gWorld = new THREE.Vector3();
      this.ferrisGondolas[0].group.getWorldPosition(gWorld);
      const yaw = this.ferrisBase.rotation.y;
      const desiredTarget = new THREE.Vector3(gWorld.x, gWorld.y - 0.55, gWorld.z);
      const desiredPos = new THREE.Vector3(
        gWorld.x - Math.sin(yaw) * 4.5,
        gWorld.y - 0.15,
        gWorld.z + Math.cos(yaw) * 4.5
      );
      this.camTarget.lerp(desiredTarget, dt * 4);
      this.camPosSmooth.lerp(desiredPos, dt * 3.5);
      this.camera.position.copy(this.camPosSmooth);
      this.camera.lookAt(this.camTarget);
      return;
    }

    const desiredTarget = new THREE.Vector3(
      this.couplePos.x,
      this.couplePos.y + 2.05,
      this.couplePos.z - 0.5
    );
    const desiredPos = new THREE.Vector3(
      desiredTarget.x + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
      desiredTarget.y + Math.sin(this.camPitch) * this.camDist + 0.45,
      desiredTarget.z + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist
    );

    this.camTarget.lerp(desiredTarget, Math.min(1, dt * 7));
    this.camPosSmooth.lerp(desiredPos, Math.min(1, dt * 6));
    this.camera.position.copy(this.camPosSmooth);
    this.camera.lookAt(this.camTarget);
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}

import * as THREE from 'three';

export interface CatCloudBuffers {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  randoms: Float32Array;
  regions: Float32Array;
  sizes: Float32Array;
  count: number;
}

function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function valueNoise2D(x: number, y: number): number {
  return (
    Math.sin(x * 4.1 + Math.cos(y * 3.3)) * 0.5 +
    Math.sin(x * 8.3 - y * 5.7) * 0.3 +
    Math.cos(x * 12.1 + y * 10.3) * 0.2
  );
}

/**
 * Generates a realistic 3D seated ginger-and-white tabby cat point cloud
 * matching the reference sculpture:
 * - Facing slightly left-front, alert ears with white inner tufts
 * - Expressive golden-amber eyes with dark slit pupils, white blaze & muzzle, pink nose
 * - Plush white chest bib, white front legs, and 4 white paws together
 * - Warm ginger-orange striped shoulders, curved back, haunch, and ringed wrapped tail
 */
export function buildCatPointCloud(targetCount: number): CatCloudBuffers {
  const rand = createSeededRandom(20261209);

  const positions = new Float32Array(targetCount * 3);
  const normals = new Float32Array(targetCount * 3);
  const colors = new Float32Array(targetCount * 3);
  const randoms = new Float32Array(targetCount * 3);
  const regions = new Float32Array(targetCount);
  const sizes = new Float32Array(targetCount);

  let idx = 0;

  // Authentic ginger-and-white tabby palette tuned for crisp sculptural contrast on white
  const cGingerBase = new THREE.Color('#df6820');
  const cGingerBright = new THREE.Color('#f29238');
  const cGingerStripe = new THREE.Color('#9a3412');
  const cWhiteFur = new THREE.Color('#f4efe7');
  const cCreamShadow = new THREE.Color('#c8bfb3');
  const cEarInner = new THREE.Color('#efe7dc');
  const cNosePink = new THREE.Color('#ee8272');
  const cEyeAmber = new THREE.Color('#e58d00');
  const cEyeBright = new THREE.Color('#fbbf24');
  const cPupilDark = new THREE.Color('#170e07');
  const cWhisker = new THREE.Color('#94a3b8');
  const cGroundShadow = new THREE.Color('#94a3b8');
  const _tmpColor = new THREE.Color();

  const pushPoint = (
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    color: THREE.Color,
    region: number,
    size: number,
  ) => {
    if (idx >= targetCount) return;
    const i3 = idx * 3;
    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;

    const len = Math.hypot(nx, ny, nz) || 1;
    normals[i3] = nx / len;
    normals[i3 + 1] = ny / len;
    normals[i3 + 2] = nz / len;

    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;

    randoms[i3] = rand() * Math.PI * 2;
    randoms[i3 + 1] = (rand() - 0.5) * 2.0;
    randoms[i3 + 2] = (rand() - 0.5) * 2.0;

    regions[idx] = region;
    sizes[idx] = size;
    idx++;
  };

  const sampleGingerTabby = (
    x: number,
    y: number,
    z: number,
    stripePhase: number,
    creamMix = 0,
  ): THREE.Color => {
    const n = valueNoise2D(x * 2.4, y * 2.4 + z * 1.8);
    const wave = Math.sin(stripePhase + n * 1.35);
    const darkStripe = THREE.MathUtils.smoothstep(wave, 0.25, 0.72);
    const creamStripe = THREE.MathUtils.smoothstep(-wave, 0.45, 0.85);

    _tmpColor.copy(cGingerBase).lerp(cGingerBright, 0.35 + n * 0.25);
    _tmpColor.lerp(cGingerStripe, darkStripe * 0.75);
    _tmpColor.lerp(cWhiteFur, creamStripe * 0.55);
    if (creamMix > 0) {
      _tmpColor.lerp(cWhiteFur, creamMix);
    }
    return _tmpColor;
  };

  // Proportional budgets
  const nHead = Math.floor(targetCount * 0.23);
  const nEars = Math.floor(targetCount * 0.08);
  const nFace = Math.floor(targetCount * 0.05);
  const nTorso = Math.floor(targetCount * 0.34);
  const nForelegs = Math.floor(targetCount * 0.14);
  const nTail = Math.floor(targetCount * 0.10);
  const nShadow = Math.floor(targetCount * 0.035);

  // Head center & facing slightly left-front (-X, +Z) just like reference image
  const headCenter = new THREE.Vector3(-0.08, 0.54, 0.14);
  const headYaw = 0.18;
  const cosHY = Math.cos(headYaw);
  const sinHY = Math.sin(headYaw);

  const toHeadWorld = (
    lx: number,
    ly: number,
    lz: number,
  ): [number, number, number] => [
    headCenter.x + lx * cosHY - lz * sinHY,
    headCenter.y + ly,
    headCenter.z + lx * sinHY + lz * cosHY,
  ];
  const dirHeadWorld = (
    lx: number,
    ly: number,
    lz: number,
  ): [number, number, number] => [
    lx * cosHY - lz * sinHY,
    ly,
    lx * sinHY + lz * cosHY,
  ];

  // 1. SCULPTED HEAD WITH WHITE INVERTED-V BLAZE, MUZZLE & GINGER M-STRIPES
  for (let i = 0; i < nHead; i++) {
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const dx = s * Math.cos(theta);
    const dy = u;
    const dz = s * Math.sin(theta);

    let rx = 0.285;
    let ry = 0.245;
    let rz = 0.275;

    // Soft round feline cheeks
    const cheekMask =
      Math.exp(-Math.pow((dy + 0.16) / 0.34, 2)) *
      Math.exp(-Math.pow((Math.abs(dx) - 0.72) / 0.38, 2));
    rx += cheekMask * 0.048;

    // Gentle flattening between ears
    if (dy > 0.45 && Math.abs(dx) < 0.55) {
      ry -= (dy - 0.45) * 0.038;
    }

    // Forward nose bridge & rounded muzzle
    const muzzleMask =
      dz > 0.3
        ? Math.exp(-Math.pow(dx / 0.38, 2)) *
          Math.exp(-Math.pow((dy + 0.18) / 0.35, 2)) *
          ((dz - 0.3) / 0.7)
        : 0;
    rz += muzzleMask * 0.13;

    // Paired whisker pads
    const padMask =
      dz > 0.55
        ? Math.exp(-Math.pow((Math.abs(dx) - 0.2) / 0.16, 2)) *
          Math.exp(-Math.pow((dy + 0.24) / 0.18, 2)) *
          ((dz - 0.55) / 0.45)
        : 0;
    rz += padMask * 0.04;

    // Carve eye openings so expressive golden eyes + dark eyelids pop
    if (
      dz > 0.45 &&
      Math.abs(Math.abs(dx) - 0.35) < 0.16 &&
      Math.abs(dy - 0.07) < 0.12 &&
      rand() < 0.88
    ) {
      continue;
    }

    const shell = rand() < 0.92 ? 0.94 + 0.07 * rand() : 0.65 + 0.28 * rand();
    const lx = dx * rx * shell;
    const ly = dy * ry * shell;
    const lz = dz * rz * shell;

    const [wx, wy, wz] = toHeadWorld(lx, ly, lz);
    const [wnx, wny, wnz] = dirHeadWorld(dx / rx, dy / ry, dz / rz);

    // Inverted-V white facial blaze: narrow between eyes, widening across muzzle & chin
    const blazeWidth =
      dy > 0.38
        ? -1
        : dy > 0.0
          ? 0.13 - dy * 0.24
          : 0.24 + (-dy) * 0.52;
    const isWhiteMask =
      dz > 0.22 &&
      (Math.abs(dx) < blazeWidth || (dy < -0.32 && dz > 0.32));

    const col = isWhiteMask
      ? _tmpColor.copy(cWhiteFur).lerp(cCreamShadow, dy < -0.38 || Math.abs(dx) > 0.3 ? 0.45 : 0.14)
      : sampleGingerTabby(
          wx,
          wy,
          wz,
          dx * 24.0 + dy * 10.0,
          dy < -0.45 ? 0.45 : 0.0,
        );

    pushPoint(wx, wy, wz, wnx, wny, wnz, col, 1.0, 0.94 + rand() * 0.42);
  }

  // 2. POINTED EARS (Ginger outer back + White fluffy inner tufts)
  for (let i = 0; i < nEars; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const h = Math.pow(rand(), 0.74);

    const baseX = side * 0.17;
    const baseY = 0.18;
    const baseZ = -0.01;

    const tipX = side * 0.29;
    const tipY = 0.48;
    const tipZ = 0.01;

    const cx = THREE.MathUtils.lerp(baseX, tipX, h);
    const cy = THREE.MathUtils.lerp(baseY, tipY, h);
    const cz = THREE.MathUtils.lerp(baseZ, tipZ, h);

    const widthX = (1 - h) * 0.12 + 0.014;
    const depthZ = (1 - h) * 0.09 + 0.012;

    const theta = rand() * Math.PI * 2;
    const isInnerFront = Math.sin(theta) > 0.15;
    const rim = 0.85 + 0.15 * rand();

    const lx = cx + Math.cos(theta) * widthX * rim;
    const ly = cy + (rand() - 0.5) * 0.014;
    const lz = cz + Math.sin(theta) * depthZ * rim;

    const [wx, wy, wz] = toHeadWorld(lx, ly, lz);
    const [wnx, wny, wnz] = dirHeadWorld(
      Math.cos(theta) * 0.75 + side * 0.25,
      0.32,
      Math.sin(theta),
    );

    const col = isInnerFront
      ? _tmpColor.copy(cEarInner).lerp(cGingerBright, 0.18)
      : _tmpColor.copy(cGingerBase).lerp(cGingerStripe, h * 0.35);

    pushPoint(wx, wy, wz, wnx, wny, wnz, col, 1.0, 0.94 + rand() * 0.45);
  }

  // 3. EXPRESSIVE AMBER EYES, PINK NOSE & DELICATE WHISKERS
  const nEyes = Math.floor(nFace * 0.56);
  const nNose = Math.floor(nFace * 0.16);
  const nWhiskers = nFace - nEyes - nNose;

  for (let i = 0; i < nEyes; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const roll = rand();
    const eyeCx = side * 0.112;
    const eyeCy = 0.018;
    const eyeCz = 0.258;
    const tilt = side * 0.18;

    if (roll < 0.16) {
      // Pure white specular catchlight
      const [wx, wy, wz] = toHeadWorld(
        eyeCx - side * 0.015,
        eyeCy + 0.015,
        eyeCz + 0.014,
      );
      pushPoint(wx, wy, wz, 0, 0.2, 1, cWhiteFur, 2.0, 1.25);
    } else if (roll < 0.46) {
      // Dark almond eyelid rim + vertical slit pupil
      if (rand() < 0.56) {
        const t = rand() * Math.PI * 2;
        const lx = Math.cos(t) * 0.052;
        const ly = Math.sin(t) * 0.04;
        const rx = lx * Math.cos(tilt) - ly * Math.sin(tilt);
        const ry = lx * Math.sin(tilt) + ly * Math.cos(tilt);
        const [wx, wy, wz] = toHeadWorld(
          eyeCx + rx,
          eyeCy + ry,
          eyeCz - Math.abs(lx) * 0.25,
        );
        pushPoint(wx, wy, wz, side * 0.15, Math.sin(t) * 0.4, 0.95, cPupilDark, 2.0, 1.05);
      } else {
        // Vertical slit pupil
        const px = (rand() - 0.5) * 0.014;
        const py = (rand() - 0.5) * 0.05;
        const [wx, wy, wz] = toHeadWorld(eyeCx + px, eyeCy + py, eyeCz + 0.008);
        pushPoint(wx, wy, wz, 0, 0, 1, cPupilDark, 2.0, 1.12);
      }
    } else {
      // Vivid golden-amber iris
      const ang = rand() * Math.PI * 2;
      const r = 0.35 + 0.62 * Math.sqrt(rand());
      const lx = Math.cos(ang) * 0.046 * r;
      const ly = Math.sin(ang) * 0.036 * r;
      if (Math.abs(lx) < 0.008 && Math.abs(ly) < 0.026) continue;
      const [wx, wy, wz] = toHeadWorld(
        eyeCx + lx,
        eyeCy + ly,
        eyeCz + 0.002 - Math.abs(lx) * 0.2,
      );
      const col = _tmpColor.copy(cEyeAmber).lerp(cEyeBright, rand() * 0.48);
      pushPoint(wx, wy, wz, lx * 2, ly * 2, 0.95, col, 2.0, 1.1);
    }
  }

  for (let i = 0; i < nNose; i++) {
    const u = rand();
    const lx = (rand() - 0.5) * 0.052 * (1 - u * 0.8);
    const ly = -0.055 - u * 0.028;
    const lz = 0.365 - Math.abs(lx) * 0.25;
    const [wx, wy, wz] = toHeadWorld(lx, ly, lz);
    pushPoint(wx, wy, wz, lx * 2, 0.1, 0.95, cNosePink, 2.0, 1.02);
  }

  for (let i = 0; i < nWhiskers; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const strand = i % 3;
    const t = rand();
    const ly = -0.072 - strand * 0.014 - Math.pow(t, 1.4) * 0.035;
    const lx = side * (0.075 + t * 0.32);
    const lz = 0.31 - t * 0.09;
    const [wx, wy, wz] = toHeadWorld(lx, ly, lz);
    pushPoint(wx, wy, wz, side * 0.5, 0.2, 0.85, cWhisker, 4.0, 0.68);
  }

  // 4. SEATED BODY: WHITE CHEST BIB + GINGER TABBY BACK, SHOULDERS & RIGHT HAUNCH
  const bodyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, -0.70, -0.10), // seated rump/haunch (shifted right)
    new THREE.Vector3(0.18, -0.40, -0.06), // lower back
    new THREE.Vector3(0.06, -0.06, 0.02),  // mid torso
    new THREE.Vector3(-0.04, 0.18, 0.08),  // upper chest/shoulders
    new THREE.Vector3(-0.07, 0.34, 0.11),  // neck
  ]);

  for (let i = 0; i < nTorso; i++) {
    const t = Math.pow(rand(), 0.9);
    const center = bodyCurve.getPoint(t);

    let rx =
      t < 0.45
        ? THREE.MathUtils.lerp(0.38, 0.33, t / 0.45)
        : THREE.MathUtils.lerp(0.33, 0.19, (t - 0.45) / 0.55);
    let rz =
      t < 0.45
        ? THREE.MathUtils.lerp(0.37, 0.32, t / 0.45)
        : THREE.MathUtils.lerp(0.32, 0.19, (t - 0.45) / 0.55);

    const angle = rand() * Math.PI * 2;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Rounded seated right haunch fullness
    const haunchPush =
      t < 0.45 && cosA > 0
        ? Math.exp(-Math.pow((t - 0.20) / 0.18, 2)) * cosA * 0.08
        : 0;
    rx += haunchPush;

    // Plush white chest swell on front (+Z)
    const chestPush =
      sinA > 0
        ? Math.exp(-Math.pow((t - 0.68) / 0.22, 2)) * sinA * 0.07
        : 0;

    const rad = rand() < 0.92 ? 0.93 + 0.08 * rand() : 0.6 + 0.3 * rand();

    const px = center.x + cosA * rx * rad;
    const py = center.y + (rand() - 0.5) * 0.045;
    const pz = center.z + sinA * rz * rad + chestPush;

    // Determine white chest bib vs ginger tabby back/shoulders (matching reference photo!)
    // Front chest (+Z) and lower-left front are plush white; right shoulder & back are ginger tabby
    const isChestBib =
      sinA > 0.12 &&
      (cosA < 0.35 + (1 - t) * 0.15) &&
      !(t > 0.58 && t < 0.85 && cosA > 0.22); // ginger shoulder saddle on right!

    const isLowerHaunchWhite = t < 0.18 && sinA > 0.05;

    const col =
      isChestBib || isLowerHaunchWhite
        ? _tmpColor.copy(cWhiteFur).lerp(cCreamShadow, (1 - Math.max(0, sinA)) * 0.45 + 0.1)
        : sampleGingerTabby(
            px,
            py,
            pz,
            py * 16.0 + px * 11.0,
            sinA > 0 ? 0.12 : 0.0,
          );

    pushPoint(
      px,
      py,
      pz,
      cosA / rx,
      0.08,
      sinA / rz,
      col,
      0.0,
      0.92 + rand() * 0.42,
    );
  }

  // 5. FOUR WHITE FRONT LEGS & ROUNDED PAWS TOGETHER
  for (let i = 0; i < nForelegs; i++) {
    const roll = rand();
    if (roll < 0.64) {
      // Two neat upright white front legs side-by-side
      const legSide = i % 2 === 0 ? -1 : 1;
      const t = rand();
      const xBase =
        legSide === -1
          ? THREE.MathUtils.lerp(-0.18, -0.15, t)
          : THREE.MathUtils.lerp(0.02, -0.01, t);
      const yBase = THREE.MathUtils.lerp(0.04, -0.84, t);
      const zBase = THREE.MathUtils.lerp(0.22, 0.26, t);
      const r = THREE.MathUtils.lerp(0.095, 0.068, t);
      const ang = rand() * Math.PI * 2;
      const rad = 0.9 + 0.12 * rand();
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);

      const px = xBase + cosA * r * rad;
      const py = yBase;
      const pz = zBase + sinA * r * rad;

      // Subtle ginger sleeve touch at very top-right shoulder
      const col =
        legSide === 1 && t < 0.16 && cosA > 0.2
          ? sampleGingerTabby(px, py, pz, py * 14.0)
          : _tmpColor.copy(cWhiteFur).lerp(cCreamShadow, sinA < 0 ? 0.48 : 0.16);

      pushPoint(px, py, pz, cosA, 0.02, sinA, col, 0.0, 0.9 + rand() * 0.4);
    } else if (roll < 0.86) {
      // Front paws planted neatly side by side
      const legSide = i % 2 === 0 ? -1 : 1;
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const r = 0.9 + 0.1 * rand();
      const cx = legSide === -1 ? -0.15 : -0.01;
      const px = cx + s * Math.cos(th) * 0.072 * r;
      const py = -0.875 + u * 0.048 * r;
      const pz = 0.305 + s * Math.sin(th) * 0.105 * r;
      const col = _tmpColor.copy(cWhiteFur).lerp(cCreamShadow, u < 0 ? 0.52 : 0.18);
      pushPoint(px, py, pz, s * Math.cos(th), u, s * Math.sin(th), col, 0.0, 0.92 + rand() * 0.38);
    } else {
      // Tucked hind paws peeking beside the front legs (left & right!)
      const side = rand() < 0.35 ? -1 : 1;
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const r = 0.9 + 0.1 * rand();
      const cx = side === -1 ? -0.28 : 0.18;
      const cz = side === -1 ? 0.18 : 0.20;
      const px = cx + s * Math.cos(th) * 0.085 * r;
      const py = -0.86 + u * 0.055 * r;
      const pz = cz + s * Math.sin(th) * 0.12 * r;
      const col = _tmpColor.copy(cWhiteFur).lerp(cCreamShadow, u < 0 ? 0.5 : 0.2);
      pushPoint(px, py, pz, s * Math.cos(th), u, s * Math.sin(th), col, 0.0, 0.9 + rand() * 0.38);
    }
  }

  // 6. RINGED GINGER-AND-WHITE TAIL WRAPPING FORWARD AROUND RIGHT HAUNCH
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.32, -0.78, -0.18),
    new THREE.Vector3(0.55, -0.81, -0.02),
    new THREE.Vector3(0.56, -0.83, 0.22),
    new THREE.Vector3(0.38, -0.84, 0.36),
    new THREE.Vector3(0.14, -0.83, 0.39),
  ]);

  const upV = new THREE.Vector3(0, 1, 0);
  const tTan = new THREE.Vector3();
  const tNorm = new THREE.Vector3();
  const tBin = new THREE.Vector3();

  for (let i = 0; i < nTail; i++) {
    const t = rand();
    const pt = tailCurve.getPoint(t);
    tailCurve.getTangent(t, tTan).normalize();
    tNorm.crossVectors(tTan, upV);
    if (tNorm.lengthSq() < 0.001) tNorm.set(1, 0, 0);
    tNorm.normalize();
    tBin.crossVectors(tTan, tNorm).normalize();

    const radius = THREE.MathUtils.lerp(0.084, 0.056, t);
    const ang = rand() * Math.PI * 2;
    const rad = 0.88 + 0.14 * rand();
    const nx = tNorm.x * Math.cos(ang) + tBin.x * Math.sin(ang);
    const ny = tNorm.y * Math.cos(ang) + tBin.y * Math.sin(ang);
    const nz = tNorm.z * Math.cos(ang) + tBin.z * Math.sin(ang);

    const px = pt.x + nx * radius * rad;
    const py = pt.y + ny * radius * rad;
    const pz = pt.z + nz * radius * rad;

    // Distinct alternating ginger & white rings along the wrapped tail!
    const ringWave = Math.sin(t * Math.PI * 10.5);
    const col =
      ringWave > 0.1
        ? _tmpColor.copy(cGingerBase).lerp(cGingerBright, 0.25)
        : _tmpColor.copy(cWhiteFur).lerp(cCreamShadow, ny < 0 ? 0.3 : 0.08);

    pushPoint(
      px,
      py,
      pz,
      nx,
      ny,
      nz,
      col,
      3.0 + Math.min(0.99, t),
      0.94 + rand() * 0.45,
    );
  }

  // 7. SOFT GROUND CONTACT SHADOW PARTICLES (anchors white paws cleanly onto white backdrop)
  for (let i = 0; i < nShadow && idx < targetCount; i++) {
    const ang = rand() * Math.PI * 2;
    const r = Math.sqrt(rand());
    const sx = 0.08 + Math.cos(ang) * 0.56 * r;
    const sz = 0.12 + Math.sin(ang) * 0.34 * r;
    const sy = -0.925 + (rand() - 0.5) * 0.01;
    pushPoint(sx, sy, sz, 0, 1, 0, cGroundShadow, 4.0, 1.05);
  }

  // 8. SUBTLE COHESIVE AMBIENT DUST MOTES (Ginger-amber, editorial indigo & sky specks)
  const moteColors = [
    new THREE.Color('#ea580c'),
    new THREE.Color('#f59e0b'),
    new THREE.Color('#4f46e5'),
    new THREE.Color('#0284c7'),
  ];
  while (idx < targetCount) {
    const u = rand() * 2 - 1;
    const th = rand() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 1.25 + rand() * 1.15;
    const mc = moteColors[idx % moteColors.length];
    pushPoint(
      s * Math.cos(th) * r,
      u * r * 0.72,
      s * Math.sin(th) * r * 0.75,
      0,
      1,
      0,
      mc,
      4.0,
      0.72 + rand() * 0.45,
    );
  }

  return {
    positions,
    normals,
    colors,
    randoms,
    regions,
    sizes,
    count: targetCount,
  };
}

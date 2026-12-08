import * as THREE from 'three';

/**
 * Variant B — Volumetric AL Particle Constellation & Atmospheric Field (Refined)
 * Art direction: Active Theory × Resn
 * - 14,000 luminous GPU particles sampled cleanly from the authentic Acrelate AL
 *   mark silhouette (MARK_D), with strong rim starlight, volumetric core currents,
 *   traveling diagonal energy wave, and rich deep-indigo FBM nebula backdrop.
 * - Pointer disturbance activates ONLY when cursor actually moves over the stage
 *   (no resting hole at center), with silky vortex swirl & Z-lift.
 */

const MARK_D =
  "M461.4 1.35C428.69 7.82 406.98 30.12 406.92 57.3C406.89 72.48 400.42 59.79 484.4 209.3C502.61 241.71 521.8 276.1 532.12 294.8C537.89 305.25 546.77 321.22 551.86 330.3C556.94 339.37 566.18 356.02 572.39 367.3C578.6 378.57 587.62 394.77 592.43 403.3C597.24 411.82 604.9 425.55 609.45 433.8C626.72 465.15 620.96 463.3 700.95 463.3C779.07 463.3 773.54 464.96 762.85 444.65C754.76 429.28 721.17 367.32 714.41 355.3C711.78 350.62 707.71 343.2 705.35 338.8C702.99 334.4 694.9 319.55 687.37 305.8C679.85 292.05 670.36 274.61 666.29 267.04C662.22 259.48 652.89 242.38 645.54 229.04C638.2 215.71 629.15 199.17 625.44 192.3C619.24 180.81 610.39 164.67 587.63 123.3C582.93 114.77 572.27 95.2 563.92 79.8C555.58 64.4 546.35 47.43 543.42 42.08C526.51 11.29 493.63 -5.04 461.4 1.35ZM316.6 91.75C307.74 93.41 297.05 98.38 288.68 104.71C277.23 113.37 276.22 114.85 250.4 160.8C244.21 171.8 236.55 185.3 233.38 190.8C230.2 196.3 221.65 211.37 214.37 224.3C187.84 271.41 173.78 296.31 159.86 320.8C143.32 349.91 126.16 380.38 117.91 395.3C114.71 401.07 106.02 416.6 98.58 429.8C86.74 450.81 76.85 468.46 57.68 502.8C54.92 507.75 47.59 521.02 41.38 532.3C35.18 543.57 25.96 560.22 20.89 569.3C-2.64 611.37 -4.61 621.5 6.63 642.58C18.1 664.11 31.55 669.3 75.9 669.3C127.72 669.3 132.97 666.27 156.63 622.8C160.22 616.2 167.2 603.37 172.15 594.3C182.86 574.64 197.16 548.27 207.93 528.3C212.23 520.32 219.56 506.82 224.22 498.3C247.8 455.12 309.35 340.94 317.36 325.51C323.85 313 327.16 312.37 332.74 322.61C334.6 326.01 340.86 337.8 346.67 348.8C360.83 375.6 366.93 386.94 380.59 411.8C386.94 423.35 398.11 443.82 405.4 457.3C422.93 489.69 430.08 502.83 436.4 514.3C439.28 519.52 445.78 531.45 450.85 540.8C462.96 563.15 472.1 579.87 480.9 595.8C484.85 602.95 492.22 616.29 497.26 625.44C512.31 652.73 521.77 661.68 540.98 666.81C551.38 669.59 837.23 669.04 847.49 666.22C904.6 650.52 918.03 558.03 867.8 526.31C849.38 514.68 858.58 515.41 723.81 514.74C650.6 514.37 605.4 513.77 602.9 513.14C590.76 510.08 585.78 504.22 570.17 474.57C555.96 447.6 537.42 412.78 527.42 394.3C523.7 387.42 518.06 376.85 514.89 370.8C505.64 353.14 487.23 318.88 486.4 317.8C485.98 317.25 482.6 310.95 478.88 303.8C475.15 296.65 467.58 282.47 462.05 272.3C456.51 262.12 450.35 250.65 448.35 246.8C437.83 226.52 397.92 152.09 393.93 145.3C392.15 142.27 388.27 135.07 385.3 129.3C371.19 101.87 343.43 86.7 316.6 91.75ZM311.63 464.33C302.15 469.07 295.29 477.2 286.29 494.32C276.74 512.5 258.45 546.83 234.62 591.3C192.61 669.67 195.32 664.08 197.97 666.72C200.04 668.8 453.13 669.16 455.2 667.1C457.94 664.35 455.1 658.04 431.9 615.3C408.66 572.48 391.13 540.03 384.89 528.3C362.09 485.39 357.81 477.97 352.98 473.06C341.5 461.4 324.64 457.84 311.63 464.33Z";

function sampleALMarkParticles(totalCount) {
  const W = 512;
  const H = 384;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const ctx = off.getContext('2d', { willReadFrequently: true });

  ctx.save();
  ctx.translate(26, 22);
  ctx.scale(0.51, 0.51);
  const path = new Path2D(MARK_D);
  ctx.fillStyle = '#ffffff';
  ctx.fill(path);
  ctx.restore();

  const img = ctx.getImageData(0, 0, W, H).data;
  const insidePts = [];
  const edgePts = [];

  for (let y = 3; y < H - 3; y += 2) {
    for (let x = 3; x < W - 3; x += 2) {
      const a = img[(y * W + x) * 4 + 3];
      if (a > 128) {
        const l = img[(y * W + (x - 3)) * 4 + 3];
        const r = img[(y * W + (x + 3)) * 4 + 3];
        const u = img[((y - 3) * W + x) * 4 + 3];
        const d = img[((y + 3) * W + x) * 4 + 3];
        const isEdge = l < 128 || r < 128 || u < 128 || d < 128;
        const nx = (x / W - 0.5) * 4.5;
        const ny = -(y / H - 0.5) * 3.35;
        if (isEdge) edgePts.push([nx, ny]);
        else insidePts.push([nx, ny]);
      }
    }
  }

  const positions = new Float32Array(totalCount * 3);
  const waves = new Float32Array(totalCount * 3);
  const seeds = new Float32Array(totalCount);
  const roles = new Float32Array(totalCount); // 0 = bright edge, 1 = dense core, 2 = ambient bokeh, 3 = hero sparkle

  let s = 9001;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < totalCount; i++) {
    const r = rand();
    let x = 0;
    let y = 0;
    let z = 0;
    let role = 1;

    if (r < 0.04 && edgePts.length) {
      // Hero luminous starlight nodes along the AL rim
      const pt = edgePts[Math.floor(rand() * edgePts.length)];
      x = pt[0] + (rand() - 0.5) * 0.04;
      y = pt[1] + (rand() - 0.5) * 0.04;
      z = (rand() - 0.5) * 0.25 + 0.18;
      role = 3;
    } else if (r < 0.36 && edgePts.length) {
      // Crisp glowing silhouette outline
      const pt = edgePts[Math.floor(rand() * edgePts.length)];
      x = pt[0] + (rand() - 0.5) * 0.035;
      y = pt[1] + (rand() - 0.5) * 0.035;
      z = (rand() - 0.5) * 0.28;
      role = 0;
    } else if (r < 0.88 && insidePts.length) {
      // Rich volumetric AL core with layered depth
      const pt = insidePts[Math.floor(rand() * insidePts.length)];
      x = pt[0] + (rand() - 0.5) * 0.045;
      y = pt[1] + (rand() - 0.5) * 0.045;
      const isRightBar = x > 0.25 && y > -0.35;
      z = (rand() - 0.5) * 0.45 + (isRightBar ? 0.32 : 0.0);
      role = 1;
    } else {
      // Ambient orbital stardust
      const angle = rand() * Math.PI * 2;
      const rad = 1.8 + Math.pow(rand(), 0.72) * 4.5;
      x = Math.cos(angle) * rad * 1.25;
      y = Math.sin(angle) * rad * 0.7;
      z = (rand() - 0.5) * 3.0 - 0.5;
      role = 2;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const wx = (rand() - 0.5) * 9.8;
    const wz = (rand() - 0.5) * 4.4;
    const wy = Math.sin(wx * 0.85) * 0.6 + Math.cos(wz * 1.1) * 0.45 + (rand() - 0.5) * 0.75;
    waves[i * 3] = wx;
    waves[i * 3 + 1] = wy;
    waves[i * 3 + 2] = wz;

    seeds[i] = rand();
    roles[i] = role;
  }

  return { positions, waves, seeds, roles };
}

const NEBULA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NEBULA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv - 0.5;
    uv.x *= 1.5;
    float t = uTime * 0.06;
    vec2 q = vec2(fbm(uv * 2.1 + vec2(t, -t * 0.5)), fbm(uv * 2.1 + vec2(-t * 0.4, t * 0.7) + 4.2));
    float f = fbm(uv * 2.3 + q * 1.3 + uPointer * 0.08);

    vec2 center = vec2(0.0, 0.14);
    float radial = exp(-dot(uv - center, uv - center) * 2.6);
    vec3 col = mix(vec3(0.04, 0.04, 0.10), vec3(0.28, 0.25, 0.68), smoothstep(0.2, 0.88, f));
    col += vec3(0.56, 0.48, 1.0) * pow(f, 2.4) * radial * 0.58;

    float alpha = radial * (0.34 + f * 0.34) * (1.0 - uScroll * 0.85);
    gl_FragColor = vec4(col, alpha);
  }
`;

const FIELD_VERT = /* glsl */ `
  attribute vec3 aWave;
  attribute float aSeed;
  attribute float aRole;

  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vRole;
  varying float vEnergy;
  varying float vWaveLight;
  varying float vSeed;

  void main() {
    float morph = smoothstep(0.0, 0.92, clamp(uScroll * 1.15 + uPulse * 0.75, 0.0, 1.0));
    vec3 pos = mix(position, aWave, morph);

    float t = uTime * 0.55 + aSeed * 6.28318;
    float driftAmp = (aRole > 1.5 && aRole < 2.5) ? 0.24 : (aRole > 0.5 ? 0.045 : 0.02);
    pos.x += sin(t * 0.8 + pos.y * 1.4) * driftAmp;
    pos.y += cos(t * 0.7 + pos.x * 1.2) * driftAmp;
    pos.z += sin(t * 0.9 + aSeed * 15.0) * (driftAmp * 1.5 + morph * 0.28);

    // Organic diagonal luminous energy wave sweeping across the AL constellation
    float waveLight = 0.5 + 0.5 * sin(pos.x * 1.25 - pos.y * 0.95 - uTime * 1.15);
    waveLight = pow(waveLight, 3.0);
    pos.z += waveLight * 0.12 * (1.0 - morph);

    // Interactive magnetic cursor swirl (strictly gated by uPointerActive)
    vec2 ptrW = uPointer * vec2(3.4, 2.1) - vec2(0.0, 0.62);
    vec2 delta = pos.xy - ptrW;
    float dist = length(delta);
    float influence = smoothstep(1.45, 0.0, dist) * uPointerActive;
    float influenceSq = influence * influence;

    vec2 dir = delta / max(dist, 0.001);
    vec2 tangent = vec2(-dir.y, dir.x);
    pos.xy += (dir * 0.28 + tangent * 0.26) * influenceSq;
    pos.z += influenceSq * 0.65;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float baseSize = 14.0;
    if (aRole > 2.5) baseSize = 32.0;       // Hero sparkle stars
    else if (aRole < 0.5) baseSize = 20.0;  // Crisp luminous rim
    else if (aRole < 1.5) baseSize = 15.0;  // Rich volumetric body
    else baseSize = 11.0;                   // Ambient stardust

    baseSize *= (0.72 + fract(aSeed * 7.3) * 0.68);
    baseSize += influenceSq * 12.0 + waveLight * 4.5;
    gl_PointSize = clamp((baseSize * uPixelRatio) / max(-mvPos.z, 1.8), 2.2, 22.0);

    float shimmer = 0.74 + 0.26 * sin(uTime * 1.5 + aSeed * 43.0);
    float baseAlpha = (aRole > 2.5) ? 0.98 : (aRole < 0.5 ? 0.92 : (aRole < 1.5 ? 0.68 : 0.42));
    vAlpha = (baseAlpha * shimmer + waveLight * 0.28 + influenceSq * 0.42) * (1.0 - uScroll * 0.82);
    vRole = aRole;
    vEnergy = influenceSq;
    vWaveLight = waveLight;
    vSeed = aSeed;
  }
`;

const FIELD_FRAG = /* glsl */ `
  varying float vAlpha;
  varying float vRole;
  varying float vEnergy;
  varying float vWaveLight;
  varying float vSeed;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;

    // Bright pinpoint core + silky atmospheric bloom halo
    float core = exp(-r * r * 18.0);
    float halo = smoothstep(0.5, 0.0, r);
    halo = halo * halo;

    vec3 cViolet   = vec3(0.522, 0.522, 1.000); // #8585FF
    vec3 cLavender = vec3(0.755, 0.678, 1.000); // #C1ADFF
    vec3 cPaper    = vec3(0.975, 0.970, 0.960); // warm starlight white

    vec3 col = mix(cViolet, cLavender, fract(vSeed * 4.7));
    if (vRole < 0.5 || vRole > 2.5) {
      col = mix(col, cPaper, 0.58 + core * 0.35);
    }
    col = mix(col, cPaper, clamp(vWaveLight * 0.45 + vEnergy * 0.78, 0.0, 0.92));

    float shape = (vRole > 2.5) ? (core * 1.0 + halo * 0.62) : (core * 0.85 + halo * 0.48);
    gl_FragColor = vec4(col, clamp(shape * vAlpha, 0.0, 1.0));
  }
`;

export function createHeroB(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const pr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(pr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.set(0, 0.0, 7.2);

  const disposables = [];
  const track = (x) => {
    disposables.push(x);
    return x;
  };

  const nebulaUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
  };
  const nebula = new THREE.Mesh(
    track(new THREE.PlaneGeometry(14, 9)),
    track(new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERT,
      fragmentShader: NEBULA_FRAG,
      uniforms: nebulaUniforms,
      transparent: true,
      depthWrite: false,
    })),
  );
  nebula.position.set(0, 0.35, -2.5);
  scene.add(nebula);

  const COUNT = 14000;
  const { positions, waves, seeds, roles } = sampleALMarkParticles(COUNT);

  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aWave', new THREE.BufferAttribute(waves, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('aRole', new THREE.BufferAttribute(roles, 1));

  const fieldUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPulse: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uPointerActive: { value: 0 },
    uPixelRatio: { value: pr },
  };
  const fieldMat = track(new THREE.ShaderMaterial({
    vertexShader: FIELD_VERT,
    fragmentShader: FIELD_FRAG,
    uniforms: fieldUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));

  const root = new THREE.Group();
  root.position.set(0.0, 0.68, 0);
  const points = new THREE.Points(geo, fieldMat);
  root.add(points);
  scene.add(root);

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let ptrActiveTarget = 0;
  let ptrActiveCur = 0;
  let scrollP = 0;
  let smoothScroll = 0;
  let pulseTarget = 0;
  let pulseCur = 0;

  function resize(width, height) {
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    root.scale.setScalar(width < 960 ? 0.62 : 0.82);
    root.position.set(0.0, width < 960 ? 0.72 : 0.66, 0);
  }

  function setPointer(nx, ny, active = true) {
    targetX = nx;
    targetY = ny;
    ptrActiveTarget = active ? 1 : 0;
  }

  function setScroll(p) {
    scrollP = Math.max(0, Math.min(1, p));
  }

  function triggerPulse(active) {
    pulseTarget = active ? 1 : 0;
  }

  function render(elapsed) {
    curX += (targetX - curX) * 0.06;
    curY += (targetY - curY) * 0.06;
    ptrActiveCur += (ptrActiveTarget - ptrActiveCur) * 0.07;
    smoothScroll += (scrollP - smoothScroll) * 0.075;
    pulseCur += (pulseTarget - pulseCur) * 0.06;

    nebulaUniforms.uTime.value = elapsed;
    nebulaUniforms.uScroll.value = smoothScroll;
    nebulaUniforms.uPointer.value.set(curX, curY);

    fieldUniforms.uTime.value = elapsed;
    fieldUniforms.uScroll.value = smoothScroll;
    fieldUniforms.uPulse.value = pulseCur;
    fieldUniforms.uPointer.value.set(curX, curY);
    fieldUniforms.uPointerActive.value = ptrActiveCur;

    root.rotation.y = -0.1 + curX * 0.22 + Math.sin(elapsed * 0.22) * 0.05;
    root.rotation.x = 0.05 - curY * 0.14 + Math.cos(elapsed * 0.18) * 0.03;

    renderer.render(scene, camera);
    return {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      points: COUNT,
    };
  }

  function dispose() {
    for (const item of disposables) {
      if (typeof item.dispose === 'function') item.dispose();
    }
    renderer.dispose();
  }

  return { resize, setPointer, setScroll, triggerPulse, render, dispose, renderer };
}

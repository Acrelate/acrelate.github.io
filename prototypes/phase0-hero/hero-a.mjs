import * as THREE from 'three';

/**
 * Variant A — Liquid Obsidian & Iridescent Blown-Glass Sculpture (Refined)
 * Art direction: Immersive Garden × Unseen Studio
 * - Low-frequency sensual sculptural waves (zero bumpy/wrinkled noise).
 * - Deep piano-black obsidian hollows contrasting with razor-crisp architectural
 *   studio softbox reflections and delicate thin-film chromatic rim dispersion.
 * - Framed with generous breathing room and a pair of ultra-fine orbital arcs.
 */

const SIMPLEX_GLSL = /* glsl */ `
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }
`;

const SCULPTURE_VERT = /* glsl */ `
  ${SIMPLEX_GLSL}
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform float uPointerActive;

  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying float vDisp;

  float evalDisp(vec3 p) {
    float t = uTime * 0.22;
    vec3 dir = normalize(p);

    // Broad, sweeping, sensual liquid curves (low frequency, silky smoothness)
    float n1 = snoise(dir * 0.95 + vec3(t * 0.35, -t * 0.22, t * 0.18));
    float n2 = snoise(dir * 1.65 + vec3(n1 * 0.35) + vec3(-t * 0.28, t * 0.24, 0.0));

    // Gentle diagonal sculptural fold inspired by architectural liquid glass
    float wave = sin(dir.x * 2.2 + dir.y * 1.7 + t * 0.7) * 0.12;

    // Subtle fluid swell toward active cursor
    vec3 ptrDir = normalize(vec3(uPointer.x * 1.0, uPointer.y * 0.85, 1.0));
    float ptrPull = pow(max(dot(dir, ptrDir), 0.0), 3.5) * 0.14 * uPointerActive;

    return (n1 * 0.28 + n2 * 0.09 + wave + ptrPull) * (1.0 + uScroll * 0.35);
  }

  vec3 displace(vec3 p) {
    return p + normalize(p) * evalDisp(p);
  }

  void main() {
    vec3 pos = position;
    vec3 nrm = normalize(normal);

    vec3 up = abs(nrm.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(up, nrm));
    vec3 bitangent = normalize(cross(nrm, tangent));

    float eps = 0.012;
    vec3 p0 = displace(pos);
    vec3 pT = displace(normalize(pos + tangent * eps) * length(pos));
    vec3 pB = displace(normalize(pos + bitangent * eps) * length(pos));

    vec3 computedNormal = normalize(cross(pT - p0, pB - p0));
    if (dot(computedNormal, nrm) < 0.0) computedNormal = -computedNormal;

    vDisp = evalDisp(pos);
    vec4 worldPos = modelMatrix * vec4(p0, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalW = normalize(mat3(modelMatrix) * computedNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SCULPTURE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;

  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying float vDisp;

  // Sharp, high-contrast studio reflection ribbons (luxury obsidian chrome & glass)
  vec3 sampleLuxuryStudio(vec3 R) {
    vec3 env = vec3(0.008, 0.009, 0.018);

    // 1) Razor-sharp overhead architectural softbox ribbon (warm paper-white)
    float arc1 = smoothstep(0.68, 0.94, R.y) * smoothstep(0.55, 0.08, abs(R.x * 0.8 + R.z * 0.35 - 0.18));
    env += vec3(1.0, 0.985, 0.96) * arc1 * 2.4;

    // 2) Sweeping oblique lavender-silver studio tube reflection
    float bandA = exp(-pow((R.x * 0.65 - R.y * 0.76 - 0.32), 2.0) * 32.0);
    env += vec3(0.76, 0.68, 1.0) * bandA * 1.85;

    // 3) Deep electric-violet counter-band
    float bandB = exp(-pow((R.x * 0.72 + R.y * 0.68 + 0.48), 2.0) * 26.0);
    env += vec3(0.46, 0.45, 1.0) * bandB * 1.55;

    // 4) Fine pearlescent cyan-lavender grazing kicker
    vec3 kickDir = normalize(vec3(-0.78, -0.45, 0.42));
    float kick = pow(max(dot(R, kickDir), 0.0), 14.0);
    env += vec3(0.58, 0.78, 1.0) * kick * 1.1;

    // 5) Interactive studio pin highlight following pointer
    vec3 keyDir = normalize(vec3(0.32 + uPointer.x * 0.55, 0.48 + uPointer.y * 0.45, 0.82));
    float pin = pow(max(dot(R, keyDir), 0.0), 64.0);
    env += vec3(1.0, 0.99, 0.97) * pin * 2.8;

    return env;
  }

  // Thin-film interference iridescence strictly on grazing angles
  vec3 thinFilm(float ndv, float disp) {
    float phase = (1.0 - ndv) * 4.2 + disp * 2.8 + uTime * 0.15;
    vec3 c1 = vec3(0.52, 0.52, 1.0);   // #8585FF
    vec3 c2 = vec3(0.75, 0.66, 1.0);   // #B7A2FF
    vec3 c3 = vec3(0.95, 0.94, 0.93);  // #F1F0EC
    vec3 c4 = vec3(0.52, 0.82, 1.0);   // subtle glacial blue highlight
    float w1 = 0.5 + 0.5 * sin(phase);
    float w2 = 0.5 + 0.5 * sin(phase * 1.6 + 2.1);
    vec3 col = mix(c1, c2, w1);
    col = mix(col, c4, w2 * 0.32);
    col = mix(col, c3, pow(1.0 - ndv, 4.0) * 0.65);
    return col;
  }

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndv = clamp(dot(N, V), 0.0, 1.0);

    // Chromatic RGB dispersion on studio reflections
    vec3 R  = reflect(-V, N);
    vec3 Rr = reflect(-V, normalize(N + vec3(0.024, 0.008, 0.0)));
    vec3 Rb = reflect(-V, normalize(N - vec3(0.024, 0.008, 0.0)));

    vec3 envC = sampleLuxuryStudio(R);
    vec3 envDisp = vec3(
      sampleLuxuryStudio(Rr).r,
      envC.g,
      sampleLuxuryStudio(Rb).b
    );

    float fresnel = pow(1.0 - ndv, 3.2);
    float rimSharp = pow(1.0 - ndv, 5.2);

    // Piano-black obsidian core with very subtle deep indigo depth
    vec3 core = vec3(0.012, 0.013, 0.026);
    vec3 innerDepth = vec3(0.11, 0.09, 0.28) * smoothstep(-0.25, 0.35, vDisp) * (0.22 + 0.5 * (1.0 - ndv));

    vec3 col = core + innerDepth;
    // Mirror-like specular reflection across the entire curved form
    col += envDisp * (0.38 + fresnel * 0.95);
    // Iridescent glass rim strictly along silhouettes
    col += thinFilm(ndv, vDisp) * (fresnel * 0.72 + rimSharp * 0.85);

    // Gentle ACES filmic tone curve preserving punchy specular highlights
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = clamp(col, 0.0, 1.0);

    float alpha = 1.0 - uScroll * 0.85;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

const HALO_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HALO_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);
    float glow = exp(-d * d * 3.1);
    float ringGlow = exp(-pow(d - 0.48, 2.0) * 18.0) * 0.25;
    vec3 col = mix(vec3(0.24, 0.22, 0.62), vec3(0.62, 0.54, 1.0), exp(-d * 2.1));
    float alpha = (glow * 0.36 + ringGlow) * (1.0 - uScroll * 0.9);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createHeroA(canvas) {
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
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 0, 7.8);

  const root = new THREE.Group();
  root.position.set(1.32, 0.02, 0);
  scene.add(root);

  const disposables = [];
  const track = (x) => {
    disposables.push(x);
    return x;
  };

  // Atmospheric volumetric radial halo behind sculpture
  const haloUniforms = { uTime: { value: 0 }, uScroll: { value: 0 } };
  const halo = new THREE.Mesh(
    track(new THREE.PlaneGeometry(6.8, 6.8)),
    track(new THREE.ShaderMaterial({
      vertexShader: HALO_VERT,
      fragmentShader: HALO_FRAG,
      uniforms: haloUniforms,
      transparent: true,
      depthWrite: false,
    })),
  );
  halo.position.z = -1.7;
  root.add(halo);

  // High-subdivision silky obsidian-glass sculpture
  const sculptureUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uPointerActive: { value: 0 },
  };
  const sculptureGeo = track(new THREE.IcosahedronGeometry(1.34, 72));
  const sculptureMat = track(new THREE.ShaderMaterial({
    vertexShader: SCULPTURE_VERT,
    fragmentShader: SCULPTURE_FRAG,
    uniforms: sculptureUniforms,
    transparent: true,
  }));
  const sculpture = new THREE.Mesh(sculptureGeo, sculptureMat);
  root.add(sculpture);

  // Two delicate precision orbital hairlines (subtle architectural framing)
  const ring1Geo = track(new THREE.TorusGeometry(2.05, 0.0038, 8, 180));
  const ring1Mat = track(new THREE.MeshBasicMaterial({
    color: 0xb7a2ff,
    transparent: true,
    opacity: 0.24,
  }));
  const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1.rotation.set(1.18, -0.32, 0.28);
  root.add(ring1);

  const ring2Geo = track(new THREE.TorusGeometry(2.38, 0.0028, 8, 180));
  const ring2Mat = track(new THREE.MeshBasicMaterial({
    color: 0x8585ff,
    transparent: true,
    opacity: 0.14,
  }));
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.set(1.32, 0.44, -0.35);
  root.add(ring2);

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let ptrActiveTarget = 0;
  let ptrActiveCur = 0;
  let scrollP = 0;
  let smoothScroll = 0;

  function resize(width, height) {
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    root.position.x = width < 960 ? 0.0 : 1.38;
    root.scale.setScalar(width < 960 ? 0.78 : 1.0);
  }

  function setPointer(nx, ny, active = true) {
    targetX = nx;
    targetY = ny;
    ptrActiveTarget = active ? 1 : 0;
  }

  function setScroll(p) {
    scrollP = Math.max(0, Math.min(1, p));
  }

  function render(elapsed) {
    curX += (targetX - curX) * 0.045;
    curY += (targetY - curY) * 0.045;
    ptrActiveCur += (ptrActiveTarget - ptrActiveCur) * 0.05;
    smoothScroll += (scrollP - smoothScroll) * 0.075;

    sculptureUniforms.uTime.value = elapsed;
    sculptureUniforms.uScroll.value = smoothScroll;
    sculptureUniforms.uPointer.value.set(curX, curY);
    sculptureUniforms.uPointerActive.value = ptrActiveCur;
    haloUniforms.uTime.value = elapsed;
    haloUniforms.uScroll.value = smoothScroll;

    sculpture.rotation.y = elapsed * 0.08 + curX * 0.36 + smoothScroll * 0.55;
    sculpture.rotation.x = Math.sin(elapsed * 0.14) * 0.07 - curY * 0.24;
    sculpture.scale.setScalar(1.0 + smoothScroll * 0.15);

    ring1.rotation.z = 0.28 + elapsed * 0.035 + curX * 0.12;
    ring2.rotation.z = -0.35 - elapsed * 0.025 - curX * 0.08;
    ring1Mat.opacity = 0.24 * (1.0 - smoothScroll * 0.9);
    ring2Mat.opacity = 0.14 * (1.0 - smoothScroll * 0.9);

    root.position.y = 0.02 + Math.sin(elapsed * 0.38) * 0.035 + smoothScroll * 0.5;

    renderer.render(scene, camera);
    return {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      points: 0,
    };
  }

  function dispose() {
    for (const item of disposables) {
      if (typeof item.dispose === 'function') item.dispose();
    }
    renderer.dispose();
  }

  return { resize, setPointer, setScroll, render, dispose, renderer };
}

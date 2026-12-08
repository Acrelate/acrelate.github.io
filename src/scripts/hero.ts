import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from 'three';
import { MARK_D } from '../brand/markPath';

interface SampledField {
  positions: Float32Array;
  waves: Float32Array;
  seeds: Float32Array;
  roles: Float32Array;
}

/**
 * Sample 14,000 volumetric points directly from the canonical AL mark path (`MARK_D`).
 * Rim points receive higher brightness and crisp starlight accents; interior points
 * fill the 3D volume with subtle depth offset on the upper-right stroke.
 */
function sampleALMarkParticles(totalCount: number): SampledField {
  const W = 512;
  const H = 384;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const ctx = off.getContext('2d', { willReadFrequently: true });

  const insidePts: [number, number][] = [];
  const edgePts: [number, number][] = [];

  if (ctx) {
    ctx.save();
    ctx.translate(26, 22);
    ctx.scale(0.51, 0.51);
    ctx.fillStyle = '#ffffff';
    ctx.fill(new Path2D(MARK_D));
    ctx.restore();

    const img = ctx.getImageData(0, 0, W, H).data;
    for (let y = 3; y < H - 3; y += 2) {
      for (let x = 3; x < W - 3; x += 2) {
        const alpha = img[(y * W + x) * 4 + 3];
        if (alpha > 128) {
          const left = img[(y * W + (x - 3)) * 4 + 3];
          const right = img[(y * W + (x + 3)) * 4 + 3];
          const up = img[((y - 3) * W + x) * 4 + 3];
          const down = img[((y + 3) * W + x) * 4 + 3];
          const isEdge = left < 128 || right < 128 || up < 128 || down < 128;
          const nx = (x / W - 0.5) * 4.5;
          const ny = -(y / H - 0.5) * 3.35;
          if (isEdge) edgePts.push([nx, ny]);
          else insidePts.push([nx, ny]);
        }
      }
    }
  }

  const positions = new Float32Array(totalCount * 3);
  const waves = new Float32Array(totalCount * 3);
  const seeds = new Float32Array(totalCount);
  const roles = new Float32Array(totalCount);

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
      const pt = edgePts[Math.floor(rand() * edgePts.length)];
      x = pt[0] + (rand() - 0.5) * 0.04;
      y = pt[1] + (rand() - 0.5) * 0.04;
      z = (rand() - 0.5) * 0.25 + 0.18;
      role = 3;
    } else if (r < 0.36 && edgePts.length) {
      const pt = edgePts[Math.floor(rand() * edgePts.length)];
      x = pt[0] + (rand() - 0.5) * 0.035;
      y = pt[1] + (rand() - 0.5) * 0.035;
      z = (rand() - 0.5) * 0.28;
      role = 0;
    } else if (r < 0.88 && insidePts.length) {
      const pt = insidePts[Math.floor(rand() * insidePts.length)];
      x = pt[0] + (rand() - 0.5) * 0.045;
      y = pt[1] + (rand() - 0.5) * 0.045;
      const isRightBar = x > 0.25 && y > -0.35;
      z = (rand() - 0.5) * 0.45 + (isRightBar ? 0.32 : 0);
      role = 1;
    } else {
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
  uniform float uPointerVel;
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

    float waveLight = 0.5 + 0.5 * sin(pos.x * 1.25 - pos.y * 0.95 - uTime * 1.15);
    waveLight = pow(waveLight, 3.0);
    pos.z += waveLight * 0.12 * (1.0 - morph);

    vec2 ptrW = uPointer * vec2(3.4, 2.1) - vec2(0.0, 0.62);
    vec2 delta = pos.xy - ptrW;
    float dist = length(delta);
    float radius = 1.45 + uPointerVel * 0.42;
    float influence = smoothstep(radius, 0.0, dist) * uPointerActive;
    float influenceSq = influence * influence;
    float kinetic = 1.0 + uPointerVel * 0.85;

    vec2 dir = delta / max(dist, 0.001);
    vec2 tangent = vec2(-dir.y, dir.x);
    pos.xy += (dir * 0.28 + tangent * (0.26 * kinetic)) * influenceSq;
    pos.z += influenceSq * (0.65 * kinetic);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float baseSize = 14.0;
    if (aRole > 2.5) baseSize = 32.0;
    else if (aRole < 0.5) baseSize = 20.0;
    else if (aRole < 1.5) baseSize = 15.0;
    else baseSize = 11.0;

    baseSize *= (0.72 + fract(aSeed * 7.3) * 0.68);
    baseSize += influenceSq * (12.0 + uPointerVel * 5.0) + waveLight * 4.5;
    gl_PointSize = clamp((baseSize * uPixelRatio) / max(-mvPos.z, 1.8), 2.2, 22.0);

    float shimmer = 0.74 + 0.26 * sin(uTime * 1.5 + aSeed * 43.0);
    float baseAlpha = (aRole > 2.5) ? 0.98 : (aRole < 0.5 ? 0.92 : (aRole < 1.5 ? 0.68 : 0.42));
    vAlpha = (baseAlpha * shimmer + waveLight * 0.28 + influenceSq * (0.42 + uPointerVel * 0.22)) * (1.0 - uScroll * 0.82);
    vRole = aRole;
    vEnergy = clamp(influenceSq * kinetic, 0.0, 1.25);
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

    float core = exp(-r * r * 18.0);
    float halo = smoothstep(0.5, 0.0, r);
    halo = halo * halo;

    vec3 cViolet   = vec3(0.522, 0.522, 1.000);
    vec3 cLavender = vec3(0.755, 0.678, 1.000);
    vec3 cPaper    = vec3(0.975, 0.970, 0.960);

    vec3 col = mix(cViolet, cLavender, fract(vSeed * 4.7));
    if (vRole < 0.5 || vRole > 2.5) {
      col = mix(col, cPaper, 0.58 + core * 0.35);
    }
    col = mix(col, cPaper, clamp(vWaveLight * 0.45 + vEnergy * 0.78, 0.0, 0.92));

    float shape = (vRole > 2.5) ? (core * 1.0 + halo * 0.62) : (core * 0.85 + halo * 0.48);
    gl_FragColor = vec4(col, clamp(shape * vAlpha, 0.0, 1.0));
  }
`;

interface GpuResources {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  root: Group;
  nebulaUniforms: {
    uTime: { value: number };
    uScroll: { value: number };
    uPointer: { value: Vector2 };
  };
  fieldUniforms: {
    uTime: { value: number };
    uScroll: { value: number };
    uPulse: { value: number };
    uPointer: { value: Vector2 };
    uPointerActive: { value: number };
    uPointerVel: { value: number };
    uPixelRatio: { value: number };
  };
  disposeGpu: () => void;
}

export function mountHero(canvas: HTMLCanvasElement): () => void {
  const hero = canvas.closest<HTMLElement>('.studio-hero') ?? canvas.parentElement!;
  const stage = canvas.parentElement!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 1024px) and (pointer: fine)');

  const sampled = sampleALMarkParticles(14000);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

  let gpu: GpuResources | null = null;
  let contextLost = false;
  let disposed = false;
  let visible = false;
  let frame = 0;
  let startTime = performance.now();

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let ptrActiveTarget = 0;
  let ptrActiveCur = 0;
  let ptrVel = 0;
  let scrollTarget = 0;
  let scrollCur = 0;
  let gsapDrivenScroll = false;
  let pulseTarget = 0;
  let pulseCur = 0;

  function buildGpu(): GpuResources | null {
    try {
      const renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(pixelRatio);
      renderer.outputColorSpace = SRGBColorSpace;

      const scene = new Scene();
      const camera = new PerspectiveCamera(38, 1, 0.1, 60);
      camera.position.set(0, 0, 7.2);

      const nebulaGeo = new PlaneGeometry(14, 9);
      const nebulaUniforms = {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uPointer: { value: new Vector2(0, 0) },
      };
      const nebulaMat = new ShaderMaterial({
        vertexShader: NEBULA_VERT,
        fragmentShader: NEBULA_FRAG,
        uniforms: nebulaUniforms,
        transparent: true,
        depthWrite: false,
      });
      const nebula = new Mesh(nebulaGeo, nebulaMat);
      nebula.position.set(0, 0.35, -2.5);
      scene.add(nebula);

      const fieldGeo = new BufferGeometry();
      fieldGeo.setAttribute('position', new BufferAttribute(sampled.positions, 3));
      fieldGeo.setAttribute('aWave', new BufferAttribute(sampled.waves, 3));
      fieldGeo.setAttribute('aSeed', new BufferAttribute(sampled.seeds, 1));
      fieldGeo.setAttribute('aRole', new BufferAttribute(sampled.roles, 1));

      const fieldUniforms = {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uPulse: { value: 0 },
        uPointer: { value: new Vector2(0, 0) },
        uPointerActive: { value: 0 },
        uPointerVel: { value: 0 },
        uPixelRatio: { value: pixelRatio },
      };
      const fieldMat = new ShaderMaterial({
        vertexShader: FIELD_VERT,
        fragmentShader: FIELD_FRAG,
        uniforms: fieldUniforms,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      });

      const root = new Group();
      root.position.set(0, 0.66, 0);
      root.add(new Points(fieldGeo, fieldMat));
      scene.add(root);

      const disposeGpu = () => {
        nebulaGeo.dispose();
        nebulaMat.dispose();
        fieldGeo.dispose();
        fieldMat.dispose();
        renderer.dispose();
      };

      return { renderer, scene, camera, root, nebulaUniforms, fieldUniforms, disposeGpu };
    } catch {
      return null;
    }
  }

  function syncSize() {
    if (!gpu) return;
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    gpu.renderer.setSize(width, height, false);
    gpu.camera.aspect = width / height;
    gpu.camera.updateProjectionMatrix();
    gpu.root.scale.setScalar(width < 1180 ? 0.74 : 0.82);
    gpu.root.position.set(0, width < 1180 ? 0.62 : 0.66, 0);
  }

  function syncScroll() {
    if (gsapDrivenScroll) return;
    const h = hero.offsetHeight || window.innerHeight;
    scrollTarget = Math.max(0, Math.min(1, window.scrollY / (h * 0.9)));
  }

  const onGsapScroll = (event: Event) => {
    const detail = (event as CustomEvent<number>).detail;
    if (typeof detail === 'number' && Number.isFinite(detail)) {
      gsapDrivenScroll = true;
      scrollTarget = Math.max(0, Math.min(1, detail));
    }
  };

  function renderFrame(elapsed: number) {
    if (!gpu) return;
    const dx = targetX - curX;
    const dy = targetY - curY;
    curX += dx * 0.06;
    curY += dy * 0.06;
    const speed = Math.min(1, Math.hypot(dx, dy) * 2.2);
    ptrVel += (speed - ptrVel) * 0.1;
    ptrActiveCur += (ptrActiveTarget - ptrActiveCur) * 0.07;
    scrollCur += (scrollTarget - scrollCur) * (gsapDrivenScroll ? 0.14 : 0.075);
    pulseCur += (pulseTarget - pulseCur) * 0.06;

    gpu.nebulaUniforms.uTime.value = elapsed;
    gpu.nebulaUniforms.uScroll.value = scrollCur;
    gpu.nebulaUniforms.uPointer.value.set(curX, curY);

    gpu.fieldUniforms.uTime.value = elapsed;
    gpu.fieldUniforms.uScroll.value = scrollCur;
    gpu.fieldUniforms.uPulse.value = pulseCur;
    gpu.fieldUniforms.uPointer.value.set(curX, curY);
    gpu.fieldUniforms.uPointerActive.value = ptrActiveCur;
    gpu.fieldUniforms.uPointerVel.value = ptrVel;

    gpu.root.rotation.y = -0.1 + curX * 0.22 + Math.sin(elapsed * 0.22) * 0.05;
    gpu.root.rotation.x = 0.05 - curY * 0.14 + Math.cos(elapsed * 0.18) * 0.03;

    gpu.renderer.render(gpu.scene, gpu.camera);
  }

  function loop(now: number) {
    if (disposed || contextLost || !gpu) return;
    renderFrame((now - startTime) * 0.001 + 0.4);
    frame = requestAnimationFrame(loop);
  }

  function setLive(live: boolean) {
    canvas.classList.toggle('is-live', live);
    hero.classList.toggle('hero-is-live', live);
  }

  function update() {
    cancelAnimationFrame(frame);
    if (disposed) return;
    const enabled = Boolean(gpu) && !contextLost && visible && !document.hidden && desktop.matches && !motion.matches;
    setLive(enabled);
    if (enabled) {
      renderFrame((performance.now() - startTime) * 0.001 + 0.4);
      frame = requestAnimationFrame(loop);
    }
  }

  const onPointerMove = (event: PointerEvent) => {
    const bounds = hero.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    targetX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    targetY = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    ptrActiveTarget = 1;
  };
  const onPointerLeave = () => {
    targetX = 0;
    targetY = 0;
    ptrActiveTarget = 0;
    pulseTarget = 0;
  };
  const onPointerDown = (event: PointerEvent) => {
    if (event.target instanceof Element && event.target.closest('a, button')) return;
    pulseTarget = 1;
  };
  const onPointerUp = () => {
    pulseTarget = 0;
  };
  const onContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
    cancelAnimationFrame(frame);
    setLive(false);
  };
  const onContextRestored = () => {
    if (disposed) return;
    contextLost = false;
    gpu?.disposeGpu();
    gpu = buildGpu();
    syncSize();
    syncScroll();
    startTime = performance.now();
    update();
  };

  gpu = buildGpu();
  if (!gpu) return () => {};

  const resize = new ResizeObserver(syncSize);
  resize.observe(stage);

  const observer = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    update();
  });
  observer.observe(hero);

  syncSize();
  syncScroll();

  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', update);
  desktop.addEventListener('change', update);
  window.addEventListener('scroll', syncScroll, { passive: true });
  window.addEventListener('acrelate:hero-scroll', onGsapScroll);
  hero.addEventListener('pointermove', onPointerMove, { passive: true });
  hero.addEventListener('pointerleave', onPointerLeave);
  hero.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    observer.disconnect();
    document.removeEventListener('visibilitychange', update);
    motion.removeEventListener('change', update);
    desktop.removeEventListener('change', update);
    window.removeEventListener('scroll', syncScroll);
    window.removeEventListener('acrelate:hero-scroll', onGsapScroll);
    hero.removeEventListener('pointermove', onPointerMove);
    hero.removeEventListener('pointerleave', onPointerLeave);
    hero.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);
    setLive(false);
    gpu?.disposeGpu();
    gpu = null;
  };

  window.addEventListener('pagehide', dispose, { once: true });
  return dispose;
}

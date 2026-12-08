import {
  AmbientLight, DirectionalLight, Group, Mesh, MeshStandardMaterial, PerspectiveCamera,
  Scene, TorusGeometry, WebGLRenderer,
} from 'three';

export function mountHero(canvas: HTMLCanvasElement) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(37, 1, 0.1, 50);
  camera.position.z = 8;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  const group = new Group();
  const geometry = new TorusGeometry(1.66, 0.012, 6, 100);
  for (let index = 0; index < 4; index++) {
    const ring = new Mesh(geometry, new MeshStandardMaterial({
      color: index % 2 === 0 ? 0x8585ff : 0x524e86,
      transparent: true,
      opacity: 0.38 - index * 0.055,
    }));
    ring.rotation.set(0.5 + index * 0.36, 0.3 + index * 0.19, -0.6);
    ring.scale.setScalar(1 + index * 0.055);
    group.add(ring);
  }
  scene.add(group, new AmbientLight(0xffffff, 1.35));
  const light = new DirectionalLight(0xb7a2ff, 2);
  light.position.set(3, 2, 4);
  scene.add(light);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 1024px) and (pointer: fine)');
  const stage = canvas.parentElement!;
  let x = 0;
  let y = 0;
  let frame = 0;
  let visible = false;

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  });
  resize.observe(stage);

  function draw(now: number) {
    group.rotation.x += (y * 0.2 - group.rotation.x) * 0.05;
    group.rotation.y += (x * 0.3 - group.rotation.y) * 0.05;
    group.rotation.z = now * 0.00011;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }

  function update() {
    cancelAnimationFrame(frame);
    const enabled = visible && !document.hidden && desktop.matches && !motion.matches;
    canvas.classList.toggle('is-live', enabled);
    if (enabled) frame = requestAnimationFrame(draw);
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    update();
  });
  observer.observe(stage);
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', update);
  desktop.addEventListener('change', update);
  stage.addEventListener('pointermove', (event) => {
    const bounds = stage.getBoundingClientRect();
    x = (event.clientX - bounds.left) / bounds.width - 0.5;
    y = (event.clientY - bounds.top) / bounds.height - 0.5;
  });
  stage.addEventListener('pointerleave', () => { x = 0; y = 0; });
  canvas.addEventListener('webglcontextlost', () => observer.unobserve(stage), { once: true });
  canvas.addEventListener('webglcontextlost', () => { visible = false; update(); }, { once: true });
}

import {
  BufferGeometry, Float32BufferAttribute, Group, PerspectiveCamera,
  Points, PointsMaterial, Scene, WebGLRenderer
} from 'three';
export { mountPortraitMotion } from './portrait-motion.js';

export function mountHeroScene(host, ScrollTrigger) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return;
  }

  const canvas = renderer.domElement;
  canvas.className = 'hero-scene';
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 20);
  camera.position.z = 7;
  const curves = new Group();
  scene.add(curves);
  const positions = [];
  // A pair of loose, interleaved ribbons picks up the clinic's curves motif.
  for (let index = 0; index < 1700; index++) {
    const distance = index / 1700;
    const angle = distance * Math.PI * 4.4 + (index % 2) * Math.PI;
    const spread = Math.sin(index * 2.39) * .19;
    const radius = 1.22 + spread + .34 * Math.sin(distance * Math.PI);
    positions.push(
      Math.cos(angle) * radius,
      (distance - .5) * 3.3 + spread,
      Math.sin(angle) * radius + spread
    );
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  const material = new PointsMaterial({
    color: 0xa14d82, size: .025, transparent: true, opacity: .43, depthWrite: false
  });
  curves.add(new Points(geometry, material));

  let progress = 0;
  function draw() {
    curves.rotation.set(.12 + progress * .5, -.32 + progress * 1.42, -.38 + progress * .42);
    renderer.render(scene, camera);
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const sceneWidth = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
    curves.scale.setScalar(Math.min(1.05, sceneWidth * .24));
    curves.position.set(sceneWidth * .04, .08, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    draw();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const trigger = ScrollTrigger.create({
    trigger: host.closest('.hero'),
    start: 'top top',
    end: 'bottom top',
    onUpdate: self => {
      progress = self.progress;
      if (progress < 1) draw();
    }
  });
  progress = trigger.progress;
  resize();
  canvas.addEventListener('webglcontextrestored', draw);

  return () => {
    trigger.kill();
    resizeObserver.disconnect();
    canvas.removeEventListener('webglcontextrestored', draw);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}

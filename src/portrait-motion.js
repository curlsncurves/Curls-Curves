import {
  Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture,
  WebGLRenderer
} from 'three';

const fragmentShader = `
  uniform sampler2D portrait;
  uniform float elapsed;
  varying vec2 coordinates;

  float lockMask(vec2 point, float center, float width, vec4 vertical) {
    float acrossLock = 1.0 - smoothstep(0.42, 1.0, abs(point.x - center) / width);
    return acrossLock * smoothstep(vertical.x, vertical.y, point.y)
      * (1.0 - smoothstep(vertical.z, vertical.w, point.y));
  }

  vec4 samplePortrait(vec2 point) {
    return texture2D(portrait, vec2(point.x, 1.0 - point.y));
  }

  void main() {
    vec2 point = vec2(coordinates.x, 1.0 - coordinates.y);
    vec2 source = point;
    // Trace the visible locks independently so the waves stop inside the hair.
    float rightCenter = mix(0.711, 0.803, smoothstep(0.26, 0.67, point.y))
      - 0.033 * smoothstep(0.75, 0.94, point.y);
    float rightWidth = 0.029 + 0.033 * smoothstep(0.43, 0.65, point.y)
      - 0.034 * smoothstep(0.78, 0.96, point.y);
    float right = lockMask(point, rightCenter, rightWidth, vec4(0.27, 0.44, 0.89, 0.97));

    float leftCenter = mix(0.291, 0.315, smoothstep(0.40, 0.52, point.y))
      - 0.022 * smoothstep(0.53, 0.60, point.y);
    float leftWidth = mix(0.017, 0.030, smoothstep(0.42, 0.53, point.y));
    float left = lockMask(point, leftCenter, leftWidth, vec4(0.24, 0.36, 0.56, 0.603));

    float rightWave = 0.012 * sin(elapsed * 1.65 - point.y * 19.0)
      + 0.005 * sin(elapsed * 1.06 - point.y * 7.0);
    float leftWave = 0.008 * sin(elapsed * 1.58 - point.y * 22.0 + 1.2)
      + 0.003 * sin(elapsed * 1.01 - point.y * 8.0);
    source.x += rightWave * right + leftWave * left;

    // Follow the swept fringe above the forehead. Fade out before the hairline.
    float sweepY = 0.095 + 0.108 * smoothstep(0.49, 0.74, point.x);
    float sweep = (1.0 - smoothstep(0.010, 0.037, abs(point.y - sweepY)))
      * smoothstep(0.33, 0.44, point.x) * (1.0 - smoothstep(0.67, 0.77, point.x));
    float frontWave = sin(elapsed * 1.44 - point.x * 15.0)
      + 0.32 * sin(elapsed * 0.87 - point.x * 6.0);
    source += vec2(0.004, 0.006) * frontWave * sweep;

    gl_FragColor = samplePortrait(source);
  }
`;

export function mountPortraitMotion(host) {
  const image = host.querySelector('img[src$="/home-hero-portrait.webp"]');
  if (!image) return;

  let disposed = false;
  let cleanup;
  image.decode().then(() => {
    if (!disposed) cleanup = animatePortrait(host, image);
  }).catch(() => { /* The static portrait remains visible. */ });
  return () => {
    disposed = true;
    cleanup?.();
  };
}

function animatePortrait(host, image) {
  let renderer;
  try {
    renderer = new WebGLRenderer({
      alpha: true, premultipliedAlpha: false, powerPreference: 'low-power'
    });
  } catch {
    return;
  }
  const canvas = renderer.domElement;
  canvas.className = 'hero-portrait-motion';
  canvas.setAttribute('aria-hidden', 'true');
  const texture = new Texture(image);
  texture.needsUpdate = true;
  const geometry = new PlaneGeometry(2, 2);
  const uniforms = {
    portrait: { value: texture },
    elapsed: { value: 0 }
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 coordinates;
      void main() {
        coordinates = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader
  });
  const scene = new Scene();
  scene.add(new Mesh(geometry, material));
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  host.insertBefore(canvas, image.nextSibling);

  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let contextLost = false;
  let start = 0;
  let lastFrame = 0;
  const render = () => renderer.render(scene, camera);

  function resize() {
    const width = image.offsetWidth;
    const height = image.offsetHeight;
    if (!width || !height || contextLost) return;
    const style = getComputedStyle(image);
    canvas.style.left = image.offsetLeft + 'px';
    canvas.style.top = image.offsetTop + 'px';
    canvas.style.transform = style.transform;
    canvas.style.transformOrigin = style.transformOrigin;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    render();
  }

  function tick(time) {
    if (time - lastFrame < 32) return;
    lastFrame = time;
    const seconds = (time - start) / 1000;
    uniforms.elapsed.value = seconds;
    render();
  }

  function sync() {
    const running = visible && !document.hidden && !preference.matches && !contextLost;
    if (running) {
      resize();
      start = performance.now();
    }
    host.classList.toggle('portrait-motion-active', running);
    renderer.setAnimationLoop(running ? tick : null);
  }
  function loseContext() {
    contextLost = true;
    sync();
  }

  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(resize);
  visibility.observe(image);
  size.observe(image);
  preference.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', loseContext);

  return () => {
    visibility.disconnect();
    size.disconnect();
    preference.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
    canvas.removeEventListener('webglcontextlost', loseContext);
    host.classList.remove('portrait-motion-active');
    renderer.setAnimationLoop(null);
    geometry.dispose();
    material.dispose();
    texture.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}

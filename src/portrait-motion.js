import {
  Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture,
  WebGLRenderer
} from 'three';

const fragmentShader = `
  uniform sampler2D portrait;
  uniform float elapsed;
  uniform bool compact;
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
    // The front lock clears the cheek and widens over the viewer's left shoulder.
    float leftCenter = 0.252 - 0.013 * smoothstep(0.52, 0.71, point.y)
      + 0.045 * smoothstep(0.76, 0.94, point.y);
    float leftWidth = mix(0.028, 0.077, smoothstep(0.48, 0.72, point.y))
      - 0.022 * smoothstep(0.88, 0.99, point.y);
    float left = lockMask(point, leftCenter, leftWidth, vec4(0.26, 0.46, 0.91, 0.998));

    // The back lock follows the outside of the ear and stops above the saree.
    float rightCenter = 0.746 + 0.022 * smoothstep(0.42, 0.61, point.y)
      - 0.016 * smoothstep(0.61, 0.75, point.y);
    float rightWidth = mix(0.022, 0.056, smoothstep(0.46, 0.58, point.y));
    float right = lockMask(point, rightCenter, rightWidth, vec4(0.31, 0.49, 0.71, 0.782));
    float outerCurl = lockMask(point, 0.187, 0.030, vec4(0.56, 0.64, 0.70, 0.75));

    float leftWave = 0.014 * sin(elapsed * 1.72 - point.y * 15.0)
      + 0.005 * sin(elapsed * 1.09 - point.y * 24.0 + 0.7);
    float rightWave = 0.012 * sin(elapsed * 1.55 - point.y * 17.0 + 1.2)
      + 0.004 * sin(elapsed * 0.94 - point.y * 11.0);
    source.x += leftWave * left + rightWave * right + 0.007 * outerCurl * sin(elapsed * 1.6 - point.y * 14.0);
    source.y += 0.003 * (left * cos(elapsed * 1.72 - point.y * 15.0)
      + right * cos(elapsed * 1.55 - point.y * 17.0 + 1.2));

    // The swept front section moves gently within the hairline.
    float sweepX = (point.x - 0.46) / 0.24;
    float sweepY = 0.080 + 0.12 * sweepX * sweepX;
    float sweep = (1.0 - smoothstep(0.007, 0.024, abs(point.y - sweepY)))
      * smoothstep(0.34, 0.39, point.x) * (1.0 - smoothstep(0.60, 0.68, point.x));
    float frontWave = sin(elapsed * 1.52 - point.x * 12.0)
      + 0.35 * sin(elapsed * 0.94 - point.x * 19.0);
    source += vec2(0.004, 0.006) * frontWave * sweep;

    vec4 color = samplePortrait(source);
    if (compact) {
      // Blend only opaque hair over the browser-rendered portrait.
      float movement = max(max(left, right), max(outerCurl, sweep));
      float interior = min(color.a, samplePortrait(point).a);
      color.a = smoothstep(0.02, 0.42, movement) * smoothstep(0.94, 1.0, interior);
      color.rgb *= color.a;
    }
    gl_FragColor = color;
  }
`;

export function mountPortraitMotion(host, compact = false) {
  const image = host.querySelector('img[src$="/eb54961537eac86910d1.webp"]');
  if (!image) return;

  let disposed = false;
  let cleanup;
  image.decode().then(() => readTextureImage(image)).then(source => {
    if (!disposed) cleanup = animatePortrait(host, image, source, compact);
  }).catch(() => { /* The static portrait remains visible. */ });
  return () => {
    disposed = true;
    cleanup?.();
  };
}

async function readTextureImage(image) {
  // A srcset element can report density-corrected dimensions, while WebGL
  // uploads the full selected bitmap. An image with a single URL reports both correctly.
  const source = new Image();
  source.src = image.currentSrc || image.src;
  await source.decode();
  return source;
}

function animatePortrait(host, image, source, compact) {
  let renderer;
  try {
    renderer = new WebGLRenderer({
      alpha: true, premultipliedAlpha: compact, powerPreference: 'low-power'
    });
  } catch {
    return;
  }
  const canvas = renderer.domElement;
  canvas.className = 'hero-portrait-motion';
  if (compact) canvas.classList.add('hero-portrait-motion-overlay');
  canvas.setAttribute('aria-hidden', 'true');
  const texture = new Texture(source);
  texture.needsUpdate = true;
  const geometry = new PlaneGeometry(2, 2);
  const uniforms = {
    portrait: { value: texture },
    elapsed: { value: 0 },
    compact: { value: compact }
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
  let active = true;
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
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.25 : 1.5));
    renderer.setSize(width, height);
    if (compact) {
      canvas.style.width = style.width;
      canvas.style.height = style.height;
    }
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
  function refreshTexture() {
    const url = image.currentSrc;
    if (texture.image.src === url) return;
    readTextureImage(image).then(bitmap => {
      if (!active || image.currentSrc !== url) return;
      texture.image = bitmap;
      texture.needsUpdate = true;
      resize();
    }).catch(() => {});
  }

  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(resize);
  visibility.observe(image);
  size.observe(image);
  image.addEventListener('load', refreshTexture);
  preference.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', loseContext);

  return () => {
    active = false;
    visibility.disconnect();
    size.disconnect();
    image.removeEventListener('load', refreshTexture);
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

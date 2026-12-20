import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { construct, type Room } from './models';

export function start(canvas: HTMLCanvasElement, room: Room) {
  const outside = room === 'village',
    container = canvas.parentElement!;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  const modest = navigator.hardwareConcurrency <= 4 || matchMedia('(pointer:coarse)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new T.Scene();
  const camera = outside
    ? new T.OrthographicCamera(-15, 15, 8, -8, 1, 115)
    : new T.PerspectiveCamera(45, 1, 0.4, 60);
  const sun = new T.DirectionalLight(outside ? 0xffe6ba : 0xffdfae, outside ? 2.28 : 2.12);
  if (outside) {
    sun.position.set(13, 22, 14);
  } else {
    sun.position.set(-17, 13, 5);
    sun.target.position.set(-7, 2, 0);
    scene.add(sun.target);
  }
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 0.1, far: 72 });
  sun.shadow.normalBias = 0.037;
  sun.shadow.bias = -0.00025;
  if (!outside)
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, far: 36 });
  sun.shadow.mapSize.setScalar(modest || !outside ? 1024 : 2048);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const ambient = new T.HemisphereLight(
    outside ? 0xdbefff : 0xffefde,
    outside ? 0xd2acc6 : 0x987aac,
    outside ? 1.6 : 1.08,
  );
  scene.add(sun, ambient);
  scene.background = new T.Color(outside ? 0x95d8ed : 0x412939);
  scene.fog = new T.Fog(outside ? 0xbcdeed : 0x754330, 54, 98);
  const hearth = construct(scene, room, modest);
  const clock = new T.Group();
  clock.position.set(5.84, 6.46, 2.24);
  clock.scale.setScalar(2.22);
  scene.add(clock);
  const leaves: T.Object3D[] = [];
  const loader = new GLTFLoader();
  let stopped = false,
    frame = 0,
    last = 0,
    time = 0,
    slow = 0,
    low = modest;
  function release(root: T.Object3D) {
    root.traverse((o) => {
      if (o instanceof T.InstancedMesh) o.dispose();
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        for (const m of [o.material].flat()) {
          m.map?.dispose();
          m.dispose();
        }
      }
    });
  }
  let lastWidth = 0,
    lastHeight = 0;
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(
      devicePixelRatio,
      1.8,
      Math.sqrt((low ? 730000 : 1800000) / (width * height)),
    );
    const pixelsX = Math.round(width * ratio);
    const pixelsY = Math.round(height * ratio);
    if (
      lastWidth === width &&
      lastHeight === height &&
      canvas.width === pixelsX &&
      canvas.height === pixelsY
    )
      return;
    lastWidth = width;
    lastHeight = height;
    renderer.setSize(pixelsX, pixelsY, false);
    if (camera instanceof T.PerspectiveCamera) {
      // Keep the workbench in frame in both the desktop column and the wide phone view.
      const aspect = width / height;
      const stacked = matchMedia('(max-width:900px), (max-aspect-ratio: 1/1)').matches;
      const viewHeight = T.MathUtils.clamp((stacked ? 11.9 : 13.8) / aspect, 9.5, 16);
      const focus = new T.Vector3(-7.2, aspect > 1.45 ? 3.85 : 3.45, 0.3);
      camera.position.set(4.7, 3.6, 14.4).add(focus);
      camera.lookAt(focus);
      camera.fov = T.MathUtils.radToDeg(
        2 * Math.atan(viewHeight / (2 * camera.position.distanceTo(focus))),
      );
      camera.aspect = aspect;
      if (stacked) camera.clearViewOffset();
      else camera.setViewOffset(width, height, width * 0.132, 0, width, height);
    } else {
      const compact = matchMedia('(max-width:850px), (max-aspect-ratio:6/5)').matches;
      // Frame the four destinations on small screens. Wider views also show the market.
      const span = compact ? 27 : 33.6;
      const vertical = compact
        ? T.MathUtils.clamp((span * height) / width, 17, 60)
        : T.MathUtils.clamp((span * height) / width, 16.7, 22.6);
      const angle = compact ? 0.48 : 0.31;
      const top = compact ? Math.max(12.6, vertical * 0.53 + 4) : vertical * 0.73;
      const centerY = top - vertical / 2;
      camera.position.set(
        compact ? 2.03 : -1.62,
        centerY / Math.cos(angle) + 50 * Math.sin(angle),
        50 * Math.cos(angle),
      );
      camera.rotation.x = -angle;
      Object.assign(camera, {
        left: -span / 2,
        right: span / 2,
        top: vertical / 2,
        bottom: -vertical / 2,
      });
    }
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
    draw();
  }
  function draw() {
    // The opaque room covers the entire street, including on direct article links.
    if (stopped || (outside && document.querySelector('dialog[open]'))) return;
    if (clock.children.length === 3) {
      const now = new Date();
      clock.children[1].rotation.z = (-(now.getHours() + now.getMinutes() / 60) * Math.PI) / 6;
      clock.children[2].rotation.z = (-now.getMinutes() * Math.PI) / 30;
    }
    hearth.forEach(
      (l) =>
        (l.intensity = (outside ? 7 : 19) + Math.sin(time * 6) * 1.24 + Math.cos(time * 11) * 0.67),
    );
    leaves.forEach((leaf, i) => {
      const f = (time * (0.06 + (i % 3) * 0.018) + i * 0.618) % 1;
      leaf.position.set(
        ((i * 7.83) % 31) - 16 + 3 * f + Math.sin(time + i) * 0.62,
        13 * (1 - f),
        3 + ((i * 4.65) % 4),
      );
      leaf.rotation.set(time + i, time * 0.82 + i, Math.sin(time * 0.94 + i) * 0.74);
      leaf.visible = !still.matches;
    });
    renderer.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = 'true';
  }
  function animate(now: number) {
    frame = 0;
    if (
      stopped ||
      document.hidden ||
      still.matches ||
      (outside && document.querySelector('dialog[open],.expanded'))
    )
      return;
    if (!outside && !hearth.length) return;
    if (now - last > (low ? 78 : 40)) {
      if (!low && now - last > 85 && ++slow === 6) {
        low = true;
        resize();
      }
      time += Math.min((now - last) / 1000, 0.1);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function resume() {
    if (!stopped && !document.hidden) {
      draw();
      if (!frame) frame = requestAnimationFrame(animate);
    }
  }
  if (outside) {
    Promise.all(
      ['clock_dial', 'hour_hand', 'minute_hand'].map((name) =>
        loader.loadAsync('/assets/' + name + '.glb'),
      ),
    )
      .then((models) => {
        if (stopped) {
          models.forEach((m) => release(m.scene));
          return;
        }
        models.forEach(({ scene: model }, i) => {
          model.position.set(0, i ? 0 : -0.5, i * 0.065);
          model.traverse((m) => {
            if (m instanceof T.Mesh) m.material.metalness = 0.1;
          });
          clock.add(model);
        });
        draw();
      })
      .catch(() => {});
    if (!still.matches)
      for (const name of ['maple_red', 'maple_gold']) {
        loader.load('/assets/' + name + '.glb', ({ scene: model }) => {
          if (stopped) {
            release(model);
            return;
          }
          for (let i = 0; i < (modest ? 4 : 8); i++) {
            const leaf = model.clone();
            leaf.scale.setScalar(0.5 + (i % 3) * 0.22);
            leaves.push(leaf);
            scene.add(leaf);
          }
        });
      }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const statusObserver = new MutationObserver(resume);
  if (outside) statusObserver.observe(container, { attributes: true, attributeFilter: ['class'] });
  const timer = outside
    ? window.setInterval(() => {
        if (!document.hidden && !frame) draw();
      }, 30000)
    : undefined;
  document.addEventListener('visibilitychange', resume);
  if (outside) document.addEventListener('close', resume, true);
  still.addEventListener('change', resume);
  resize();
  frame = requestAnimationFrame(animate);
  return () => {
    stopped = true;
    clearInterval(timer);
    cancelAnimationFrame(frame);
    observer.disconnect();
    statusObserver.disconnect();
    still.removeEventListener('change', resume);
    document.removeEventListener('visibilitychange', resume);
    document.removeEventListener('close', resume, true);
    release(scene);
    sun.shadow.dispose();
    renderer.dispose();
  };
}

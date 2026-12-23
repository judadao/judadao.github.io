import * as T from 'three';
import { construct, type Room } from './models';

export function start(canvas: HTMLCanvasElement, room: Room) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  const modest = navigator.hardwareConcurrency <= 4 || matchMedia('(pointer:coarse)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(45, 1, 0.4, 60);
  const sun = new T.DirectionalLight(0xffdfae, 2.12);
  sun.position.set(-17, 13, 5);
  sun.target.position.set(-7, 2, 0);
  scene.add(sun.target);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -12,
    right: 12,
    top: 12,
    bottom: -12,
    near: 0.1,
    far: 36,
  });
  sun.shadow.normalBias = 0.037;
  sun.shadow.bias = -0.00025;
  sun.shadow.mapSize.setScalar(1024);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  scene.add(sun, new T.HemisphereLight(0xffefde, 0x987aac, 1.08));
  scene.background = new T.Color(0x412939);
  scene.fog = new T.Fog(0x754330, 54, 98);
  const hearth = construct(scene, room);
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
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
    draw();
  }
  function draw() {
    if (stopped) return;
    hearth.forEach(
      (l) => (l.intensity = 19 + Math.sin(time * 6) * 1.24 + Math.cos(time * 11) * 0.67),
    );
    renderer.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = 'true';
  }
  function animate(now: number) {
    frame = 0;
    if (stopped || document.hidden || still.matches || !hearth.length) return;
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
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  document.addEventListener('visibilitychange', resume);
  still.addEventListener('change', resume);
  resize();
  frame = requestAnimationFrame(animate);
  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    still.removeEventListener('change', resume);
    document.removeEventListener('visibilitychange', resume);
    release(scene);
    sun.shadow.dispose();
    renderer.dispose();
  };
}

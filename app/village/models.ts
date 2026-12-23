import * as T from 'three';

export type Room = 'guild' | 'armory' | 'academy';
const timber = 0x72412e,
  dark = 0x40252a,
  oak = 0xb26a38,
  gold = 0xf5bc54,
  wall = 0xffdfad,
  slate = 0x50485b,
  stone = 0xa7978c,
  iron = 0x303144,
  ruby = 0xb12830,
  teal = 0x116477;
const beam = [timber, 0x84442b, 0x955530, 0x884931];
const rock = [stone, 0xb4a295, 0xccb89e, 0x8a8082];

export function construct(scene: T.Scene, room: Room) {
  let seed = 94;
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pick = (a: number[]) => a[Math.floor(rnd() * a.length)];
  const primitives = {
    block: new T.BoxGeometry(),
    ball: new T.DodecahedronGeometry(0.5),
    gem: new T.IcosahedronGeometry(0.5),
    shaft: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    cone: new T.ConeGeometry(0.5, 1, 8),
    point: new T.ConeGeometry(0.5, 1, 4, 1, false, Math.PI / 4),
    wedge: new T.CylinderGeometry(0.5, 0.5, 1, 3),
  };
  const matte = new T.MeshStandardMaterial({ flatShading: true, roughness: 0.93 });
  const lit = new T.MeshBasicMaterial();
  const data = new Map<T.BufferGeometry, { matrix: T.Matrix4; color: T.Color; light: boolean }[]>();
  const world = new T.Matrix4();
  const transform = new T.Object3D();
  type Frame = T.Matrix4;
  function group(p: Frame, x = 0, y = 0, z = 0, yaw = 0, roll = 0, pitch = 0, scale = 1) {
    transform.position.set(x, y, z);
    transform.rotation.set(pitch, yaw, roll);
    transform.scale.setScalar(scale);
    transform.updateMatrix();
    return new T.Matrix4().multiplyMatrices(p, transform.matrix);
  }
  function mesh(
    p: Frame,
    kind: keyof typeof primitives,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll = 0,
    pitch = 0,
  ) {
    const geo = primitives[kind];
    if (!data.has(geo)) data.set(geo, []);
    const matrix = group(p, x, y, z, 0, roll, pitch).scale(new T.Vector3(w, h, d));
    data.get(geo)!.push({ matrix, color: new T.Color(Math.abs(c)), light: c < 0 });
  }
  const box = (
    p: Frame,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) => mesh(p, 'block', c, x, y, z, w, h, d, r);
  const sphere = (p: Frame, c: number, x: number, y: number, z: number, w: number, h = w, d = w) =>
    mesh(p, 'ball', c, x, y, z, w, h, d);
  const post = (p: Frame, c: number, x: number, y: number, z: number, w: number, h: number) =>
    mesh(p, 'shaft', c, x, y, z, w, h, w);
  const disc = (p: Frame, c: number, x: number, y: number, z: number, w: number, d: number) =>
    mesh(p, 'shaft', c, x, y, z, w, d, w, 0, Math.PI / 2);
  const sides = [-1, 1];
  const fire: T.PointLight[] = [];
  function lamp(p: Frame, x: number, y: number, z: number) {
    const a = group(p, x, y, z);
    box(a, -0xffd376, 0, 0, 0, 0.36, 0.56, 0.36);
    for (const s of sides) {
      box(a, iron, 0, s * 0.32, 0, 0.52, 0.1, 0.52);
      for (const f of sides) box(a, timber, s * 0.18, 0, f * 0.18, 0.045, 0.59, 0.045);
    }
    mesh(a, 'point', iron, 0, 0.5, 0, 0.86, 0.32, 0.86);
    sphere(a, gold, 0, 0.7, 0, 0.14);
    mesh(a, 'point', gold, 0, -0.49, 0, 0.39, 0.24, 0.39, Math.PI);
  }
  function barrel(p: Frame, x: number, z: number, s = 1) {
    const b = group(p, x, 0, z, 0, 0, 0, s);
    post(b, oak, 0, 0.55, 0, 0.92, 1.1);
    for (let i = 0; i < 12; i++) {
      const a = group(b, 0, 0, 0, (i * Math.PI) / 6);
      box(a, pick(beam), 0, 0.54, 0.45, 0.227, 1.1, 0.06);
    }
    for (const y of [0.12, 0.83, 1.06]) post(b, iron, 0, y, 0, 1.01, 0.082);
    post(b, timber, 0, 1.11, 0, 0.78, 0.04);
  }
  function blade(p: Frame, x: number, y: number, z: number, r = 0, s = 1) {
    const b = group(p, x, y, z, 0, r, 0, s);
    box(b, 0xc4e6eb, 0, 0.36, 0, 0.24, 1.53, 0.09);
    box(b, 0x7fa1b9, 0.065, 0.36, 0.046, 0.09, 1.52, 0.02);
    mesh(b, 'point', 0xd7f0f4, 0, 1.32, 0, 0.36, 0.43, 0.16);
    box(b, oak, 0, -0.76, 0, 0.14, 0.67, 0.13);
    box(b, gold, 0, -0.43, 0, 0.86, 0.13, 0.18);
    sphere(b, gold, 0, -1.09, 0, 0.24);
    box(b, ruby, 0, -0.43, 0.13, 0.19, 0.19, 0.08, 0.785);
  }
  function shield(p: Frame, x: number, y: number, z: number, size: number) {
    const a = group(p, x, y, z, 0, 0, 0, size);
    disc(a, gold, 0, 0, 0, 1.75, 0.18);
    disc(a, ruby, 0, 0, 0.11, 1.53, 0.11);
    box(a, gold, 0, 0, 0.19, 0.69, 0.69, 0.08, 0.785);
    box(a, teal, 0, 0, 0.25, 0.39, 0.39, 0.08, 0.785);
    for (let i = 0; i < 8; i++) sphere(group(a, 0, 0, 0, 0, i * 0.785), gold, 0, 0.67, 0.24, 0.087);
  }
  function arch(p: Frame, x: number, y: number, z: number, r: number, c: number) {
    const a = group(p, x, y, z);
    for (let i = 0; i < 15; i++) {
      const f = group(a, 0, 0, 0, 0, ((i - 7) * Math.PI) / 15);
      box(f, i === 7 ? gold : c, 0, r, 0, r * 0.224, i === 7 ? 0.47 : 0.31, 0.42);
    }
    for (const s of sides) {
      box(a, c, s * r, -y / 2, 0, 0.32, y, 0.42);
      box(a, dark, s * r, 0, 0, 0.46, 0.16, 0.56);
    }
  }
  function windowAt(p: Frame, x: number, y: number, z: number, w = 0.89, h = 1.26) {
    box(p, dark, x, y, z, w + 0.24, h + 0.25, 0.13);
    box(p, -0xffc461, x, y, z + 0.085, w, h, 0.1);
    box(p, timber, x, y, z + 0.15, 0.088, h, 0.08);
    box(p, timber, x, y + 0.12, z + 0.15, w, 0.084, 0.08);
    for (const s of sides) box(p, oak, x, y + s * (h * 0.5 + 0.13), z + 0.06, w + 0.47, 0.14, 0.34);
  }
  function fireplace(p: Frame) {
    box(p, iron, 0, 1.24, 0, 3.7, 3.04, 0.78);
    for (const s of sides) {
      for (let i = 0; i < 6; i++)
        box(p, pick(rock), s * 1.59, 0.226 + i * 0.45, 0.43, 0.67, 0.423, 0.76);
    }
    box(p, slate, 0, 2.78, 0.42, 4, 0.42, 0.86);
    arch(p, 0, 1.06, 0.56, 1.27, 0x88756b);
    for (let i = 0; i < 19; i++) {
      const x = rnd() * 2 - 1;
      mesh(
        p,
        'cone',
        pick([-0xffb220, -0xff6116, -0xffe18b]),
        x,
        0.55,
        0.53 + rnd() * 0.43,
        0.49,
        (2.4 - Math.abs(x)) * (0.52 + rnd() * 0.51),
        0.42,
        rnd() - 0.5,
      );
    }
    const light = new T.PointLight(0xff6920, 7, 4.6);
    light.position.set(0, 0.93, 1.69).applyMatrix4(p);
    scene.add(light);
    fire.push(light);
    box(p, iron, 0, 0.25, 0.91, 2.66, 0.16, 0.29);
  }
  function anvil(p: Frame, x: number, z: number) {
    post(p, timber, x, 0.45, z, 1.15, 0.89);
    post(p, iron, x, 0.77, z, 1.19, 0.12);
    box(p, iron, x, 1.02, z, 1.08, 0.24, 0.7);
    box(p, slate, x, 1.31, z, 0.67, 0.46, 0.5);
    box(p, iron, x, 1.64, z, 1.69, 0.38, 0.65);
    box(p, 0x81918f, x, 1.85, z, 1.74, 0.08, 0.68);
    mesh(p, 'cone', slate, x - 1.08, 1.68, z, 0.52, 0.71, 0.57, Math.PI / 2);
  }
  // Real geometry for the props. Use the existing instancing batches, even for
  // the small accents on the counter and the notices pinned behind it.
  function sconce(x: number, y: number, z: number, strength: number) {
    lamp(group(world, x, y, z, 0, 0, 0, 1.32), 0, 0, 0);
    const glow = new T.PointLight(0xffb64d, strength, 5);
    glow.position.set(x, y, z + 0.34);
    scene.add(glow);
  }
  function pennant(p: Frame, hue: number) {
    box(p, hue, 0, 0, 0, 1.68, 3.6, 0.07);
    box(p, hue, 0, -1.79, 0, 1.18, 1.18, 0.07, Math.PI / 4);
    box(p, gold, 0, 1.81, 0, 2.24, 0.08, 0.11);
    for (const s of sides) {
      sphere(p, gold, 1.1 * s, 1.81, 0, 0.17);
      box(p, gold, 0.7 * s, 0.01, 0.055, 0.045, 3.5, 0.04);
      box(p, gold, 0.35 * s, -2.08, 0.055, 0.045, 1, 0.04, -s * 0.785);
    }
    shield(p, 0, -0.2, 0.11, 0.69);
  }
  function firewood(p: Frame) {
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 4 - r; i++) {
        const a = group(p, (i - 1.5 + r * 0.5) * 0.46, 0.24 + r * 0.4, rnd() * 0.36);
        disc(a, pick(beam), 0, 0, 0, 0.47, 1.76);
        disc(a, 0xd59357, 0, 0, 0.89, 0.35, 0.03);
        disc(a, timber, 0.02, 0.04, 0.91, 0.13, 0.01);
      }
    }
  }
  function workshop() {
    const smith = group(world, -8.18, 0.1, -2, 0, 0, 0, 1.55);
    fireplace(smith);
    for (let row = 0; row < 10; row++) {
      for (let i = 0; i < 5; i++) {
        box(
          smith,
          pick([0x63504e, 0x786158, 0x554650, 0x7a6255]),
          (i - 2) * 0.61 + (row % 2) * 0.11,
          3.15 + row * 0.37,
          -0.08,
          0.6,
          0.36,
          0.94,
        );
      }
    }
    for (const s of sides) {
      blade(smith, 0, 4.24, 0.65, 0.76 * s, 0.93);
      for (const y of [2.75, 3.01]) box(smith, 0xb57846, 0, y, 0.43, 4.1, 0.075, 0.96);
      box(smith, iron, 1.49 * s, 2.86, 0.9, 0.27, 0.45, 0.15);
      sphere(smith, gold, 1.49 * s, 2.87, 0.98, 0.11);
    }
    shield(smith, 0, 3.99, 0.8, 0.76);
    const hearth = group(smith, 0, 0, 0.98);
    box(hearth, slate, 0, 0.06, 0, 4.3, 0.18, 1.4);
    for (let i = 0; i < 48; i++) {
      const x = rnd() * 2.2 - 1.1;
      sphere(
        hearth,
        pick([-0xffb341, -0xff5500, -0xffe38a, 0x451d19]),
        x,
        0.24 + rnd() * 0.11,
        rnd() * 0.36,
        0.29,
        0.21,
        0.31,
      );
      sphere(
        hearth,
        -0xffcd63,
        x * 0.96,
        0.52 + rnd() * 1.35,
        rnd() * 0.32,
        0.019,
        rnd() * 0.074,
        0.026,
      );
    }
    for (const s of sides) {
      const x = -8.18 + s * 4.52;
      const rack = group(world, x, 0.1, -1.32, -s * 0.31);
      for (let i = -2; i <= 2; i++) box(rack, pick(beam), i * 0.51, 2.27, 0, 0.49, 4.5, 0.33);
      for (const y of [0.23, 4.48]) box(rack, dark, 0, y, 0, 2.8, 0.19, 0.62);
      for (const y of [1.48, 2.9]) box(rack, iron, 0, y, 0.17, 2.75, 0.18, 0.34);
      for (let i = -1; i <= 1; i++) blade(rack, 0.78 * i, 2.21, 0.49, 0, 1.36 - 0.22 * Math.abs(i));
      pennant(group(world, x, 6.51, -2.64, -s * 0.23), 0x922734);
    }
    firewood(group(world, -11.42, 0.11, 0.4, 0.38));
    firewood(group(world, -5.04, 0.11, 0.5, -0.23));
    barrel(world, -10.98, 2.44, 1.6);
    barrel(world, -3.41, 1.6, 1.23);
    const anvilStand = group(world, -5.53, 0.1, 3.04, 0.04, 0, 0, 1.4);
    anvil(anvilStand, 0, 0);
    const hammer = group(anvilStand, 0.32, 2.07, -0.01, -0.18);
    box(hammer, oak, -0.62, -0.04, 0, 1.55, 0.13, 0.14, 0.1);
    box(hammer, 0x626b7c, 0, 0, 0, 0.41, 0.36, 0.71);
    for (const s of sides) box(hammer, 0xa3afb1, 0, 0, s * 0.34, 0.45, 0.38, 0.09);
    box(hammer, gold, 0, 0.19, 0, 0.15, 0.03, 0.17);
    const logs = group(world, -9.31, 0.1, 3.15, 0.52);
    for (const s of sides) {
      box(logs, timber, s * 1.13, 0.61, 0, 0.21, 1.22, 1.18);
      box(logs, oak, 0, 1.16, 0.42 * s, 2.82, 0.18, 0.83);
    }
    for (let n = 0; n < 3; n++) {
      for (let k = 0; k < 3 - n; k++)
        box(
          logs,
          n === 2 ? 0xffb342 : 0x88959e,
          0.22 + k * 0.4 + n * 0.2,
          1.35 + n * 0.22,
          -0.03,
          0.37,
          0.2,
          0.82,
        );
    }
    sconce(-10, 2.06, 3.41, 3.6);
    blade(world, -8.6, 1.57, 4.15, -2.84, 1.02);
  }
  function notices() {
    const board = group(world, -8.18, 4.8, -2.1, 0.1);
    box(board, dark, 0, 0, 0, 5.81, 3.66, 0.19);
    for (let i = -3; i <= 3; i++) box(board, pick(beam), 0, i * 0.46, 0.08, 5.46, 0.44, 0.11);
    for (const s of sides) {
      box(board, 0xb87843, 0, 1.75 * s, 0.09, 6.12, 0.2, 0.4);
      box(board, 0xb87843, 2.75 * s, 0, 0.09, 0.2, 3.68, 0.36);
      for (const t of sides) {
        box(board, iron, 2.75 * s, 1.74 * t, 0.26, 0.35, 0.36, 0.21);
        disc(board, gold, 2.75 * s, 1.74 * t, 0.38, 0.14, 0.07);
      }
    }
    // The decorative sheets stay behind the counter. Actual project text lives in HTML.
    for (const [x, y, r, scale] of [
      [-1.86, 0.27, 0.12, 0.94],
      [-0.61, -0.43, -0.08, 0.86],
      [0.76, 0.27, 0.02, 1.12],
      [2, -0.33, -0.16, 0.82],
    ]) {
      const page = group(board, x, y, 0.22, 0, r, 0, scale);
      box(page, pick([0xf7d796, 0xffe8b8, 0xf2cc93]), 0, 0, 0, 1.19, 1.73, 0.06);
      sphere(page, ruby, 0, 0.71, 0.08, 0.12);
      box(page, 0x754531, 0, 0.51, 0.043, 0.76, 0.08, 0.02);
      for (let i = 0; i < 4; i++)
        box(page, 0x986642, -0.06, 0.26 - 0.17 * i, 0.04, 0.56 + rnd() * 0.34, 0.038, 0.02);
      disc(page, ruby, 0.25, -0.53, 0.07, 0.31, 0.068);
      disc(page, gold, 0.25, -0.53, 0.115, 0.16, 0.028);
    }
  }
  function bookcase(shelf: Frame, rows: number) {
    for (let row = 0; row <= rows; row++) {
      const y = 0.24 + row * 1.29;
      box(shelf, dark, 0, y, 0, 3.56, 0.18, 1.26);
      if (row === rows) continue;
      for (let i = -5; i <= 5; i++) {
        const h = 0.61 + rnd() * 0.46;
        const a = group(shelf, i * 0.284, y + 0.09, rnd() * 0.15, 0, rnd() * 0.03);
        box(a, pick([ruby, teal, 0x97633a, 0x354c6a, 0x739077]), 0, h / 2, 0, 0.27, h, 0.83);
        for (const j of [0.17, 0.81]) box(a, gold, 0, h * j, 0.42, 0.27, 0.037, 0.025);
      }
    }
    const height = rows * 1.29 + 0.27;
    for (const side of sides) box(shelf, timber, side * 1.66, 0.1 + height / 2, 0, 0.17, height, 1.31);
  }
  function bookStack(p: Frame) {
    for (let i = 0; i < 3; i++) {
      const a = group(p, 0, 0.2 + i * 0.41, 0, 0.34 - 0.22 * i);
      const color = [0x253652, ruby, 0x187a78][i];
      box(a, wall, 0, 0, 0, 1.71, 0.29, 1.1);
      for (const s of sides) box(a, color, 0, s * 0.17, 0, 1.83, 0.06, 1.22);
      box(a, color, -0.87, 0, 0, 0.11, 0.36, 1.16);
    }
  }
  function openBook(book: Frame) {
    for (const s of sides) {
      const page = group(book, s * 0.53, 0.12, 0, 0, s * 0.14);
      box(page, 0x743922, 0, -0.06, 0, 1.14, 0.11, 1.57);
      box(page, 0xffe1a1, 0, 0.05, 0, 1.05, 0.17, 1.45);
      for (let i = 0; i < 8; i++)
        box(page, 0xb7854b, 0, 0.142, (i - 3.5) * 0.14, 0.45 + rnd() * 0.31, 0.015, 0.021);
    }
  }
  function inkwell(ink: Frame) {
    post(ink, 0x353050, 0, 0.21, 0, 0.53, 0.42);
    post(ink, gold, 0, 0.45, 0, 0.38, 0.11);
    const quill = group(ink, 0, 0.4, 0, 0, -0.47);
    mesh(quill, 'gem', 0xffefc6, 0, 1.02, 0, 0.33, 1.28, 0.11);
    box(quill, gold, 0, 0.81, 0.034, 0.042, 1.67, 0.04);
  }
  function guildDesk() {
    notices();
    for (const s of sides) {
      const shelf = group(world, -8.2 + s * 4.86, 0.1, -2.48, -s * 0.28);
      bookcase(shelf, 4);
      post(shelf, 0x235a57, 0, 5.83, 0, 0.95, 0.84);
      post(shelf, gold, 0, 6.19, 0, 1.08, 0.09);
      for (let i = 0; i < 11; i++) {
        const a = group(shelf, 0, 6.18, 0, i * 2.4);
        mesh(
          a,
          'gem',
          pick([0x669436, 0x447845, 0xa5ba48]),
          0,
          0.32,
          0.36,
          0.43,
          1.36,
          0.24,
          0,
          rnd() * 1.74,
        );
      }
    }
    pennant(group(world, -8.24, 8.56, -2.88), teal);
    const p = group(world, -7.35, 0, 2.5);
    box(p, timber, 0, 1.24, 0, 10, 2.4, 2.03);
    for (let i = -7; i <= 7; i++) box(p, pick(beam), i * 0.66, 1.23, 1.06, 0.635, 2.25, 0.14);
    for (const y of [0.25, 2.43]) {
      box(p, dark, 0, y, 0, 10.46, 0.24, 2.57);
      box(p, gold, 0, y, 1.3, 10.32, 0.04, 0.03);
    }
    box(p, oak, 0, 2.61, 0, 10.51, 0.16, 2.63);
    box(p, teal, 0, 2.71, 0, 2.75, 0.035, 2.71);
    box(p, teal, 0, 1.61, 1.37, 2.75, 2.25, 0.09);
    for (const s of sides) {
      box(p, gold, 1.27 * s, 2.73, 0, 0.041, 0.026, 2.7);
      box(p, gold, 1.27 * s, 1.61, 1.43, 0.04, 2.23, 0.024);
      box(p, dark, 4.6 * s, 1.2, 1.15, 0.35, 2.21, 0.16);
    }
    box(p, gold, 0, 0.57, 1.43, 2.54, 0.04, 0.024);
    shield(p, 0, 1.52, 1.5, 0.94);
    sconce(-10.76, 3.48, 2.52, 5.4);
    post(p, 0x473533, -2.16, 2.79, 0.5, 0.84, 0.16);
    sphere(p, gold, -2.16, 2.91, 0.5, 0.74, 0.58, 0.74);
    post(p, gold, -2.16, 3.21, 0.5, 0.09, 0.27);
    post(p, gold, -2.16, 3.34, 0.5, 0.22, 0.065);
    bookStack(group(p, 3.19, 2.71, 0.33));
    openBook(group(p, 0, 2.79, 0.28, 0.14));
    inkwell(group(p, 1.51, 2.72, -0.23));
    for (const s of sides) barrel(world, -7.35 + s * 5.11, 3.53, 1.38);
  }
  function readingRoom() {
    const jade = 0x225d55;
    const alcove = group(world, -8.74, 0.1, -3.94);
    // A round lattice window framed between the two tall bookcases.
    box(alcove, 0x4a2c28, 0, 5, 0, 6.8, 10.2, 0.18);
    const pane = group(alcove, 0, 5.45, 0.1);
    disc(pane, dark, 0, 0, 0, 5.67, 0.31);
    disc(pane, oak, 0, 0, 0.17, 5.46, 0.12);
    disc(pane, -0xffd483, 0, 0, 0.24, 5.15, 0.06);
    for (let i = -3; i <= 3; i++) {
      const pos = 0.69 * i;
      const length = 2 * Math.sqrt(2.58 ** 2 - pos ** 2);
      box(pane, timber, pos, 0, 0.32, i % 2 ? 0.06 : 0.11, length, 0.08);
      if (i !== 0) box(pane, timber, 0, pos, 0.32, length, 0.06, 0.08);
    }
    box(alcove, oak, 0, 2.52, 0.31, 6, 0.21, 0.89);
    for (const s of sides) {
      const shelf = group(alcove, s * 4.72, 0, 0.94, -s * 0.23);
      bookcase(shelf, 7);
      box(shelf, oak, 0, 9.54, 0, 3.87, 0.21, 1.48);
      box(shelf, gold, 0, 9.44, 0.74, 3.74, 0.045, 0.06);
      for (const f of sides) box(shelf, oak, f * 1.67, 4.7, 0.69, 0.19, 9.32, 0.15);
    }
    const ladder = group(world, -10.82, 0.11, 0.54, 0.12, 0, -0.3);
    for (const s of sides) box(ladder, oak, s * 0.68, 3.39, 0, 0.15, 6.8, 0.16);
    for (let i = 0; i < 9; i++) box(ladder, 0xd09559, 0, 0.5 + 0.69 * i, 0, 1.43, 0.095, 0.23);

    const desk = group(world, -6.78, 0.12, 2.29, 0.12);
    box(desk, 0x852e30, 0, 0.01, -0.15, 8.62, 0.03, 5.8);
    for (const s of sides) {
      box(desk, 0xe4aa5c, 0, 0.03, s * 2.56 - 0.15, 8.26, 0.016, 0.1);
      box(desk, 0xe4aa5c, s * 4.07, 0.03, -0.15, 0.1, 0.016, 5.19);
      for (const f of sides) {
        const leg = group(desk, s * 2.86, 0, f * 1.05);
        post(leg, timber, 0, 1, 0, 0.39, 2);
        for (const y of [0.22, 1.56]) post(leg, oak, 0, y, 0, 0.54, 0.16);
      }
    }
    box(desk, dark, 0, 1.89, 0, 6.54, 0.5, 2.68);
    box(desk, oak, 0, 2.15, 0, 6.94, 0.17, 3);
    box(desk, jade, -0.09, 2.26, 0, 3.15, 0.04, 3.04);
    box(desk, jade, -0.09, 1.76, 1.53, 3.15, 1.05, 0.06);
    for (const y of [1.36, 1.47]) box(desk, gold, -0.09, y, 1.57, 3.15, 0.04, 0.02);
    openBook(group(desk, -0.08, 2.59, 0.13, 0.03, 0, 0.29, 1.29));
    bookStack(group(desk, 2.35, 2.24, -0.44, -0.27, 0, 0, 0.89));
    bookStack(group(desk, -2.43, 2.24, 0.71, 0.12, 0, 0, 0.76));
    inkwell(group(desk, 1.82, 2.25, 0.82));
    sconce(-9.67, 3.15, 1.86, 7);
    bookStack(group(world, -4.66, 0.18, 4.59, 0.18, 0, 0, 1.15));
  }
  function inside() {
    box(world, 0x653b31, -7, 6, -6.1, 55, 28, 0.42);
    for (let i = -25; i <= 10; i++) {
      box(world, pick(beam), i, 0, 0, 0.985, 0.2, 32);
      if (i % 4 === 0) box(world, dark, i, 6, -5, 0.37, 15, 1.77);
      if (Math.abs(i % 4) === 2) {
        windowAt(world, i, 7.6, -5.73, 2.72, 5.68);
        for (const s of sides) {
          box(world, timber, i, 7.6 + s * 1.42, -5.56, 2.72, 0.054, 0.081);
          box(world, timber, i + 0.68 * s, 7.6, -5.56, 0.054, 5.68, 0.081);
        }
      }
    }
    for (const y of [1, 4.6, 10.7]) box(world, dark, -7, y, -4.73, 49, 0.42, 0.71);
    for (const x of [-15, -8, -1]) {
      for (const s of sides) box(world, timber, x + 1.64 * s, 10.62, -4.22, 4.64, 0.37, 0.34, s * 0.71);
    }
    for (const x of [-12.3, -3.15]) {
      post(world, iron, x, 10.65, 1, 0.064, 5.5);
      lamp(group(world, x, 7.48, 1, 0, 0, 0, 1.35), 0, 0, 0);
    }
    if (room === 'academy') readingRoom();
    else if (room === 'armory') workshop();
    else guildDesk();
  }
  inside();
  // Static pieces share geometry and material. This also batches the shadow pass.
  for (const [geometry, items] of data)
    for (const light of [false, true]) {
      const batch = items.filter((m) => m.light === light);
      if (!batch.length) continue;
      const inst = new T.InstancedMesh(geometry, light ? lit : matte, batch.length);
      batch.forEach(({ matrix, color }, i) => {
        inst.setMatrixAt(i, matrix);
        inst.setColorAt(i, color);
      });
      inst.castShadow = inst.receiveShadow = !light;
      scene.add(inst);
    }
  data.clear();
  return fire;
}

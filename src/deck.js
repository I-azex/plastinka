import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
const PI = Math.PI,
  TAU = PI * 2;
export function init(host, albums, state, toggle, scrub, setSpeed) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true }),
    canvas = renderer.domElement;
  host.append(canvas);
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 60),
    pm = new T.PMREMGenerator(renderer);
  cam.position.z = 20;
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  pm.dispose();
  const light = new T.DirectionalLight(0xfffaf3, 1.26);
  light.position.set(-5, 6, 6);
  scene.add(light);
  function put(p, o, x = 0, y = 0, z = 0) {
    p.add(o);
    o.position.set(x, y, z);
    return o;
  }
  const group = (p, ...v) => put(p, new T.Group(), ...v);
  const mat = (color, metalness = 0, roughness = 0.45, map = null) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, map });
  const alu = mat(0xbcbdbd, 0.72, 0.4),
    chrome = mat(0xffffff, 0.98, 0.14),
    black = mat(0x151516, 0.45),
    dark = mat(0x434447, 0.8, 0.25),
    rubber = mat(0x090909),
    acid = new T.MeshBasicMaterial({ color: 0xd8ff3e });
  const box = (p, m, w, h, d, x, y, z, r = 0.02) =>
    put(p, new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m), x, y, z);
  function cyl(p, m, r, d, x, y, z, n = 96) {
    return put(
      p,
      new T.Mesh(new T.CylinderGeometry(r, r, d, n).rotateX(PI / 2), m),
      x,
      y,
      z,
    );
  }
  function tex(size, paint) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    paint(c.getContext("2d"), size);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  const shade = tex(128, (c) => {
    let g = c.createRadialGradient(64, 64, 12, 64, 64, 64);
    g.addColorStop(0, "black");
    g.addColorStop(0.7, "#0009");
    g.addColorStop(1, "#0000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  function plane(p, map, w, h, x, y, z) {
    return put(
      p,
      new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      ),
      x,
      y,
      z,
    );
  }
  function print(p, text, w, x, y, z, color = "#141414") {
    const map = tex(256, (c) => {
      c.fillStyle = color;
      c.textAlign = "center";
      c.font = "900 160px Arial";
      c.fillText(text, 128, 190, 250);
    });
    return plane(p, map, w, 0.19, x, y, z);
  }
  const deck = group(scene),
    X = -0.75;
  plane(deck, shade, 9.45, 7.8, 0, -0.25, -0.78);
  for (let x of [-3.6, 3.6])
    for (let y of [-2.7, 2.7]) {
      cyl(deck, rubber, 0.46, 0.32, x, y, -0.6);
      cyl(deck, dark, 0.47, 0.08, x, y, -0.54);
    }
  box(deck, black, 8.85, 6.85, 0.49, 0, 0, -0.24, 0.15);
  box(deck, alu, 8.9, 6.9, 0.34, 0, 0, 0.13, 0.105);
  box(deck, chrome, 8.86, 6.86, 0.04, 0, 0, 0);
  plane(deck, shade, 7.38, 7.38, X, -0.12, 0.302);
  cyl(deck, black, 3.235, 0.06, X, 0, 0.336, 180);
  cyl(deck, chrome, 3.18, 0.32, X, 0, 0.51, 180);
  cyl(deck, rubber, 3.155, 0.24, X, 0, 0.52, 180);
  const rotor = group(deck, X, 0, 0.52);
  const dots = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), alu, 720);
  rotor.add(dots);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 180; i++) {
      let a = ((i + j * 0.5) * TAU) / 180,
        s = j === 2 ? 0.046 : 0.029;
      dots.setMatrixAt(
        j * 180 + i,
        new T.Matrix4()
          .makeScale(s, s, s * 0.71)
          .setPosition(
            3.159 * Math.sin(a),
            3.159 * Math.cos(a),
            j * 0.059 - 0.091,
          ),
      );
    }
  cyl(deck, black, 3.13, 0.052, X, 0, 0.697, 180);
  cyl(deck, chrome, 0.067, 0.25, X, 0, 0.84);
  const vinyl = tex(1536, (c, n) => {
    c.translate(n / 2, n / 2);
    c.fillStyle = "#101012";
    c.fillRect(-768, -768, n, n);
    for (let r = 220; r < 768; r += 1.46) {
      let v = Math.random() * 32 + 12;
      c.strokeStyle = "rgb(" + v + "," + v + "," + (v + 2) + ")";
      c.lineWidth = 0.85;
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.stroke();
    }
    for (let r of [300, 310, 313, 468, 601, 699, 752, 762]) {
      c.strokeStyle = "#050505";
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.stroke();
    }
    let g = c.createConicGradient(0.2, 0, 0);
    [
      "#0005",
      "#999bab35",
      "#fff5",
      "#88889e23",
      "#0006",
      "#0002",
      "#eee2",
      "#0004",
      "#0006",
      "#777a8835",
      "#fff5",
      "#88889e15",
      "#0006",
      "#0002",
      "#eee2",
      "#0004",
      "#0005",
    ].forEach((col, i) => g.addColorStop(i / 16, col));
    c.fillStyle = g;
    c.fillRect(-768, -768, n, n);
  });
  function record(p) {
    const o = group(p);
    cyl(o, black, 3.065, 0.055, 0, 0, 0, 192);
    put(
      o,
      new T.Mesh(
        new T.CircleGeometry(3.06, 192),
        new T.MeshBasicMaterial({ map: vinyl }),
      ),
      0,
      0,
      0.03,
    );
    const label = put(
      o,
      new T.Mesh(new T.CircleGeometry(0.99, 96), new T.MeshBasicMaterial()),
      0,
      0,
      0.035,
    );
    o.update = (id, b) => {
      if (o.key === id + "-" + b) return;
      o.key = id + "-" + b;
      label.material.map?.dispose();
      label.material.map = tex(512, (c) => {
        c.fillStyle = "#d8ff3e";
        c.fillRect(0, 0, 512, 512);
        c.fillStyle = "#111";
        c.textAlign = "center";
        c.font = "800 44px Unbounded,Arial";
        c.fillText("PLASTINKA", 256, 155, 370);
        c.font = "bold 20px Arial";
        c.fillText("PL — 00" + (id + 1), 95, 265);
        c.fillText("33 ⅓ RPM", 420, 265);
        c.font = "bold 48px Arial";
        c.fillText(b ? "B" : "A", 256, 365);
        c.font = "bold 21px Arial";
        c.fillText(albums[id].title.toUpperCase(), 256, 409);
        c.beginPath();
        c.arc(256, 256, 17, 0, TAU);
        c.fill();
        for (let r of [227, 237, 80]) {
          c.beginPath();
          c.arc(256, 256, r, 0, TAU);
          c.stroke();
        }
      });
      label.material.needsUpdate = true;
    };
    o.label = label;
    return o;
  }
  const disc = record(deck);
  disc.position.set(X, 0, 0.765);
  const pivot = group(deck, 3.24, 1.92, 0.31);
  plane(pivot, shade, 2.8, 2.8, 0.08, -0.13, 0.003);
  for (let [r, d, z, m] of [
    [0.91, 0.1, 0.06, black],
    [0.81, 0.18, 0.17, dark],
    [0.7, 0.1, 0.27, chrome],
    [0.6, 0.24, 0.41, black],
    [0.44, 0.18, 0.61, alu],
  ])
    cyl(pivot, m, r, d, 0, 0, z);
  const arm = group(pivot, 0, 0, 0.74);
  function rod(m, r, h, y) {
    cyl(arm, m, r, h, 0, y, 0).rotation.x = PI / 2;
  }
  rod(chrome, 0.092, 1.43, 0.34);
  rod(black, 0.31, 0.52, 0.86);
  rod(chrome, 0.299, 0.12, 1.11);
  rod(alu, 0.32, 0.11, 0.62);
  box(arm, black, 0.66, 0.6, 0.35, 0, 0, 0.06, 0.12);
  cyl(arm, chrome, 0.218, 0.14, 0, 0, 0.24);
  cyl(arm, dark, 0.09, 0.04, 0, 0, 0.32);
  const path = new T.CatmullRomCurve3(
    [
      [0, 0, 0],
      [0, -1.7, 0],
      [0.04, -2.43, 0],
      [-0.21, -3.18, 0],
      [-0.66, -3.69, 0],
    ].map((v) => new T.Vector3(...v)),
  );
  put(arm, new T.Mesh(new T.TubeGeometry(path, 55, 0.078, 16, false), chrome));
  const head = group(arm, -0.75, -3.78, 0);
  head.rotation.z = -0.73;
  box(head, black, 0.37, 0.77, 0.19, 0, -0.15, 0);
  box(head, acid, 0.32, 0.31, 0.13, 0, -0.42, -0.125);
  box(head, chrome, 0.49, 0.055, 0.05, 0.33, -0.18, 0.1);
  for (let y of [-0.3, -0.05]) cyl(head, alu, 0.046, 0.026, 0, y, 0.102);
  box(deck, black, 0.35, 0.19, 0.68, 3.24, 0.08, 0.64);
  box(deck, dark, 0.105, 2.45, 0.02, 3.95, -1.42, 0.32);
  box(deck, black, 0.26, 0.4, 0.14, 3.95, -1.45, 0.4);
  box(deck, alu, 0.25, 0.034, 0.01, 3.95, -1.45, 0.475);
  for (let i = 0; i < 21; i++)
    box(
      deck,
      black,
      i % 5 ? 0.075 : 0.16,
      0.017,
      0.01,
      3.7,
      -2.57 + i * 0.115,
      0.315,
    );
  print(deck, "PLASTINKA", 1.31, 3.31, -3.03, 0.319);
  print(deck, "START / STOP", 0.77, -3.86, -3.15, 0.312);
  box(deck, black, 0.91, 0.59, 0.071, -3.88, -2.69, 0.351);
  box(deck, alu, 0.84, 0.52, 0.09, -3.88, -2.69, 0.42);
  box(deck, acid, 0.45, 0.048, 0.01, -3.88, -2.57, 0.47);
  for (let i = 0; i < 2; i++) {
    cyl(deck, black, 0.28, 0.16, -3.93, 2.83 - i * 0.71, 0.39);
    cyl(deck, chrome, 0.24, 0.15, -3.93, 2.83 - i * 0.71, 0.475);
  }
  cyl(deck, black, 0.26, 0.25, -3.95, -1.88, 0.443);
  cyl(deck, acid, 0.239, 0.05, -3.95, -1.88, 0.568);
  cyl(deck, dark, 0.2, 0.08, -3.95, -1.88, 0.62);
  for (let i = 0; i < 2; i++) {
    box(deck, dark, 0.5, 0.26, 0.09, -3.01 + i * 0.56, -3.03, 0.383);
    print(deck, i ? "45" : "33", 0.16, -3.01 + i * 0.56, -3.03, 0.43, "white");
  }
  const indicator = box(deck, acid, 0.26, 0.025, 0.02, -3, -3.13, 0.436);
  const crate = group(scene),
    sleeves = albums.map((a) => {
      let map = new T.TextureLoader().load("assets/" + a.id + ".webp", wake);
      map.colorSpace = T.SRGBColorSpace;
      const g = group(crate);
      box(g, black, 6.35, 6.35, 0.105, 0, 0, 0);
      put(
        g,
        new T.Mesh(
          new T.PlaneGeometry(6.34, 6.34),
          new T.MeshBasicMaterial({ map }),
        ),
        0,
        0,
        0.056,
      );
      return g;
    });
  const loose = record(crate);
  box(crate, black, 7.1, 1.13, 3.1, 0, -3.16, -1.37);
  print(crate, "PLASTINKA", 1.9, 0, -3.12, 0.2, "#d8ff3e");
  for (let x of [-3.48, 3.48])
    box(crate, black, 0.15, 2.35, 3.15, x, -2.36, -1.37);
  box(crate, acid, 7.1, 0.07, 0.07, 0, -2.63, 0.19);
  let mx = 0,
    my = 0,
    angle = 0,
    spin = 0,
    step = 0,
    offset = 0,
    slide = 0,
    previous = 0,
    last = 0,
    raf,
    visible = true,
    start,
    flip = 0,
    change = 0,
    old = state.id,
    side = 0,
    fps = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement;
    if (!w || !h) return;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, innerWidth < 700 ? 1.45 : 1.75),
    );
    renderer.setSize(w, h, false);
    let size = Math.max(
      state.crate ? 11 : 10.45,
      ((state.crate ? 8.7 : 7.45) * w) / h,
    );
    cam.left = -size / 2;
    cam.right = size / 2;
    cam.top = (size * h) / w / 2;
    cam.bottom = -cam.top;
    cam.updateProjectionMatrix();
    wake();
  }
  const ro = new ResizeObserver(resize),
    io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
  io.observe(canvas);
  function move(p) {
    ro.disconnect();
    p.append(canvas);
    ro.observe(p);
    resize();
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function draw(t) {
    raf = 0;
    if (!visible) return;
    let dt = Math.min(0.06, (t - last) / 1000),
      ease = reduced.matches ? 1 : 1 - Math.exp(-dt * 9);
    last = t;
    if (dt > 0.045 && state.playing && ++fps === 28) renderer.setPixelRatio(1);
    deck.visible = !state.crate;
    crate.visible = state.crate;
    if (state.crate) {
      crate.rotation.set(-0.31, -0.23, -0.035);
      if (previous !== state.pick) {
        slide =
          (state.pick - previous + albums.length) % albums.length === 1
            ? 1
            : -1;
        previous = state.pick;
      }
      slide *= 1 - ease;
      offset += (Number(state.out) - offset) * ease;
      sleeves.forEach((g, i) => {
        let n = (i - state.pick + albums.length) % albums.length;
        g.visible = n < 6;
        g.position.set(
          -offset * 1.76 + (n ? 0 : slide * 1.7),
          n * 0.46 - 0.44 + (n ? 0 : Math.abs(slide) * 1.25),
          -n * 0.57,
        );
        g.rotation.z = n ? 0 : -slide * 0.17;
        g.rotation.x = -n * 0.055;
      });
      loose.update(state.pick, 0);
      loose.position.set(offset * 2.08, offset * 0.5 - 0.44, -0.13);
      loose.rotation.z = -offset * 0.29;
    } else {
      if (old !== state.id) {
        change = 1;
        old = state.id;
      }
      if (side !== state.side) {
        flip = 1;
        side = state.side;
      }
      if (reduced.matches) flip = change = 0;
      flip = Math.max(0, flip - dt * 1.48);
      change = Math.max(0, change - dt * 1.7);
      indicator.position.x = state.fast ? -2.45 : -3.01;
      disc.update(state.id, flip > 0.5 ? 1 - side : side);
      disc.rotation.y = flip * PI - (flip > 0.5 ? PI : 0);
      disc.position.z = 0.765 + Math.sin(PI * flip) * 3.2 + change * 2;
      disc.position.x = X - change * 7;
      spin += ((state.playing ? 1 : 0) - spin) * ease;
      if (!reduced.matches)
        angle -= ((dt * TAU * (state.fast ? 45 : 100 / 3)) / 60) * spin;
      disc.label.rotation.z = rotor.rotation.z = angle;
      step += ((state.playing && !change && !flip ? 1 : 0) - step) * ease;
      arm.rotation.z = -0.025 - step * (0.225 + 0.345 * state.progress);
      arm.rotation.x = 0.05 * step - 0.16 * Math.sin(step * PI);
      deck.rotation.x += (-0.59 + my * 0.135 - deck.rotation.x) * ease;
      deck.rotation.z += (-0.155 + mx * 0.12 - deck.rotation.z) * ease;
      deck.rotation.y += (-0.085 + mx * 0.1 - deck.rotation.y) * ease;
    }
    renderer.render(scene, cam);
    if (
      !reduced.matches &&
      ((state.playing && !state.crate) ||
        (change && !state.crate) ||
        (flip && !state.crate) ||
        (Math.abs(step - Number(state.playing)) > 0.002 && !state.crate) ||
        (Math.abs(deck.rotation.z + 0.155 - mx * 0.12) > 0.0003 &&
          !state.crate) ||
        (Math.abs(deck.rotation.x + 0.59 - my * 0.135) > 0.0003 &&
          !state.crate) ||
        (state.crate &&
          (Math.abs(Number(state.out) - offset) > 0.002 ||
            Math.abs(slide) > 0.002)))
    )
      wake();
  }
  canvas.onpointerdown = (e) => {
    start = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (reduced.matches) return;
    let r = canvas.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - 0.5;
    my = (e.clientY - r.top) / r.height - 0.5;
    wake();
  };
  canvas.onpointerleave = () => {
    mx = my = 0;
    wake();
  };
  canvas.onpointercancel = () => (start = undefined);
  canvas.onpointerup = (e) => {
    if (start == null) return;
    let d = e.clientX - start;
    start = undefined;
    if (Math.abs(d) < 12) {
      const r = canvas.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(
        {
          x: (2 * (e.clientX - r.left)) / r.width - 1,
          y: 1 - (2 * (e.clientY - r.top)) / r.height,
        },
        cam,
      );
      let hit = ray.intersectObject(deck)[0];
      let pt = hit && deck.worldToLocal(hit.point);
      if (!state.crate && pt && pt.y < -2.78 && pt.x > -3.32 && pt.x < -2.14)
        setSpeed(pt.x > -2.73);
      else toggle();
    } else scrub(d / canvas.clientWidth);
    wake();
  };
  deck.rotation.set(-0.59, -0.085, -0.155);
  move(host);
  return { move, wake };
}

import { useCallback, useEffect, useRef, useState } from "react";
import { legs, radio, type Vehicle } from "../data/world";

/* ------------------------------------------------------------------ */
/*  Strecken-Engine: Segmentprojektion, fester Takt, Ereignisquelle.   */
/* ------------------------------------------------------------------ */

const SEG_LEN = 200;
const RUMBLE_LEN = 3;
const ROAD_WIDTH = 2200;
const DRAW_DIST = 170;
const FOV = 100;
const CAM_HEIGHT = 1150;
const CAM_DEPTH = 1 / Math.tan(((FOV / 2) * Math.PI) / 180);
const FOG_DENSITY = 4.2;
const STEP = 1 / 60;

type Pt = {
  world: { x: number; y: number; z: number };
  cam: { x: number; y: number; z: number };
  scr: { x: number; y: number; w: number; scale: number };
};
type Sprite = { type: SpriteType; offset: number };
type SpriteType = "lampe" | "mast" | "wand" | "haus" | "schild" | "schranke" | "fass";
type Seg = {
  index: number;
  p1: Pt;
  p2: Pt;
  curve: number;
  sprites: Sprite[];
  light: boolean;
  clip: number;
  fog: number;
  looped: boolean;
};

const mkPt = (y: number, z: number): Pt => ({
  world: { x: 0, y, z },
  cam: { x: 0, y: 0, z: 0 },
  scr: { x: 0, y: 0, w: 0, scale: 0 },
});

function lcg(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildTrack(): Seg[] {
  const segs: Seg[] = [];
  const rnd = lcg(20251109);
  const lastY = () => (segs.length === 0 ? 0 : segs[segs.length - 1].p2.world.y);

  const addSegment = (curve: number, y: number) => {
    const n = segs.length;
    segs.push({
      index: n,
      p1: mkPt(lastY(), n * SEG_LEN),
      p2: mkPt(y, (n + 1) * SEG_LEN),
      curve,
      sprites: [],
      light: Math.floor(n / RUMBLE_LEN) % 2 === 0,
      clip: 0,
      fog: 0,
      looped: false,
    });
  };
  const easeIn = (a: number, b: number, p: number) => a + (b - a) * p * p;
  const easeInOut = (a: number, b: number, p: number) =>
    a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);

  const addRoad = (enter: number, hold: number, leave: number, curve: number, y: number) => {
    const startY = lastY();
    const endY = startY + y * SEG_LEN;
    const total = enter + hold + leave;
    let n = 0;
    for (let i = 0; i < enter; i++, n++)
      addSegment(easeIn(0, curve, i / enter), easeInOut(startY, endY, n / total));
    for (let i = 0; i < hold; i++, n++)
      addSegment(curve, easeInOut(startY, endY, n / total));
    for (let i = 0; i < leave; i++, n++)
      addSegment(easeInOut(curve, 0, i / leave), easeInOut(startY, endY, n / total));
  };

  addRoad(30, 60, 30, 0, 0);
  addRoad(24, 40, 24, 2.6, 14);
  addRoad(20, 34, 20, -3.4, -10);
  addRoad(30, 70, 30, 0, 22);
  addRoad(18, 30, 18, 4.2, -18);
  addRoad(22, 44, 22, -2.2, 12);
  addRoad(34, 80, 34, 0, -6);
  addRoad(16, 28, 16, -4.8, 20);
  addRoad(26, 52, 26, 3.2, -14);
  addRoad(30, 60, 30, 0, 8);
  addRoad(20, 36, 20, -3.8, -16);
  addRoad(28, 60, 28, 1.8, 10);
  addRoad(30, 90, 30, 0, 0);

  for (let i = 20; i < segs.length; i += 6) {
    const s = segs[i];
    const r = rnd();
    if (i % 42 === 0) s.sprites.push({ type: "schild", offset: 0 });
    if (i % 24 === 0) s.sprites.push({ type: "lampe", offset: -1.32 });
    else if (i % 12 === 0) s.sprites.push({ type: "mast", offset: 1.28 });
    if (r > 0.72) s.sprites.push({ type: "haus", offset: r > 0.86 ? -2.6 : 2.7 });
    if (r > 0.6 && r < 0.68) s.sprites.push({ type: "wand", offset: r > 0.64 ? -1.7 : 1.7 });
    if (r > 0.5 && r < 0.55) s.sprites.push({ type: "fass", offset: r > 0.525 ? -1.02 : 1.02 });
  }
  for (let i = 180; i < segs.length; i += 300) segs[i].sprites.push({ type: "schranke", offset: 0 });
  return segs;
}

type Atmo = {
  sky: [string, string];
  glow: string;
  fog: [number, number, number];
  road: [number, number, number];
  roadAlt: [number, number, number];
  verge: [number, number, number];
  rumble: [number, number, number];
};

const atmoTable: Atmo[] = [
  {
    sky: ["#0d0c0b", "#4a2a1b"],
    glow: "#d2431f",
    fog: [52, 36, 28],
    road: [26, 23, 20],
    roadAlt: [31, 27, 23],
    verge: [33, 30, 25],
    rumble: [210, 67, 31],
  },
  {
    sky: ["#161310", "#6b4a2e"],
    glow: "#e88a6b",
    fog: [72, 54, 40],
    road: [32, 28, 24],
    roadAlt: [38, 33, 28],
    verge: [42, 38, 30],
    rumble: [210, 67, 31],
  },
  {
    sky: ["#0b0b0c", "#3a241c"],
    glow: "#a63c22",
    fog: [34, 27, 24],
    road: [21, 19, 18],
    roadAlt: [26, 23, 21],
    verge: [25, 25, 23],
    rumble: [210, 67, 31],
  },
  {
    sky: ["#080807", "#2e1c16"],
    glow: "#d2431f",
    fog: [22, 18, 16],
    road: [17, 15, 14],
    roadAlt: [21, 19, 17],
    verge: [19, 18, 16],
    rumble: [142, 42, 18],
  },
  {
    sky: ["#0c1013", "#2a3038"],
    glow: "#7a8894",
    fog: [48, 53, 60],
    road: [27, 29, 33],
    roadAlt: [33, 35, 40],
    verge: [58, 61, 66],
    rumble: [232, 138, 107],
  },
];

function expFog(d: number, density: number) {
  return 1 / Math.pow(Math.E, d * d * density);
}
function mix(a: [number, number, number], b: [number, number, number], t: number) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ] as [number, number, number];
}
function rgb(c: [number, number, number], alpha = 1) {
  return `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${alpha})`;
}

type Traffic = { z: number; offset: number; speed: number; kind: number };

type Engine = {
  segs: Seg[];
  trackLen: number;
  barriers: number[];
  hit: Set<number>;
  pos: number;
  speed: number;
  playerX: number;
  traffic: Traffic[];
  heat: number;
  damage: number;
  fines: number;
  timeLeft: number;
  elapsed: number;
  distance: number;
  topSpeed: number;
  pursuer: number;
  cds: number[];
  session: number;
  nextCheckpoint: number;
  maxSpeed: number;
  acc: number;
  grip: number;
  shake: number;
  banner: string;
  bannerT: number;
  finished: boolean;
};

function makeEngine(v: Vehicle): Engine {
  const segs = buildTrack();
  const rnd = lcg(7734);
  const traffic: Traffic[] = [];
  for (let i = 0; i < 26; i++) {
    traffic.push({
      z: rnd() * segs.length * SEG_LEN,
      offset: -0.66 + rnd() * 1.32,
      speed: 42 + rnd() * 78,
      kind: Math.floor(rnd() * 3),
    });
  }
  const barriers: number[] = [];
  segs.forEach((s) => {
    if (s.sprites.some((sp) => sp.type === "schranke")) barriers.push(s.index * SEG_LEN);
  });
  return {
    segs,
    trackLen: segs.length * SEG_LEN,
    barriers,
    hit: new Set<number>(),
    pos: 0,
    speed: 0,
    playerX: 0,
    traffic,
    heat: 12,
    damage: 0,
    fines: 0,
    timeLeft: 82,
    elapsed: 0,
    distance: 0,
    topSpeed: 0,
    pursuer: 260,
    cds: [0, 0, 0, 0],
    session: 100,
    nextCheckpoint: 0.75,
    maxSpeed: v.drive.top,
    acc: v.drive.acc,
    grip: v.drive.grip,
    shake: 0,
    banner: "",
    bannerT: 0,
    finished: false,
  };
}

/* ---------------------------- Zeichnen ---------------------------- */

function poly(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  x3: number, y3: number,
  x4: number, y4: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

function drawSprite(
  ctx: CanvasRenderingContext2D,
  type: SpriteType,
  cx: number,
  baseY: number,
  w: number,
  fog: number,
  atmo: Atmo,
) {
  const a = 0.25 + fog * 0.75;
  const dark = rgb(mix(atmo.fog, [12, 11, 10], 0.55), a);
  const lit = rgb(mix(atmo.fog, [200, 190, 172], 0.25), a);
  const orange = rgb(mix(atmo.fog, atmo.rumble, 0.8), a);
  const h = w;
  ctx.save();
  if (type === "lampe") {
    const ph = h * 4.2;
    ctx.fillStyle = dark;
    ctx.fillRect(cx - w * 0.05, baseY - ph, w * 0.1, ph);
    ctx.fillRect(cx - w * 0.05, baseY - ph, w * 1.05, w * 0.09);
    const g = ctx.createRadialGradient(cx + w, baseY - ph, 0, cx + w, baseY - ph, w * 3.2);
    g.addColorStop(0, rgb(mix(atmo.fog, [255, 170, 90], 0.9), 0.5 * a));
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx + w, baseY - ph, w * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = orange;
    ctx.fillRect(cx + w * 0.72, baseY - ph - w * 0.06, w * 0.56, w * 0.12);
  } else if (type === "mast") {
    ctx.fillStyle = dark;
    ctx.fillRect(cx - w * 0.07, baseY - h * 3.6, w * 0.14, h * 3.6);
    ctx.fillRect(cx - w * 0.8, baseY - h * 3.3, w * 1.6, w * 0.1);
  } else if (type === "wand") {
    ctx.fillStyle = dark;
    ctx.fillRect(cx - w / 2, baseY - h * 0.95, w, h * 0.95);
    ctx.fillStyle = lit;
    ctx.fillRect(cx - w / 2, baseY - h * 0.95, w, h * 0.1);
    ctx.fillStyle = orange;
    for (let i = 0; i < 4; i++) ctx.fillRect(cx - w / 2 + (i * w) / 4 + w * 0.03, baseY - h * 0.62, w * 0.16, h * 0.16);
  } else if (type === "haus") {
    const bh = h * 2.6;
    ctx.fillStyle = dark;
    ctx.fillRect(cx - w / 2, baseY - bh, w, bh);
    ctx.fillStyle = rgb(mix(atmo.fog, [255, 196, 128], 0.5), a);
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 5; c++) {
        if ((r * 5 + c * 3) % 4 === 0) continue;
        ctx.fillRect(cx - w / 2 + w * 0.12 + c * w * 0.17, baseY - bh + bh * 0.1 + r * bh * 0.12, w * 0.08, bh * 0.055);
      }
  } else if (type === "schild") {
    const ph = h * 2.1;
    ctx.fillStyle = dark;
    ctx.fillRect(cx - w * 0.42, baseY - ph, w * 0.08, ph);
    ctx.fillRect(cx + w * 0.34, baseY - ph, w * 0.08, ph);
    ctx.fillStyle = rgb(mix(atmo.fog, [26, 42, 34], 0.7), a);
    ctx.fillRect(cx - w * 0.5, baseY - ph, w, h * 0.62);
    ctx.fillStyle = rgb(mix(atmo.fog, [222, 216, 199], 0.6), a);
    for (let i = 0; i < 3; i++)
      ctx.fillRect(cx - w * 0.38, baseY - ph + h * 0.11 + i * h * 0.16, w * (0.5 - i * 0.12), h * 0.07);
  } else if (type === "schranke") {
    ctx.fillStyle = dark;
    ctx.fillRect(cx - w * 0.46, baseY - h * 1.1, w * 0.12, h * 1.1);
    ctx.fillStyle = orange;
    ctx.fillRect(cx - w * 0.46, baseY - h * 1.05, w * 0.92, h * 0.16);
    ctx.fillStyle = lit;
    for (let i = 0; i < 6; i++)
      ctx.fillRect(cx - w * 0.4 + i * w * 0.16, baseY - h * 1.05, w * 0.08, h * 0.16);
  } else {
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - w * 0.45, w * 0.5, w * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = orange;
    ctx.fillRect(cx - w * 0.5, baseY - w * 0.62, w, w * 0.12);
  }
  ctx.restore();
}

function drawTrafficCar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  kind: number,
  fog: number,
  atmo: Atmo,
) {
  const a = 0.3 + fog * 0.7;
  const body = rgb(mix(atmo.fog, [18, 17, 16], 0.6), a);
  const body2 = rgb(mix(atmo.fog, kind === 1 ? [122, 116, 102] : [58, 54, 50], 0.45), a);
  const h = w * 0.72;
  ctx.fillStyle = body2;
  ctx.fillRect(cx - w / 2, baseY - h, w, h * 0.62);
  ctx.fillStyle = body;
  ctx.fillRect(cx - w * 0.36, baseY - h * 1.42, w * 0.72, h * 0.5);
  ctx.fillStyle = rgb(mix(atmo.fog, [214, 96, 42], 0.85), a);
  ctx.fillRect(cx - w * 0.44, baseY - h * 0.62, w * 0.19, h * 0.22);
  ctx.fillRect(cx + w * 0.25, baseY - h * 0.62, w * 0.19, h * 0.22);
  ctx.fillStyle = rgb(mix(atmo.fog, [222, 216, 199], 0.3), a * 0.6);
  ctx.fillRect(cx - w * 0.32, baseY - h * 1.32, w * 0.64, h * 0.3);
}

function drawPlayer(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, lean: number) {
  const h = w * 0.56;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean * 0.05);
  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.62, h * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -h * 1.5, 0, 0);
  g.addColorStop(0, "#2b2723");
  g.addColorStop(1, "#100e0c");
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -h * 1.18, w, h * 1.1);
  // cabin
  ctx.fillStyle = "#171512";
  ctx.fillRect(-w * 0.36, -h * 1.62, w * 0.72, h * 0.56);
  ctx.fillStyle = "rgba(226,150,90,0.18)";
  ctx.fillRect(-w * 0.32, -h * 1.56, w * 0.64, h * 0.42);
  // tail lights
  ctx.fillStyle = "#d2431f";
  ctx.fillRect(-w * 0.46, -h * 0.78, w * 0.2, h * 0.26);
  ctx.fillRect(w * 0.26, -h * 0.78, w * 0.2, h * 0.26);
  ctx.fillStyle = "rgba(232,138,107,0.9)";
  ctx.fillRect(-w * 0.42, -h * 0.72, w * 0.12, h * 0.13);
  ctx.fillRect(w * 0.3, -h * 0.72, w * 0.12, h * 0.13);
  // plate
  ctx.fillStyle = "#ded8c7";
  ctx.fillRect(-w * 0.13, -h * 0.46, w * 0.26, h * 0.17);
  ctx.restore();
}

/* ---------------------------- Komponente ---------------------------- */

type Phase = "idle" | "run" | "over";
type Report = {
  zeit: string;
  distanz: string;
  vmax: number;
  schaden: number;
  waerme: number;
  strafen: number;
  urteil: string;
  grund: string;
};

const abilities = [
  { key: "schranke", label: "Schranke öffnen", sub: "SCHRANKE-03 · WLAN", cd: 13, session: 18 },
  { key: "ampel", label: "Signal auf Rot", sub: "AMPEL-12 · VLAN", cd: 10, session: 12 },
  { key: "kamera", label: "Kamera blind", sub: "KAMERA-07 · LAN", cd: 17, session: 22 },
  { key: "traceroute", label: "Traceroute / Kür", sub: "RELAIS-WERK · EXT", cd: 21, session: 26 },
];

export default function DrivePlate({
  vehicle,
  legIdx,
  setLegIdx,
}: {
  vehicle: Vehicle;
  legIdx: number;
  setLegIdx: (n: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const engRef = useRef<Engine>(null as unknown as Engine);
  if (!engRef.current || !engRef.current.segs) engRef.current = makeEngine(vehicle);
  const inputRef = useRef({ up: false, down: false, left: false, right: false });
  const phaseRef = useRef<Phase>("idle");
  const [phase, setPhase] = useState<Phase>("idle");
  const [radioIdx, setRadioIdx] = useState(1);
  const [hud, setHud] = useState({
    speed: 0,
    time: 82,
    dist: 0,
    heat: 12,
    damage: 0,
    pursuer: 260,
    session: 100,
    cds: [1, 1, 1, 1],
    banner: "",
  });
  const [report, setReport] = useState<Report | null>(null);

  const start = useCallback(() => {
    const fresh = makeEngine(vehicle);
    fresh.banner = "AUSFAHRT 09 — FAHRT BEGINNT";
    fresh.bannerT = 2.4;
    engRef.current = fresh;
    setReport(null);
    phaseRef.current = "run";
    setPhase("run");
  }, [vehicle]);



  // Tastatur
  useEffect(() => {
    const map: Record<string, keyof typeof inputRef.current> = {
      ArrowUp: "up", KeyW: "up",
      ArrowDown: "down", KeyS: "down",
      ArrowLeft: "left", KeyA: "left",
      ArrowRight: "right", KeyD: "right",
    };
    const down = (e: KeyboardEvent) => {
      const k = map[e.code];
      if (!k) return;
      if (phaseRef.current === "run") e.preventDefault();
      inputRef.current[k] = true;
    };
    const up = (e: KeyboardEvent) => {
      const k = map[e.code];
      if (k) inputRef.current[k] = false;
    };
    window.addEventListener("keydown", down, { passive: false });
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // Resize
  useEffect(() => {
    const cvs = canvasRef.current;
    const wrap = wrapRef.current;
    if (!cvs || !wrap) return;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = wrap.clientWidth;
      const h = Math.max(280, Math.round(w * 0.545));
      cvs.style.height = `${h}px`;
      cvs.width = Math.round(w * dpr);
      cvs.height = Math.round(h * dpr);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // Fahrzeugtausch
  useEffect(() => {
    const e = engRef.current;
    e.maxSpeed = vehicle.drive.top;
    e.acc = vehicle.drive.acc;
    e.grip = vehicle.drive.grip;
  }, [vehicle]);

  // Schleife
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let tick = 0;

    const update = (dt: number) => {
      const e = engRef.current;
      const input = inputRef.current;
      if (phaseRef.current !== "run" || e.finished) return;

      e.elapsed += dt;
      e.timeLeft -= dt;
      if (e.timeLeft <= 0) {
        e.timeLeft = 0;
        e.finished = true;
        return;
      }

      const sp = e.speed / e.maxSpeed;
      const power = 62 * e.acc;
      const offroad = Math.abs(e.playerX) > 1.02;
      if (input.up) e.speed += power * dt * (1 - sp * 0.86);
      else e.speed -= (e.speed * 0.16 + 6) * dt;
      if (input.down) e.speed -= 165 * dt;
      if (offroad) {
        e.speed -= (95 + e.speed * 0.42) * dt;
        e.damage += dt * 1.7;
      }
      e.speed = Math.max(0, Math.min(e.speed, e.maxSpeed * 1.04));
      e.topSpeed = Math.max(e.topSpeed, e.speed);

      const steer = (input.left ? -1 : 0) + (input.right ? 1 : 0);
      e.playerX += steer * dt * 2.6 * (0.35 + sp) * (0.55 + e.grip * 0.9);

      const seg = e.segs[Math.floor(e.pos / SEG_LEN) % e.segs.length];
      e.playerX -= seg.curve * sp * dt * 0.62 * (1.35 - e.grip * 0.6);
      if (Math.abs(e.playerX) > 2.35) {
        e.playerX = Math.sign(e.playerX) * 2.35;
        e.speed *= 0.32;
        e.damage += 13;
        e.heat += 3;
        e.shake = 1;
        e.banner = "BERÜHRUNG — SCHADEN";
        e.bannerT = 1.4;
      }

      const step = e.speed * 40 * dt;
      e.pos = (e.pos + step) % e.trackLen;
      e.distance += e.speed * dt / 3600;

      // Verkehr
      for (const c of e.traffic) {
        c.z = (c.z + c.speed * 40 * dt) % e.trackLen;
        let rel = c.z - e.pos;
        if (rel < -e.trackLen / 2) rel += e.trackLen;
        if (rel > e.trackLen / 2) rel -= e.trackLen;
        if (rel > -220 && rel < 620 && Math.abs(c.offset - e.playerX) < 0.4) {
          e.speed *= 0.36;
          e.damage += 9;
          e.heat += 5;
          e.shake = 1;
          c.z = (c.z + 26000) % e.trackLen;
          e.banner = "KONTAKT MIT VERKEHR";
          e.bannerT = 1.4;
        }
      }

      // Sperren
      for (const b of e.barriers) {
        if (e.hit.has(b)) continue;
        let rel = b - e.pos;
        if (rel < -e.trackLen / 2) rel += e.trackLen;
        if (rel > e.trackLen / 2) rel -= e.trackLen;
        if (rel < 200 && rel > -140) {
          e.hit.add(b);
          e.speed *= 0.14;
          e.damage += 17;
          e.heat += 7;
          e.shake = 1;
          e.banner = "SPERRE — AUFPRALL";
          e.bannerT = 2;
        }
      }

      // Wärme, Verfolger
      e.heat = Math.max(0, e.heat + dt * (sp > 0.72 ? 1.5 : -1.15));
      if (e.heat > 52) e.pursuer = Math.max(0, e.pursuer - dt * (22 + e.heat * 0.32));
      else e.pursuer = Math.min(320, e.pursuer + dt * 12);
      if (e.pursuer <= 0) {
        e.pursuer = 210;
        e.fines += 1;
        e.timeLeft = Math.max(0, e.timeLeft - 6);
        e.heat = Math.min(100, e.heat + 12);
        e.banner = "STRAFZETTEL — 6 SEK.";
        e.bannerT = 2;
      }
      if (e.heat >= 100) {
        e.finished = true;
        return;
      }

      // Kontrollpunkte
      if (e.distance >= e.nextCheckpoint) {
        e.nextCheckpoint += 0.75;
        e.timeLeft += 11;
        e.banner = "KONTROLLPUNKT — +11 SEK.";
        e.bannerT = 2;
      }
      if (e.distance >= 4.2) {
        e.finished = true;
        return;
      }

      // Abklingzeiten
      for (let i = 0; i < e.cds.length; i++) e.cds[i] = Math.max(0, e.cds[i] - dt);
      e.session = Math.min(100, e.session + dt * 7.5);
      e.shake = Math.max(0, e.shake - dt * 2.2);
      if (e.bannerT > 0) e.bannerT -= dt;
    };

    const render = () => {
      const cvs = canvasRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext("2d");
      if (!ctx) return;
      const W = cvs.width;
      const H = cvs.height;
      const e = engRef.current;
      const atmo = atmoTable[legIdx % atmoTable.length];

      const shakeX = (Math.random() - 0.5) * e.shake * 14;
      const shakeY = (Math.random() - 0.5) * e.shake * 10;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Himmel
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.72);
      sky.addColorStop(0, atmo.sky[0]);
      sky.addColorStop(1, atmo.sky[1]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H * 0.72);
      // Horizontglut
      const glow = ctx.createLinearGradient(0, H * 0.28, 0, H * 0.62);
      glow.addColorStop(0, "rgba(0,0,0,0)");
      glow.addColorStop(1, rgb(mix([0, 0, 0], [210, 67, 31], 0.55), 0.5));
      ctx.fillStyle = glow;
      ctx.fillRect(0, H * 0.28, W, H * 0.34);
      // Silhouette
      const skyShift = (e.pos * 0.0016 + e.playerX * 26) % 420;
      ctx.fillStyle = "rgba(6,6,6,0.72)";
      for (let i = -1; i < 12; i++) {
        const bx = i * 190 - skyShift;
        const bh = H * (0.07 + ((i * 37) % 5) * 0.028);
        ctx.fillRect(bx, H * 0.585 - bh, 160, bh + 6);
        if (i % 3 === 0) ctx.fillRect(bx + 62, H * 0.585 - bh - H * 0.11, 12, H * 0.11);
      }
      ctx.fillStyle = rgb(mix(atmo.fog, [10, 9, 8], 0.4), 0.92);
      ctx.fillRect(0, H * 0.585, W, H * 0.42);

      const baseIndex = Math.floor(e.pos / SEG_LEN) % e.segs.length;
      const basePercent = (e.pos % SEG_LEN) / SEG_LEN;
      const playerSegIndex = Math.floor((e.pos + CAM_HEIGHT * CAM_DEPTH) / SEG_LEN) % e.segs.length;
      const playerSeg = e.segs[playerSegIndex];
      const pp = ((e.pos + CAM_HEIGHT * CAM_DEPTH) % SEG_LEN) / SEG_LEN;
      const playerY =
        playerSeg.p1.world.y + (playerSeg.p2.world.y - playerSeg.p1.world.y) * pp;

      let maxy = H;
      let x = 0;
      let dx = -(e.segs[baseIndex].curve * basePercent);

      const project = (p: Pt, camX: number, camY: number, camZ: number) => {
        p.cam.x = p.world.x - camX;
        p.cam.y = p.world.y - camY;
        p.cam.z = p.world.z - camZ;
        p.scr.scale = CAM_DEPTH / Math.max(0.0001, p.cam.z);
        p.scr.x = Math.round(W / 2 + (p.scr.scale * p.cam.x * W) / 2);
        p.scr.y = Math.round(H / 2 - (p.scr.scale * p.cam.y * H) / 2);
        p.scr.w = Math.round((p.scr.scale * ROAD_WIDTH * W) / 2);
      };

      for (let n = 0; n < DRAW_DIST; n++) {
        const idx = (baseIndex + n) % e.segs.length;
        const s = e.segs[idx];
        s.looped = s.index < baseIndex;
        s.fog = expFog(n / DRAW_DIST, FOG_DENSITY);
        s.clip = maxy;
        const camZ = e.pos - (s.looped ? e.trackLen : 0);
        project(s.p1, e.playerX * ROAD_WIDTH - x, playerY + CAM_HEIGHT, camZ);
        project(s.p2, e.playerX * ROAD_WIDTH - x - dx, playerY + CAM_HEIGHT, camZ);
        x += dx;
        dx += s.curve;

        if (s.p1.cam.z <= CAM_DEPTH || s.p2.scr.y >= s.p1.scr.y || s.p2.scr.y >= maxy) continue;

        const fogC = atmo.fog;
        const roadC = mix(atmo.road, fogC, 1 - s.fog);
        const roadAlt = mix(atmo.roadAlt, fogC, 1 - s.fog);
        const verge = mix(atmo.verge, fogC, 1 - s.fog);
        const rumb = mix(s.light ? atmo.rumble : [222, 216, 199], fogC, 1 - s.fog);

        ctx.fillStyle = rgb(verge);
        ctx.fillRect(0, s.p2.scr.y, W, s.p1.scr.y - s.p2.scr.y);

        const x1 = s.p1.scr.x, y1 = s.p1.scr.y, w1 = s.p1.scr.w;
        const x2 = s.p2.scr.x, y2 = s.p2.scr.y, w2 = s.p2.scr.w;
        poly(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, rgb(s.light ? roadC : roadAlt));
        const r1 = w1 / 6, r2 = w2 / 6;
        poly(ctx, x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, rgb(rumb));
        poly(ctx, x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, rgb(rumb));
        if (s.light) {
          const l1 = w1 / 42, l2 = w2 / 42;
          for (let lane = 1; lane < 3; lane++) {
            const lx1 = x1 - w1 + (w1 * 2 * lane) / 3;
            const lx2 = x2 - w2 + (w2 * 2 * lane) / 3;
            poly(ctx, lx1 - l1, y1, lx1 + l1, y1, lx2 + l2, y2, lx2 - l2, y2, rgb(mix([222, 216, 199], fogC, 1 - s.fog), 0.8));
          }
        }
        maxy = s.p2.scr.y;
      }

      // Sprites rückwärts
      for (let n = DRAW_DIST - 1; n > 0; n--) {
        const idx = (baseIndex + n) % e.segs.length;
        const s = e.segs[idx];
        if (!s.sprites.length || s.p1.scr.scale <= 0) continue;
        for (const sp of s.sprites) {
          const worldW =
            sp.type === "haus" ? 1500 :
            sp.type === "wand" ? 620 :
            sp.type === "schild" ? 900 :
            sp.type === "schranke" ? 1250 :
            sp.type === "mast" ? 130 :
            sp.type === "lampe" ? 120 : 190;
          const wpx = (worldW / ROAD_WIDTH) * s.p1.scr.w;
          if (wpx < 1.2) continue;
          const cx = s.p1.scr.x + sp.offset * s.p1.scr.w * 0.92;
          if (cx < -wpx * 4 || cx > W + wpx * 4) continue;
          drawSprite(ctx, sp.type, cx, s.p1.scr.y, wpx, s.fog, atmo);
        }
      }

      // Verkehr
      for (const c of e.traffic) {
        const rel = ((c.z - e.pos) % e.trackLen + e.trackLen) % e.trackLen;
        if (rel > DRAW_DIST * SEG_LEN * 0.82) continue;
        const idx = Math.floor(c.z / SEG_LEN) % e.segs.length;
        const s = e.segs[idx];
        if (s.p1.scr.scale <= 0) continue;
        const wpx = (1750 / ROAD_WIDTH) * s.p1.scr.w;
        if (wpx < 1.4) continue;
        drawTrafficCar(ctx, s.p1.scr.x + c.offset * s.p1.scr.w * 0.9, s.p1.scr.y, wpx, c.kind, s.fog, atmo);
      }

      // Verfolgerlicht
      if (e.pursuer < 190 && phaseRef.current === "run") {
        const g = ctx.createRadialGradient(W / 2, H * 0.96, 0, W / 2, H * 0.96, W * 0.5);
        g.addColorStop(0, `rgba(210,67,31,${0.42 * (1 - e.pursuer / 190)})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, H * 0.5, W, H * 0.5);
      }

      drawPlayer(ctx, W / 2 + shakeX, H * 0.94 + shakeY, W * 0.132, (inputRef.current.left ? -1 : 0) + (inputRef.current.right ? 1 : 0) + e.shake * 0.8);

      // Nassschein
      ctx.fillStyle = "rgba(222,216,199,0.045)";
      for (let i = 0; i < 14; i++) {
        const y = (H * 0.62 + ((i * 97 + (e.pos * 0.4)) % (H * 0.38)));
        ctx.fillRect(0, y, W, 1.5);
      }
      // Vignette
      const v = ctx.createRadialGradient(W / 2, H * 0.52, H * 0.2, W / 2, H * 0.52, H * 0.95);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(0,0,0,0.72)");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);
    };

    const frame = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      acc += dt;
      let guard = 0;
      while (acc >= STEP && guard < 6) {
        update(STEP);
        acc -= STEP;
        guard++;
      }
      render();

      tick++;
      if (tick % 5 === 0) {
        const e = engRef.current;
        setHud({
          speed: e.speed,
          time: e.timeLeft,
          dist: e.distance,
          heat: e.heat,
          damage: e.damage,
          pursuer: e.pursuer,
          session: e.session,
          cds: e.cds.map((c) => 1 - c / 1),
          banner: e.bannerT > 0 ? e.banner : "",
        });
      }
      if (engRef.current.finished && phaseRef.current === "run") {
        const e = engRef.current;
        phaseRef.current = "over";
        setPhase("over");
        setReport({
          zeit: `${Math.floor(e.elapsed / 60)}:${String(Math.floor(e.elapsed % 60)).padStart(2, "0")},${String(Math.floor((e.elapsed % 1) * 100)).padStart(2, "0")}`,
          distanz: `${e.distance.toFixed(2).replace(".", ",")} km`,
          vmax: Math.round(e.topSpeed),
          schaden: Math.round(e.damage),
          waerme: Math.round(e.heat),
          strafen: e.fines,
          urteil: e.distance >= 4.2 ? "BESTANDEN" : e.heat >= 100 ? "KOMPROMITTIERT" : "ZEIT ABGELAUFEN",
          grund:
            e.distance >= 4.2
              ? "Ausfahrt 09 passiert. Der Lauf ist in der Ereignisquelle vollständig."
              : e.heat >= 100
                ? "Die Leitstelle hat alle Schleifen geschlossen. Q war 20 Sekunden blind."
                : "Der Schichtwechsel war schneller. Kontrollpunkt nicht gehalten.",
        });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [legIdx]);

  const fire = (i: number) => {
    const e = engRef.current;
    const a = abilities[i];
    if (phaseRef.current !== "run" || e.cds[i] > 0 || e.session < a.session) return;
    e.cds[i] = a.cd;
    e.session -= a.session;
    if (a.key === "schranke") {
      let best = -1;
      let bestRel = Infinity;
      for (const b of e.barriers) {
        if (e.hit.has(b)) continue;
        let rel = b - e.pos;
        if (rel < -e.trackLen / 2) rel += e.trackLen;
        if (rel > e.trackLen / 2) rel -= e.trackLen;
        if (rel > 0 && rel < bestRel) {
          bestRel = rel;
          best = b;
        }
      }
      if (best >= 0) {
        e.hit.add(best);
        const seg = e.segs[Math.floor(best / SEG_LEN) % e.segs.length];
        const k = seg.sprites.findIndex((sp) => sp.type === "schranke");
        if (k >= 0) seg.sprites.splice(k, 1);
      }
      e.banner = best >= 0 ? "Q: SCHRANKE-03 OFFEN" : "Q: KEINE SPERRE VOR ORT";
    } else if (a.key === "ampel") {
      e.pursuer = Math.min(320, e.pursuer + 190);
      e.heat = Math.max(0, e.heat - 6);
      e.banner = "Q: SIGNAL 12 AUF DAUERROT";
    } else if (a.key === "kamera") {
      e.heat = Math.max(0, e.heat - 19);
      e.banner = "Q: KAMERA-07 BLIND";
    } else {
      e.timeLeft += 9;
      e.heat = Math.min(100, e.heat + 8);
      e.banner = "Q: KÜR VERMERKT — +9 SEK.";
    }
    e.bannerT = 2.1;
  };

  const needle = -212 + (Math.min(1, hud.speed / 320) * 262);
  const leg = legs[legIdx % legs.length];

  return (
    <div className="bg-ink text-paper">
      {/* Plattenkopf */}
      <div className="mx-auto max-w-[1500px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-signal/50 py-4">
          <div>
            <div className="lbl text-signal">§ 03 — Der Lauf · spielbare Platte</div>
            <h2 className="font-display text-[clamp(28px,6vw,58px)] leading-[0.88] tracking-[-0.03em]">
              AUSFAHRT 09
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="lbl text-paper/45">Etappe</span>
            {legs.map((l, i) => (
              <button
                key={l.nr}
                onClick={() => setLegIdx(i)}
                className={`num border px-2.5 py-1.5 text-[11px] transition-colors ${
                  i === legIdx
                    ? "border-signal bg-signal text-ink"
                    : "border-paper/25 text-paper/60 hover:border-signal hover:text-signal"
                }`}
              >
                {l.nr}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-0 px-5 pb-10 sm:px-8 lg:grid-cols-[1fr_320px]">
        {/* Straße */}
        <div className="relative">
          <div ref={wrapRef} className="relative overflow-hidden bg-black">
            <canvas ref={canvasRef} className="block w-full" />
            <div className="scan-lines pointer-events-none absolute inset-0 opacity-50" />

            {phase !== "run" && (
              <div className="absolute inset-0 flex flex-col items-start justify-end bg-gradient-to-t from-black via-black/70 to-black/25 p-6 sm:p-9">
                <div className="lbl text-signal">
                  {phase === "idle" ? "Bereit · Ereignisquelle leer" : "Lauf beendet"}
                </div>
                {phase === "idle" ? (
                  <>
                    <p className="mt-3 max-w-[46ch] font-display text-[clamp(20px,3.4vw,34px)] leading-[1.02] tracking-[-0.02em]">
                      Zwei sehen nie dasselbe. Du fährst — Q liest das Netz.
                    </p>
                    <p className="gloss mt-3 max-w-[52ch] text-paper/70">
                      Pfeiltasten oder W A S D. Gas, Bremse, Linie halten. Die Schranke öffnet
                      sich nicht von selbst.
                    </p>
                    <button
                      onClick={start}
                      className="lbl mt-6 border border-signal bg-signal px-7 py-4 text-ink transition-colors hover:bg-[#e88a6b]"
                    >
                      {phase === "idle" ? "Fahrt beginnen" : "Neuer Lauf"}
                    </button>
                  </>
                ) : (
                  <>
                    <p className="mt-3 font-display text-[clamp(22px,4vw,40px)] leading-[1] tracking-[-0.02em]">
                      {report?.urteil}
                    </p>
                    <p className="gloss mt-2 max-w-[52ch] text-paper/70">{report?.grund}</p>
                    <button
                      onClick={start}
                      className="lbl mt-6 border border-signal bg-signal px-7 py-4 text-ink transition-colors hover:bg-[#e88a6b]"
                    >
                      Noch ein Lauf
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Banner */}
            {phase === "run" && hud.banner && (
              <div className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 border border-signal/70 bg-black/70 px-4 py-2">
                <span className="lbl text-signal">{hud.banner}</span>
              </div>
            )}

          </div>

          {/* Instrumentenleiste */}
          <div className="border-t border-signal/30 bg-ink px-4 py-4">
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                {/* Tacho */}
                <div className="flex items-end gap-3">
                  <svg width="112" height="72" viewBox="0 0 112 72" aria-hidden="true">
                    <path d="M8 66 A48 48 0 0 1 104 66" fill="none" stroke="#8c8677" strokeWidth="1" opacity="0.5" />
                    {Array.from({ length: 9 }).map((_, i) => {
                      const ang = (-212 + (i / 8) * 262) * (Math.PI / 180);
                      const x1 = 56 + Math.cos(ang) * 46, y1 = 66 + Math.sin(ang) * 46;
                      const x2 = 56 + Math.cos(ang) * 38, y2 = 66 + Math.sin(ang) * 38;
                      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ded8c7" strokeWidth="1.4" opacity="0.65" />;
                    })}
                    <line
                      x1="56" y1="66"
                      x2={56 + Math.cos(needle * (Math.PI / 180)) * 40}
                      y2={66 + Math.sin(needle * (Math.PI / 180)) * 40}
                      stroke="#d2431f" strokeWidth="2.4" strokeLinecap="round"
                    />
                    <circle cx="56" cy="66" r="4" fill="#d2431f" />
                  </svg>
                  <div>
                    <div className="num text-[clamp(28px,5vw,44px)] leading-none text-signal">
                      {String(Math.round(hud.speed)).padStart(3, "0")}
                    </div>
                    <div className="lbl mt-1 text-paper/50">km/h</div>
                  </div>
                </div>

                {/* Zeit / Distanz */}
                <div className="flex gap-6">
                  <div>
                    <div className="lbl border-t border-paper/30 pt-1 text-paper/50">Restzeit</div>
                    <div className="num mt-1 text-[22px] leading-none">
                      {Math.floor(hud.time / 60)}:{String(Math.floor(hud.time % 60)).padStart(2, "0")}
                    </div>
                  </div>
                  <div>
                    <div className="lbl border-t border-paper/30 pt-1 text-paper/50">Distanz</div>
                    <div className="num mt-1 text-[22px] leading-none">
                      {hud.dist.toFixed(2).replace(".", ",")}
                      <span className="text-[12px] text-paper/50"> km</span>
                    </div>
                  </div>
                  <div>
                    <div className="lbl border-t border-paper/30 pt-1 text-paper/50">Verfolger</div>
                    <div className={`num mt-1 text-[22px] leading-none ${hud.pursuer < 190 ? "text-signal blink" : ""}`}>
                      {String(Math.round(hud.pursuer)).padStart(3, "0")}
                      <span className="text-[12px] text-paper/50"> m</span>
                    </div>
                  </div>
                </div>

                {/* Balken */}
                <div className="min-w-[190px] flex-1 space-y-2">
                  {[
                    { l: "Wärme", v: hud.heat, c: "#d2431f" },
                    { l: "Schaden", v: hud.damage, c: "#e88a6b" },
                    { l: "Sitzung", v: hud.session, c: "#1b6b4b" },
                  ].map((b) => (
                    <div key={b.l}>
                      <div className="flex items-center justify-between">
                        <span className="lbl text-paper/50">{b.l}</span>
                        <span className="num text-[11px] text-paper/70">{Math.round(b.v)}%</span>
                      </div>
                      <div className="mt-1 h-[3px] w-full bg-paper/15">
                        <div
                          className="h-full transition-[width] duration-200"
                          style={{ width: `${Math.max(0, Math.min(100, b.v))}%`, background: b.c }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Radio */}
                <div className="hidden w-[196px] border-l border-paper/20 pl-4 xl:block">
                  <div className="lbl text-paper/50">Radio · {radio[radioIdx].sender}</div>
                  <div className="mt-1 flex items-center gap-2">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="w-[6px] bg-signal/80"
                        style={{ height: `${6 + ((i * 7 + Math.round(hud.speed)) % 22)}px` }}
                      />
                    ))}
                  </div>
                  <div className="num mt-1 text-[11px] text-paper/75">{radio[radioIdx].text}</div>
                  <div className="mt-2 flex gap-1">
                    {radio.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setRadioIdx(i)}
                        className={`pointer-events-auto num border px-1.5 py-0.5 text-[10px] ${
                          i === radioIdx ? "border-signal text-signal" : "border-paper/20 text-paper/45 hover:text-paper"
                        }`}
                      >
                        S{i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          {/* Fahrzeugleiste */}
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-paper/15 px-1 py-4">
            <div>
              <div className="lbl text-paper/45">Fahrzeug</div>
              <div className="font-display text-[17px] leading-tight">{vehicle.name}</div>
            </div>
            <div>
              <div className="lbl text-paper/45">Legende</div>
              <div className="num text-[12px] text-paper/80">↑ Gas · ↓ Bremse · ← → Lenkung</div>
            </div>
            <div>
              <div className="lbl text-paper/45">Etappenziel</div>
              <div className="num text-[12px] text-paper/80">
                {leg.von} → {leg.nach} · 4,2 km Ausschnitt
              </div>
            </div>
            <div className="flex gap-2 lg:hidden">
              {(["left", "right"] as const).map((d) => (
                <button
                  key={d}
                  onPointerDown={() => (inputRef.current[d] = true)}
                  onPointerUp={() => (inputRef.current[d] = false)}
                  onPointerLeave={() => (inputRef.current[d] = false)}
                  className="num border border-paper/25 px-5 py-3 text-paper/80"
                >
                  {d === "left" ? "◀" : "▶"}
                </button>
              ))}
              <button
                onPointerDown={() => (inputRef.current.up = true)}
                onPointerUp={() => (inputRef.current.up = false)}
                onPointerLeave={() => (inputRef.current.up = false)}
                className="lbl border border-signal bg-signal px-6 py-3 text-ink"
              >
                Gas
              </button>
              <button
                onPointerDown={() => (inputRef.current.down = true)}
                onPointerUp={() => (inputRef.current.down = false)}
                onPointerLeave={() => (inputRef.current.down = false)}
                className="lbl border border-paper/25 px-5 py-3 text-paper/80"
              >
                Bremse
              </button>
            </div>
          </div>
        </div>

        {/* Q — Netzansicht */}
        <aside className="border-t border-paper/15 lg:border-l lg:border-t-0 lg:pl-6">
          <div className="flex items-center justify-between pt-5">
            <div className="lbl text-signal">Q · Netzansicht</div>
            <div className="lbl text-paper/40">Zone EXTERNAL</div>
          </div>
          <p className="gloss mt-3 text-paper/60">
            Was hier steht, sieht Jessica nicht. Jede Entscheidung kommt bei ihr als Verhalten
            der Welt an: eine Schranke, die aufgeht. Ein Licht, das ausgeht.
          </p>

          <svg viewBox="0 0 300 132" className="mt-4 w-full" role="img" aria-label="Netztopologie">
            <g stroke="#d2431f" strokeWidth="1" opacity="0.55">
              <line x1="30" y1="100" x2="110" y2="52" />
              <line x1="110" y1="52" x2="196" y2="34" />
              <line x1="110" y1="52" x2="188" y2="96" />
              <line x1="196" y1="34" x2="272" y2="72" />
              <line x1="188" y1="96" x2="272" y2="72" />
            </g>
            {[
              { x: 30, y: 100, l: "MODEM" },
              { x: 110, y: 52, l: "LAN" },
              { x: 196, y: 34, l: "VLAN-12" },
              { x: 188, y: 96, l: "KAMERA" },
              { x: 272, y: 72, l: "EXT" },
            ].map((n) => (
              <g key={n.l}>
                <circle cx={n.x} cy={n.y} r="7" fill="#16130f" stroke="#d2431f" strokeWidth="1.5" />
                <circle cx={n.x} cy={n.y} r="2.6" fill="#d2431f" />
                <text x={n.x} y={n.y + 21} textAnchor="middle" fill="#ded8c7" opacity="0.62" fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.2">
                  {n.l}
                </text>
              </g>
            ))}
          </svg>

          <div className="mt-5 space-y-2">
            {abilities.map((a, i) => {
              const ready = hud.cds[i] >= 0.999 && hud.session >= a.session;
              return (
                <button
                  key={a.key}
                  onClick={() => fire(i)}
                  disabled={!ready}
                  className={`group block w-full border px-3 py-2.5 text-left transition-colors ${
                    ready
                      ? "border-signal/70 bg-signal/10 hover:bg-signal hover:text-ink"
                      : "border-paper/15 text-paper/35"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[13px] tracking-[-0.01em]">{a.label}</span>
                    <span className="num text-[10px] opacity-70">{a.session} SE</span>
                  </div>
                  <div className="lbl mt-1 opacity-60">{a.sub}</div>
                  <div className="mt-2 h-[2px] w-full bg-paper/15">
                    <div
                      className="h-full bg-signal transition-[width] duration-200"
                      style={{ width: `${Math.round(Math.max(0, Math.min(1, hud.cds[i])) * 100)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 border-t border-paper/15 pt-4">
            <div className="lbl text-paper/45">Wetter · {leg.wetter}</div>
            <div className="num mt-1 text-[12px] text-paper/75">{leg.tageszeit}</div>
            <div className="lbl mt-4 text-paper/45">Gefahr</div>
            <div className="num mt-1 text-[12px] text-paper/75">{leg.gefahr}</div>
            <div className="lbl mt-4 text-paper/45">Kür</div>
            <div className="num mt-1 text-[12px] text-signal">{leg.kuerzel}</div>
          </div>

          {report && (
            <div className="mt-6 border border-signal/50 p-4">
              <div className="lbl text-signal">Laufbericht</div>
              <dl className="mt-3 space-y-1.5">
                {[
                  ["Zeit", report.zeit],
                  ["Distanz", report.distanz],
                  ["Höchstgeschw.", `${report.vmax} km/h`],
                  ["Schaden", `${report.schaden} %`],
                  ["Wärme", `${report.waerme} %`],
                  ["Strafzettel", String(report.strafen)],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between border-b border-paper/10 pb-1">
                    <dt className="lbl text-paper/50">{k}</dt>
                    <dd className="num text-[13px]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

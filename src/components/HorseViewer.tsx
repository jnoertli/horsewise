'use client';
// Realistischeres 3D-Pferd, vollständig selbst aus Kurven-Körpern (Lofts) gebaut. Kein fremdes Modell, keine Lizenzfrage.
// Körper, Hals/Kopf und Beine sind weiche Formen mit Gelenken. Schritt-Zyklus (Viertakt), Atmen, Blinzeln, Ohren, Mähne und Schweif aus Strähnen.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type Gait = 'stehen' | 'schritt';
import { PRESETS, hasFace, type CoatSpec } from '@/lib/coat';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export type Coat = CoatSpec;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

type P = [number, number, number, number]; // x, y, Halbbreite (seitlich), Halbhöhe
// Weicher Körper entlang einer Kurve mit elliptischem Querschnitt. Bauch heller/Rücken dunkler wird als Schattierung eingebrannt.
function loft(pts: P[], around = 28, along = 70): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), false, 'catmullrom', 0.5);
  const r = new THREE.CatmullRomCurve3(pts.map(p => V(p[2], p[3], 0)), false, 'catmullrom', 0.5);
  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
  for (let i = 0; i <= along; i++) {
    const t = i / along, cp = c.getPoint(t), T = c.getTangent(t), rr = r.getPoint(t); const rx = Math.max(rr.x, 0.004), ry = Math.max(rr.y, 0.004);
    let ux = -T.y, uy = T.x; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    for (let j = 0; j <= around; j++) {
      const a = (j / around) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      pos.push(cp.x + ux * ry * sa, cp.y + uy * ry * sa, rx * ca);
      let nx = (ux * sa) / ry, ny = (uy * sa) / ry, nz = ca / rx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl; nor.push(nx, ny, nz);
      const s = 0.68 + 0.32 * sstep(-0.9, 0.7, ny); col.push(s, s, s);
    }
  }
  for (let i = 0; i < along; i++) for (let j = 0; j < around; j++) { const a = i * (around + 1) + j, b = a + around + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}

type Leg = { off: number; front: boolean; hip: THREE.Group; knee: THREE.Group; fet: THREE.Group; rest: [number, number, number] };

function buildHorse(coat: THREE.MeshStandardMaterial, coatPlain: THREE.MeshStandardMaterial, points: THREE.MeshStandardMaterial, hoofMat: THREE.MeshStandardMaterial, white: THREE.MeshStandardMaterial) {
  const cast = <T extends THREE.Object3D>(o: T) => { o.traverse(m => { if ((m as THREE.Mesh).isMesh) (m as THREE.Mesh).castShadow = true; }); return o; };
  const body = (g: THREE.BufferGeometry, mat = coat) => { const m = new THREE.Mesh(g, mat); return m; };
  const sph = (r: number, mat = coatPlain) => new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat);
  const horse = new THREE.Group(); const spots: Record<string, THREE.Object3D> = {};

  // --- Rumpf (Kruppe bis Brust), Pivot in der Körpermitte für das Atmen
  const torsoPivot = new THREE.Group(); torsoPivot.position.set(0, 1.2, 0); horse.add(torsoPivot);
  const torso = body(loft([[-1.12, 1.42, 0.02, 0.02], [-1.0, 1.4, 0.17, 0.2], [-0.78, 1.25, 0.3, 0.35], [-0.32, 1.2, 0.27, 0.36], [0.15, 1.2, 0.29, 0.4], [0.55, 1.22, 0.27, 0.4], [0.78, 1.26, 0.18, 0.3]])); torso.position.set(0, -1.2, 0); torsoPivot.add(torso);
  const haunch = sph(0.22); haunch.scale.set(0.9, 1.0, 0.85); const hL = haunch.clone(); haunch.position.set(-0.7, -0.05, 0.2); hL.position.set(-0.7, -0.05, -0.2); torsoPivot.add(haunch, hL);
  const shoulder = sph(0.2); shoulder.scale.set(1.1, 1.2, 0.8); const sL = shoulder.clone(); shoulder.position.set(0.5, -0.02, 0.17); sL.position.set(0.5, -0.02, -0.17); torsoPivot.add(shoulder, sL);

  // --- Hals und Kopf (Pivot im Brustansatz)
  const N = V(0.45, 1.3, 0); const neck = new THREE.Group(); neck.position.copy(N); horse.add(neck);
  const nh: P[] = [[0.45, 1.3, 0.24, 0.34], [0.72, 1.5, 0.2, 0.3], [0.92, 1.85, 0.135, 0.2], [1.12, 2.15, 0.115, 0.155], [1.3, 2.25, 0.13, 0.16], [1.46, 2.1, 0.125, 0.18], [1.62, 1.9, 0.075, 0.115], [1.71, 1.8, 0.055, 0.068], [1.745, 1.77, 0.02, 0.02]];
  const neckMesh = body(loft(nh.map(p => [p[0] - N.x, p[1] - N.y, p[2], p[3]] as P), 28, 90)); neck.add(neckMesh);
  const muzzle = sph(0.062, points); muzzle.scale.set(1.15, 0.95, 0.95); muzzle.position.set(1.7 - N.x, 1.8 - N.y, 0); neck.add(muzzle);
  for (const s of [1, -1]) { const nos = sph(0.016, hoofMat); nos.scale.set(1, 1.5, 0.7); nos.position.set(1.745 - N.x, 1.82 - N.y, s * 0.04); neck.add(nos); }
  // Blesse: schmaler weisser Streifen auf dem Nasenrücken, aus flachen Scheiben entlang der Gesichtslinie
  const blaze = new THREE.Group(); blaze.visible = false; neck.add(blaze);
  { const st: [number, number, number][] = [[1.34, 2.2, 0.17], [1.46, 2.1, 0.18], [1.62, 1.9, 0.115], [1.71, 1.8, 0.068]]; const nrm = new THREE.Vector2(0.68, 0.73).normalize();
    for (let i = 0; i < 14; i++) { const u = i / 13 * 2.999, k = Math.min(2, Math.floor(u)), f = u - k; const a0 = st[k], a1 = st[k + 1]; const cx = a0[0] + (a1[0] - a0[0]) * f, cy = a0[1] + (a1[1] - a0[1]) * f, ry = a0[2] + (a1[2] - a0[2]) * f; const w = 0.034 - 0.012 * (i / 13);
      const d = new THREE.Mesh(new THREE.SphereGeometry(w, 12, 8), white); d.scale.set(1.5, 0.22, 1); d.rotation.z = -Math.atan2(nrm.x, nrm.y); d.position.set(cx + nrm.x * ry * 0.985 - N.x, cy + nrm.y * ry * 0.985 - N.y, 0); blaze.add(d); } }
  const eyes: THREE.Mesh[] = [];
  for (const s of [1, -1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), new THREE.MeshStandardMaterial({ color: 0x120a06, roughness: 0.15, metalness: 0.2 })); eye.position.set(1.39 - N.x, 2.22 - N.y, s * 0.108); neck.add(eye); eyes.push(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); glint.position.set(0.012, 0.012, s * 0.014); eye.add(glint);
  }
  const ears: THREE.Group[] = [];
  for (const s of [1, -1]) { const g = new THREE.Group(); g.position.set(1.22 - N.x, 2.36 - N.y, s * 0.06); const ear = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.17, 12), coatPlain); ear.scale.set(1, 1, 0.55); ear.position.set(0, 0.075, 0); g.add(ear); g.rotation.set(s * 0.15, 0, -0.25); neck.add(g); ears.push(g); }
  // Mähne (liegt links und rechts des Halses) und Stirnschopf
  const strand = (len: number, r0: number, mat: THREE.Material) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r0 * 0.25, len, 6), mat); m.position.y = -len / 2; return m; };
  const mane: THREE.Group[] = [];
  for (let i = 0; i < 46; i++) { const t = i / 45; const x = 0.66 + t * 0.6 - N.x, y = 1.74 + t * 0.56 - N.y; const g = new THREE.Group(); const len = 0.34 - Math.abs(t - 0.5) * 0.08 + 0.03 * ((i * 7) % 3); g.add(strand(len, 0.034, points)); g.position.set(x - 0.1 * (1 - t * 0.2), y + 0.08, 0.05 + (i % 3) * 0.012); g.rotation.z = 0.4; g.rotation.x = 0.3 + (i % 2) * 0.1; neck.add(g); mane.push(g); }
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.add(strand(0.22, 0.022, points)); g.position.set(1.36 - N.x, 2.31 - N.y, (i - 2.5) * 0.02); g.rotation.z = -0.85; neck.add(g); mane.push(g); }

  // --- Schweif aus Strähnen
  const tail = new THREE.Group(); tail.position.set(-1.07, 1.47, 0); horse.add(tail); const tailStr: THREE.Group[] = [];
  for (let i = 0; i < 44; i++) { const g = new THREE.Group(); g.add(strand(0.84 + 0.12 * ((i * 5) % 4) / 3, 0.03, points)); g.position.set(0, ((i % 3) - 1) * 0.012, ((i % 11) - 5) * 0.011); g.rotation.z = -0.2 + (((i * 3) % 7) - 3) * 0.02; g.rotation.x = (((i * 5) % 7) - 3) * 0.03; tail.add(g); tailStr.push(g); }

  // --- Beine: Hüfte/Schulter -> Knie bzw. Sprunggelenk -> Fesselgelenk -> Huf
  const legs: Leg[] = []; const socks: THREE.Group[] = [];
  const makeLeg = (front: boolean, x: number, z: number, off: number) => {
    const hip = new THREE.Group(); hip.position.set(x, 1.2, z); horse.add(hip);
    const upper = front ? loft([[0, 0.05, 0.13, 0.18], [0, -0.12, 0.11, 0.15], [0, -0.35, 0.085, 0.11], [0, -0.56, 0.07, 0.08]], 18, 24) : loft([[0, 0.12, 0.16, 0.2], [0, -0.05, 0.12, 0.17], [0, -0.3, 0.08, 0.11], [0, -0.52, 0.065, 0.085]], 18, 24);
    hip.add(body(upper)); const len = front ? 0.56 : 0.52;
    const knee = new THREE.Group(); knee.position.set(0, -len, 0); hip.add(knee); const kj = sph(front ? 0.078 : 0.082); knee.add(kj);
    if (!front) { const pt = sph(0.045); pt.position.set(-0.07, 0.03, 0); knee.add(pt); }
    knee.add(body(loft([[0, 0, 0.06, 0.064], [0, -0.1, 0.05, 0.054], [0, -0.3, 0.046, 0.05], [0, -0.42, 0.055, 0.058]], 14, 18), coat));
    const fet = new THREE.Group(); fet.position.set(0, -0.42, 0); knee.add(fet); fet.add(sph(0.062));
    fet.add(body(loft([[0, 0, 0.045, 0.048], [0, -0.1, 0.04, 0.045], [0, -0.15, 0.043, 0.05]], 14, 10)));
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.098, 0.11, 16), hoofMat); hoof.position.set(0, -0.2, 0.0); fet.add(hoof);
    // Zeichnung (Brauner/Fuchs): Unterbein dunkler als Körper
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.058, 0.46, 14), points); sock.position.set(0, -0.21, 0); sock.scale.set(1.03, 1, 1.03); knee.add(sock); sock.visible = true;
    const whiteSock = new THREE.Group(); whiteSock.visible = false; const wc = new THREE.Mesh(new THREE.CylinderGeometry(0.0585, 0.0625, 0.17, 16), white); wc.position.set(0, -0.335, 0); knee.add(whiteSock); whiteSock.add(wc);
    const wf = new THREE.Mesh(new THREE.SphereGeometry(0.0645, 16, 12), white); wf.position.set(0, -0.42, 0); whiteSock.add(wf); const wp = new THREE.Mesh(new THREE.CylinderGeometry(0.0495, 0.0565, 0.15, 16), white); wp.position.set(0, -0.495, 0); whiteSock.add(wp); whiteSock.userData.kneeAttached = true;
    const rest: [number, number, number] = front ? [0, 0, 0.28] : [-0.3, 0.32, 0.33]; hip.rotation.z = rest[0]; knee.rotation.z = rest[1]; fet.rotation.z = rest[2];
    legs.push({ off, front, hip, knee, fet, rest }); socks.push(whiteSock);
    const sg = z > 0 ? 1 : -1; const kp = new THREE.Object3D(); kp.position.set(0, 0, sg * 0.075); knee.add(kp); const hp = new THREE.Object3D(); hp.position.set(0, -0.2, sg * 0.07); fet.add(hp);
    return { kp, hp };
  };
  const sp = (k: string, o: THREE.Object3D) => { spots[k] = o; };
  const fl = makeLeg(true, 0.5, 0.17, 0.25), hl = makeLeg(false, -0.75, 0.2, 0), fr = makeLeg(true, 0.5, -0.17, 0.75), hr = makeLeg(false, -0.75, -0.2, 0.5);
  void [sp];
  cast(horse);
  // Tippbare Punkte: Elternobjekt und lokale Position
  const spotDefs: { region: string; parent: THREE.Object3D; p: [number, number, number] }[] = [
    { region: 'maul', parent: neck, p: [1.72 - N.x, 1.84 - N.y, 0] }, { region: 'genick', parent: neck, p: [1.2 - N.x, 2.36 - N.y, 0] },
    { region: 'atemwege', parent: torsoPivot, p: [0.35, 0.1, 0.3] }, { region: 'atemwege', parent: torsoPivot, p: [0.35, 0.1, -0.3] },
    { region: 'ruecken', parent: torsoPivot, p: [-0.2, 0.4, 0] }, { region: 'verdauung', parent: torsoPivot, p: [-0.35, -0.14, 0.26] }, { region: 'verdauung', parent: torsoPivot, p: [-0.35, -0.14, -0.26] },
    { region: 'gelenke', parent: fl.kp, p: [0, 0, 0] }, { region: 'gelenke', parent: fr.kp, p: [0, 0, 0] }, { region: 'gelenke', parent: hl.kp, p: [0, 0, 0] }, { region: 'gelenke', parent: hr.kp, p: [0, 0, 0] },
    { region: 'hufe', parent: fl.hp, p: [0, 0, 0] }, { region: 'hufe', parent: fr.hp, p: [0, 0, 0] },
  ];
  return { horse, torsoPivot, neck, tail, tailStr, mane, ears, eyes, legs, spotDefs, blaze, socks };
}

// Schrittzyklus: 60 % Standphase (Fuss wandert nach hinten), 40 % Schwungphase (Bein hebt, beugt, schwingt nach vorn)
function stride(phi: number, front: boolean) {
  const A = front ? 0.3 : 0.26, F = front ? 1.15 : 0.95; let hip: number, flex = 0;
  if (phi < 0.6) hip = A * (1 - 2 * sstep(0, 1, phi / 0.6)); else { const s = (phi - 0.6) / 0.4; hip = -A + 2 * A * sstep(0, 1, s); flex = Math.sin(Math.PI * s) * F; }
  return { hip, flex };
}


// Abzeichen direkt im Material des Modells: keine Texturbearbeitung nötig. Koordinaten relativ zur Modellbox (x Länge, y Höhe, z Breite, rechts = größeres z).
const MARK_UNI = { uMin: { value: new THREE.Vector3() }, uMax: { value: new THREE.Vector3() }, uLegs: { value: new THREE.Vector4() }, uFace: { value: new THREE.Vector4() }, uFlags: { value: new THREE.Vector2() } };
function addMarks(mt: THREE.MeshStandardMaterial) {
  mt.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, MARK_UNI);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vP; varying vec3 vN; uniform vec3 uMin; uniform vec3 uMax; uniform vec4 uLegs; uniform vec4 uFace; uniform vec2 uFlags;`).replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec3 sz = uMax - uMin; vec3 q = vec3((vP.z - uMin.z) / sz.z, (vP.y - uMin.y) / sz.y, (uMax.x - vP.x) / sz.x);
        float nz = fract(sin(dot(q.xy * 53.0 + q.zz * 17.0, vec2(12.9898, 78.233))) * 43758.5453); float nz2 = fract(sin(dot(floor(q.xy * 90.0), vec2(4.1, 7.7))) * 9731.31);
        float jag = uFlags.y * ((nz2 - 0.5) * 0.05 + (nz - 0.5) * 0.012);
        float white = 0.0;
        // Beine: nur unterhalb des Bauchs; Vorderbeine bei x 0.5..0.8, Hinterbeine bei x 0.09..0.3; links = kleineres z
        bool front = q.x > 0.45 && q.x < 0.82; bool hind = q.x > 0.09 && q.x < 0.34;
        if (q.y < 0.36 && (front || hind)) {
          float lv = front ? (q.z < 0.5 ? uLegs.x : uLegs.y) : (q.z < 0.5 ? uLegs.z : uLegs.w);
          float top = lv < 0.5 ? -1.0 : lv < 1.5 ? 0.075 : lv < 2.5 ? 0.125 : lv < 3.5 ? 0.2 : 0.285;
          white = max(white, smoothstep(top + jag + 0.012, top + jag - 0.012, q.y) * step(0.0, top));
        }
        // Gesicht
        if (q.x > 0.76 && q.y > 0.55) {
          float d = abs(q.z - 0.5); float face = vN.y * 0.73 + vN.z * 0.68; float onFace = smoothstep(0.1, 0.35, face);
          float w = uFace.y; float stripe = 0.0;
          if (w > 0.0) { float e = 0.885 + (uFlags.y * (nz2 - 0.5) * 0.02); stripe = smoothstep(w + 0.01 + jag * 0.4, w - 0.008, d) * step(e, q.x) * step(q.x, 0.99); if (uFlags.x > 0.5) stripe *= 1.0 - step(0.925, q.x) * step(q.x, 0.95); }
          vec2 sd = vec2((q.x - 0.842) / 0.03, d / 0.05); float star = uFace.x > 0.5 ? smoothstep(1.0, 0.7, length(sd)) : 0.0;
          float snip = uFace.z > 0.5 ? smoothstep(0.052, 0.04, d) * step(0.955, q.x) * step(q.x, 0.995) : 0.0;
          float bald = uFace.w > 0.5 ? smoothstep(0.19, 0.16, d + jag * 0.5) * step(0.81, q.x) * step(q.x, 0.995) : 0.0;
          white = max(white, max(max(stripe, star), max(snip, bald)) * onFace);
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.82, 0.75), clamp(white, 0.0, 1.0));
      }`);
  };
  mt.needsUpdate = true;
}
export type ModelInfo = { animated: boolean } | null;
// Standardpunkte für ein fremdes Modell relativ zur Modellbox (x = Länge, Blick nach +x, y = Höhe, z = Breite). Überschreibbar in public/models/horse.json.
const DEF_SPOTS: { region: string; p: [number, number, number] }[] = [
  { region: 'maul', p: [0.99, 0.66, 0.5] }, { region: 'genick', p: [0.86, 0.93, 0.5] }, { region: 'atemwege', p: [0.62, 0.58, 0.9] }, { region: 'atemwege', p: [0.62, 0.58, 0.1] },
  { region: 'ruecken', p: [0.42, 0.8, 0.5] }, { region: 'verdauung', p: [0.34, 0.5, 0.9] }, { region: 'verdauung', p: [0.34, 0.5, 0.1] },
  { region: 'gelenke', p: [0.7, 0.3, 0.8] }, { region: 'gelenke', p: [0.7, 0.3, 0.2] }, { region: 'gelenke', p: [0.12, 0.34, 0.8] }, { region: 'gelenke', p: [0.12, 0.34, 0.2] },
  { region: 'hufe', p: [0.7, 0.03, 0.8] }, { region: 'hufe', p: [0.7, 0.03, 0.2] },
];
export default function HorseViewer({ selected, onSelect, gait, coat, onModel }: { selected: string | null; onSelect: (id: string) => void; gait: Gait; coat: Coat; onModel?: (m: ModelInfo) => void }) {
  const mount = useRef<HTMLDivElement>(null); const sel = useRef(selected); const cb = useRef(onSelect); const gt = useRef(gait); const ct = useRef(coat); const onModelRef = useRef(onModel); onModelRef.current = onModel;
  sel.current = selected; cb.current = onSelect; gt.current = gait; ct.current = coat;
  useEffect(() => {
    const el = mount.current; if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { el.textContent = '3D wird auf diesem Gerät nicht unterstützt. Nutze die Felder unten.'; return; }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45; pm.dispose(); } const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x8f8a80, 1.35));
    const sun = new THREE.DirectionalLight(0xfff3e0, 2.6); sun.position.set(3, 5.5, 3.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -2.5; sun.shadow.camera.right = 2.5; sun.shadow.camera.top = 3; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0004; sun.shadow.radius = 4; scene.add(sun);
    const rim = new THREE.DirectionalLight(0xbcd0ff, 1.1); rim.position.set(-3, 2.5, -3); scene.add(rim);
    const coatMat = new THREE.MeshStandardMaterial({ color: PRESETS.braun.body, roughness: 0.82, metalness: 0, vertexColors: true, side: THREE.DoubleSide });
    const coatPlain = new THREE.MeshStandardMaterial({ color: PRESETS.braun.body, roughness: 0.82, metalness: 0 });
    const pointsMat = new THREE.MeshStandardMaterial({ color: PRESETS.braun.points, roughness: 0.9, metalness: 0 }); const hoofMat = new THREE.MeshStandardMaterial({ color: 0x1b1814, roughness: 0.45, metalness: 0.05 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.85, metalness: 0 });
    const H = buildHorse(coatMat, coatPlain, pointsMat, hoofMat, whiteMat); scene.add(H.horse);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.ShadowMaterial({ opacity: 0.28 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0.1, 0.002, 0); floor.receiveShadow = true; scene.add(floor);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.1, 64), new THREE.MeshBasicMaterial({ color: 0xaec6f3, transparent: true, opacity: 0.55 })); disc.rotation.x = -Math.PI / 2; disc.position.set(0.1, 0.001, 0); scene.add(disc);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xffd21f }), haloMat = new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.35, depthWrite: false });
    const spotMeshes: { m: THREE.Mesh; halo: THREE.Mesh; pick: THREE.Mesh; region: string }[] = []; const spotGroups: THREE.Group[] = [];
    const mkSpots = (defs: { region: string; parent: THREE.Object3D; p: [number, number, number] }[]) => {
      for (const d of defs) {
        const g = new THREE.Group(); g.position.set(...d.p); const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), dotMat), halo = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), haloMat);
        const pick = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); pick.userData.region = d.region;
        [m, halo, pick].forEach(o => { o.userData.spot = true; o.castShadow = false; }); g.add(halo, m, pick); d.parent.add(g); spotGroups.push(g); spotMeshes.push({ m, halo, pick, region: d.region });
      }
    };
    mkSpots(H.spotDefs);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false; controls.enablePan = false; controls.target.set(0.3, 1.1, 0); controls.minPolarAngle = Math.PI / 2.9; controls.maxPolarAngle = Math.PI / 2.0; controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.9;
    renderer.domElement.style.touchAction = 'pan-y'; camera.position.set(2.9, 1.8, 4.8);
    let pause = 0; controls.addEventListener('start', () => { controls.autoRotate = false; }); controls.addEventListener('end', () => { pause = performance.now() + 4000; });
    let lastCoat: CoatSpec | null = null;
    // Optional: ein lizenziertes Modell aus public/models/horse.glb (+ horse.json). Fehlt es, bleibt das selbst gebaute Pferd.
    let root: THREE.Object3D = H.horse, model = false, modelAnimated = false, disposed = false, mixer: THREE.AnimationMixer | null = null; let box = new THREE.Box3(); const mats: THREE.MeshStandardMaterial[] = []; let avg = new THREE.Color(1, 1, 1);
    const actions: { idle?: THREE.AnimationAction; walk?: THREE.AnimationAction } = {}; let curAct: THREE.AnimationAction | undefined; let lastGait: Gait | null = null;
    const debug = new URLSearchParams(location.search).has('spots'); let dbg: HTMLDivElement | null = null; let base = new THREE.Vector3(1, 1, 1);
    (async () => {
      try {
        if (new URLSearchParams(location.search).get('model') === '0') return;
        const head = await fetch('/models/horse.glb', { method: 'HEAD' }); if (!head.ok || disposed) return;
        const cfg: any = await fetch('/models/horse.json').then(r => (r.ok ? r.json() : {})).catch(() => ({}));
        const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder); const gltf = await loader.loadAsync('/models/horse.glb'); if (disposed) return;
        const obj = gltf.scene; obj.rotation.y = ((cfg.rotationY || 0) * Math.PI) / 180; const wrap = new THREE.Group(); wrap.add(obj);
        let b = new THREE.Box3().setFromObject(wrap, true); const sz = b.getSize(new THREE.Vector3()); wrap.scale.setScalar((cfg.length || 2.6) / Math.max(sz.x, sz.z, 0.001)); wrap.updateMatrixWorld(true);
        b = new THREE.Box3().setFromObject(wrap, true); wrap.position.set(0.2 - (b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); wrap.updateMatrixWorld(true); box = new THREE.Box3().setFromObject(wrap, true);
        wrap.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; const mt = m.material as THREE.MeshStandardMaterial; if (mt && mt.isMeshStandardMaterial) { mats.push(mt); mt.envMapIntensity = 1; } } });
        { const lb = new THREE.Box3(); obj.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.computeBoundingBox(); if (m.geometry.boundingBox) lb.union(m.geometry.boundingBox); } }); MARK_UNI.uMin.value.copy(lb.min); MARK_UNI.uMax.value.copy(lb.max); mats.forEach(addMarks); }
        // Durchschnittsfarbe der Farbtextur: damit ein anderes Fell als Faktor darauf gerechnet werden kann
        const img: any = mats.find(m => m.map)?.map?.image; if (img) { try { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d') as CanvasRenderingContext2D; g.drawImage(img, 0, 0, 64, 64); const d = g.getImageData(0, 0, 64, 64).data; let r = 0, gg = 0, bb = 0, n = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); if (mx < 70 || (mx - mn) / mx < 0.25) continue; /* nur Fell: ohne dunkle Mähne und Beine, ohne Grau */ r += d[i]; gg += d[i + 1]; bb += d[i + 2]; n++; } if (n) avg = new THREE.Color().setRGB(r / n / 255, gg / n / 255, bb / n / 255, THREE.SRGBColorSpace); } catch { /* Textur nicht lesbar: dann kein Umfärben */ } }
        scene.remove(H.horse); spotGroups.forEach(g => g.parent?.remove(g)); spotGroups.length = 0; spotMeshes.length = 0; scene.add(wrap); root = wrap; model = true;
        const bs = box.getSize(new THREE.Vector3()); base = bs; const bones: Record<string, THREE.Object3D> = {}; obj.traverse(o => { if (o.name) bones[o.name] = o; });
        mkSpots((cfg.spots || DEF_SPOTS).map((d: any) => { const wp = new THREE.Vector3(box.min.x + d.p[0] * bs.x, box.min.y + d.p[1] * bs.y, box.min.z + d.p[2] * bs.z); const bone = d.bone && bones[d.bone]; if (bone) { const lp = bone.worldToLocal(wp.clone()); return { region: d.region, parent: bone, p: [lp.x, lp.y, lp.z] as [number, number, number] }; } return { region: d.region, parent: scene, p: [wp.x, wp.y, wp.z] as [number, number, number] }; }));
        const clips = gltf.animations; if (clips.length) {
          mixer = new THREE.AnimationMixer(obj); const find = (n: string | undefined, re: RegExp) => clips.find(c => (n ? c.name === n : re.test(c.name)));
          const idle = find(cfg.clips?.idle, /idle|stand|breath/i), walk = find(cfg.clips?.walk, /walk|schritt/i); if (idle) actions.idle = mixer.clipAction(idle); if (walk) actions.walk = mixer.clipAction(walk);
          if (!idle && !walk) actions.walk = mixer.clipAction(clips[0]); modelAnimated = !!(actions.walk); curAct = actions.idle || actions.walk; curAct?.play();
        }
        onModelRef.current?.({ animated: modelAnimated }); lastCoat = null;
        if (debug) { controls.autoRotate = false; controls.enableRotate = false; dbg = document.createElement('div'); dbg.style.cssText = 'position:absolute;left:6px;top:6px;background:#0A1440;color:#fff;font:12px monospace;padding:6px 8px;max-width:90%'; dbg.textContent = 'Punkte-Modus: tippe aufs Modell'; el.style.position = 'relative'; el.appendChild(dbg); }
      } catch (e) { console.warn('Kein 3D-Modell geladen, das eigene Pferd bleibt.', e); }
    })();
    const size = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    size(); const ro = new ResizeObserver(size); ro.observe(el);
    const ray = new THREE.Raycaster(); let down: { x: number; y: number; t: number } | null = null;
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || performance.now() - down.t > 600) { down = null; return; } down = null;
      const r = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      if (debug && model) { const m = ray.intersectObject(root, true).find(h => !h.object.userData.spot); if (m && dbg) { const q = m.point.clone().sub(box.min); dbg.textContent = `p: [${(q.x / base.x).toFixed(2)}, ${(q.y / base.y).toFixed(2)}, ${(q.z / base.z).toFixed(2)}]`; } return; }
      const hit = ray.intersectObjects(spotMeshes.map(s => s.pick), false)[0]; if (!hit) return;
      const blocked = ray.intersectObject(root, true).find(h => !h.object.userData.spot); if (blocked && blocked.distance < hit.distance - 0.06) return;
      cb.current(hit.object.userData.region);
    };
    renderer.domElement.addEventListener('pointerdown', onDown); renderer.domElement.addEventListener('pointerup', onUp);
    let raf = 0; const clock = new THREE.Clock(); let w = 0, phase = 0; const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const loop = () => {
      raf = requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
      if (lastCoat !== ct.current) {
        lastCoat = ct.current; const c = lastCoat;
        if (model) { // Modell: Fell als Faktor auf die vorhandene Farbtextur. Abzeichen im Material (addMarks).
          const f = c === PRESETS.braun ? new THREE.Color(1, 1, 1) : new THREE.Color().setHex(c.body, THREE.SRGBColorSpace); const k = new THREE.Color(1, 1, 1);
          if (c !== PRESETS.braun) { k.r = Math.min(2.2, Math.max(0.25, f.r / Math.max(avg.r, 0.02))); k.g = Math.min(2.2, Math.max(0.25, f.g / Math.max(avg.g, 0.02))); k.b = Math.min(2.2, Math.max(0.25, f.b / Math.max(avg.b, 0.02))); }
          mats.forEach(m => m.color.copy(k)); MARK_UNI.uLegs.value.set(c.legs[0], c.legs[1], c.legs[2], c.legs[3]); MARK_UNI.uFace.value.set(c.face.star ? 1 : 0, [0, 0.018, 0.04, 0.075][c.face.stripe], c.face.snip ? 1 : 0, c.face.bald ? 1 : 0); MARK_UNI.uFlags.value.set(c.face.broken ? 1 : 0, c.jagged ? 1 : 0);
        } else { coatMat.color.setHex(c.body); coatPlain.color.setHex(c.body); pointsMat.color.setHex(c.points); H.blaze.visible = hasFace(c.face); H.blaze.scale.z = c.face.bald ? 3 : [1, 0.6, 1, 1.7][c.face.stripe]; const map = [2, 0, 3, 1]; c.legs.forEach((lv, k) => { const g = H.socks[map[k]]; g.visible = lv > 0; g.scale.y = [1, 0.45, 1, 1.6, 2.4][lv]; }); }
      }
      if (!debug && !controls.autoRotate && pause && performance.now() > pause && !reduce) { controls.autoRotate = true; pause = 0; }
      const target = gt.current === 'schritt' && !reduce ? 1 : 0; w += (target - w) * Math.min(1, dt * 3); phase = (phase + (dt / 1.7) * w) % 1;
      if (model) {
        if (mixer) { if (gt.current !== lastGait) { lastGait = gt.current; const nx = gt.current === 'schritt' ? actions.walk : actions.idle || actions.walk; if (nx && nx !== curAct) { nx.reset().play(); curAct?.crossFadeTo(nx, 0.4, false); curAct = nx; } } mixer.update(dt); }
        else if (!reduce && root.children[0]) { root.children[0].scale.y = 1 + 0.004 * Math.sin(t * 1.5); } // Modell ohne Animation: nur ein leichtes Atmen
      } else {
      for (const L of H.legs) {
        const s = stride((phase + L.off) % 1, L.front); const flex = s.flex * w;
        L.hip.rotation.z = L.rest[0] + s.hip * w; L.knee.rotation.z = L.rest[1] + (L.front ? -flex : flex * 0.9); L.fet.rotation.z = L.rest[2] - flex * (L.front ? 0.5 : 0.7);
      }
      if (!reduce) {
        H.horse.position.y = 0.014 * Math.sin(phase * Math.PI * 4) * w; H.horse.rotation.x = 0.012 * Math.sin(phase * Math.PI * 2) * w;
        H.torsoPivot.scale.set(1, 1 + 0.01 * Math.sin(t * 1.5), 1 + 0.016 * Math.sin(t * 1.5)); // Atmen
        H.neck.rotation.z = 0.03 * Math.sin(t * 0.6) + 0.05 * Math.sin(phase * Math.PI * 2) * w - (Math.sin(t * 0.23) > 0.92 ? 0.1 : 0);
        H.tail.rotation.z = Math.sin(t * 1.1) * 0.06 + Math.sin(phase * Math.PI * 2) * 0.1 * w; H.tail.rotation.x = Math.sin(t * 0.7) * 0.05;
        H.tailStr.forEach((g, i) => { g.rotation.z += (-0.2 + Math.sin(t * 1.4 + i * 0.35) * 0.04 + w * 0.05 * Math.sin(t * 3 + i) - g.rotation.z) * 0.1; });
        H.mane.forEach((g, i) => { g.rotation.x = 0.35 + Math.sin(t * 1.6 + i * 0.45) * 0.07 + w * 0.05 * Math.sin(t * 3.2 + i * 0.3); });
        H.ears.forEach((e, i) => { const flick = Math.sin(t * 0.5 + i * 2.1) > 0.97 ? 0.35 : 0; e.rotation.z = -0.25 + flick - 0.04 * Math.sin(t * 0.9 + i); });
        const bl = (t % 4.3) < 0.13 ? 0.1 : 1; H.eyes.forEach(e => { e.scale.y = lerp(e.scale.y, bl, 0.6); });
      }
      }
      for (const s of spotMeshes) { const on = sel.current === s.region; const pulse = 1 + (reduce ? 0 : Math.sin(t * 3) * 0.12); s.m.scale.setScalar(on ? 1.6 : 1); s.halo.scale.setScalar((on ? 2.1 : 1.2) * pulse); (s.halo.material as THREE.MeshBasicMaterial).opacity = on ? 0.55 : 0.3; }
      controls.update(); renderer.render(scene, camera);
    };
    loop();
    return () => { disposed = true; cancelAnimationFrame(raf); ro.disconnect(); renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp); controls.dispose(); renderer.dispose(); scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); }); if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement); };
  }, []);
  return <div ref={mount} role="img" aria-label="3D-Pferd. Tippe auf einen gelben Punkt oder wähle unten einen Bereich." style={{ width: '100%', height: 320, background: 'linear-gradient(#EAF1FF,#CFE0FF)', position: 'relative' }} />;
}

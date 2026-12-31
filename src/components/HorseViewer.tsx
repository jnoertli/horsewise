'use client';
// Stilisiertes 3D-Pferd aus einfachen Formen in den Markenfarben. Eigene Geometrie, kein fremdes Modell.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type Spot = { region: string; p: [number, number, number] };
const SPOTS: Spot[] = [
  { region: 'maul', p: [1.6, 1.93, 0] }, { region: 'genick', p: [1.07, 2.44, 0] }, { region: 'atemwege', p: [0.55, 1.5, 0.4] }, { region: 'atemwege', p: [0.55, 1.5, -0.4] },
  { region: 'ruecken', p: [-0.05, 1.96, 0] }, { region: 'verdauung', p: [-0.2, 1.38, 0.41] }, { region: 'verdauung', p: [-0.2, 1.38, -0.41] },
  { region: 'gelenke', p: [0.52, 0.72, 0.28] }, { region: 'gelenke', p: [0.52, 0.72, -0.28] }, { region: 'gelenke', p: [-0.8, 0.75, 0.28] }, { region: 'gelenke', p: [-0.8, 0.75, -0.28] },
  { region: 'hufe', p: [0.54, 0.1, 0.3] }, { region: 'hufe', p: [0.54, 0.1, -0.3] },
];
const BLUE = 0x1536b8, YELLOW = 0xffd21f, INK = 0x0a1440;

function seg(a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number, mat: THREE.Material) {
  const g = new THREE.Group(); const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, 16), mat); m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize()); g.add(m);
  for (const [p, r] of [[a, r1], [b, r2]] as [THREE.Vector3, number][]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); s.position.copy(p); g.add(s); }
  return g;
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function buildHorse() {
  const body = new THREE.MeshStandardMaterial({ color: BLUE, roughness: 0.55, metalness: 0.0 });
  const gold = new THREE.MeshStandardMaterial({ color: YELLOW, roughness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: INK, roughness: 0.5 });
  const horse = new THREE.Group();
  horse.add(seg(V(0.5, 1.5, 0), V(-0.6, 1.55, 0), 0.38, 0.41, body)); // Rumpf
  for (const x of [0.52, -0.68]) for (const z of [0.2, -0.2]) { // Beine
    const front = x > 0; const top = V(x, 1.3, z); const joint = front ? V(x, 0.72, z) : V(x - 0.1, 0.75, z); const fet = V(x - (front ? 0 : 0.04), 0.16, z);
    horse.add(seg(top, joint, 0.14, 0.085, body)); horse.add(seg(joint, fet, 0.065, 0.05, body));
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.13, 14), dark); hoof.position.set(fet.x, 0.065, z); horse.add(hoof);
  }
  const N = V(0.62, 1.7, 0); const neckGroup = new THREE.Group(); neckGroup.position.copy(N); horse.add(neckGroup);
  const off = (x: number, y: number, z: number) => V(x, y, z).sub(N);
  neckGroup.add(seg(off(0.62, 1.7, 0), off(1.1, 2.32, 0), 0.29, 0.16, body)); // Hals
  neckGroup.add(seg(off(1.1, 2.32, 0), off(1.56, 1.93, 0), 0.16, 0.085, body)); // Kopf
  for (const z of [0.08, -0.08]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 10), body); ear.position.copy(off(1.06, 2.5, z)); ear.rotation.z = 0.15; ear.name = 'ear'; neckGroup.add(ear); }
  for (const z of [0.125, -0.125]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), dark); eye.position.copy(off(1.28, 2.22, z)); neckGroup.add(eye); }
  for (let i = 0; i < 9; i++) { const t = i / 8; const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.17, 0.05), gold); m.position.copy(off(0.55 + t * 0.5, 1.98 + t * 0.4, 0)); m.rotation.z = 0.55; neckGroup.add(m); }
  const tail = new THREE.Group(); tail.position.set(-0.95, 1.7, 0); horse.add(tail); // Schweif
  const tm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.03, 0.95, 12), gold); tm.position.set(-0.1, -0.44, 0); tm.rotation.z = -0.22; tm.scale.z = 0.7; tail.add(tm);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48), new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.12 })); ground.rotation.x = -Math.PI / 2; ground.position.set(0.2, 0.005, 0); ground.scale.set(1.1, 0.5, 1);
  return { horse, neckGroup, tail, ground };
}

export default function HorseViewer({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  const mount = useRef<HTMLDivElement>(null); const sel = useRef<string | null>(selected); const cb = useRef(onSelect);
  sel.current = selected; cb.current = onSelect;
  useEffect(() => {
    const el = mount.current; if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { el.textContent = '3D wird auf diesem Gerät nicht unterstützt. Nutze die Felder unten.'; return; }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x9fb4e8, 1.5)); const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(2.5, 4, 3); scene.add(sun);
    const { horse, neckGroup, tail, ground } = buildHorse(); scene.add(horse, ground);
    const spotMeshes: { m: THREE.Mesh; halo: THREE.Mesh; pick: THREE.Mesh; region: string }[] = [];
    const dotMat = new THREE.MeshBasicMaterial({ color: YELLOW }), haloMat = new THREE.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity: 0.35, depthWrite: false });
    for (const s of SPOTS) {
      const g = new THREE.Group(); g.position.set(...s.p);
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), dotMat); const halo = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), haloMat);
      const pick = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); pick.userData.region = s.region;
      g.add(halo, m, pick); scene.add(g); spotMeshes.push({ m, halo, pick, region: s.region });
    }
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false; controls.enablePan = false; controls.target.set(0.3, 1.2, 0); controls.minPolarAngle = Math.PI / 2.8; controls.maxPolarAngle = Math.PI / 2.05; controls.autoRotate = !reduce; controls.autoRotateSpeed = 1.1;
    renderer.domElement.style.touchAction = 'pan-y'; // senkrechtes Wischen scrollt weiter die Seite
    camera.position.set(2.8, 1.9, 5.0);
    let pause = 0; controls.addEventListener('start', () => { controls.autoRotate = false; }); controls.addEventListener('end', () => { pause = performance.now() + 4000; });
    const size = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    size(); const ro = new ResizeObserver(size); ro.observe(el);
    // Tippen: nur zählen, wenn kaum bewegt wurde. Verdeckte Punkte (hinter dem Körper) werden ignoriert.
    const ray = new THREE.Raycaster(); let down: { x: number; y: number; t: number } | null = null;
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || performance.now() - down.t > 600) { down = null; return; } down = null;
      const r = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      const hit = ray.intersectObjects(spotMeshes.map(s => s.pick), false)[0]; if (!hit) return;
      const blocked = ray.intersectObject(horse, true)[0]; if (blocked && blocked.distance < hit.distance - 0.05) return;
      cb.current(hit.object.userData.region);
    };
    renderer.domElement.addEventListener('pointerdown', onDown); renderer.domElement.addEventListener('pointerup', onUp);
    let raf = 0; const clock = new THREE.Clock();
    const loop = () => {
      raf = requestAnimationFrame(loop); const t = clock.getElapsedTime();
      if (!reduce) { if (!controls.autoRotate && pause && performance.now() > pause) { controls.autoRotate = true; pause = 0; }
        horse.scale.y = 1 + Math.sin(t * 1.3) * 0.008; neckGroup.rotation.z = Math.sin(t * 0.8) * 0.035; tail.rotation.z = Math.sin(t * 1.1) * 0.14; tail.rotation.x = Math.sin(t * 0.7) * 0.08;
        neckGroup.children.forEach(c => { if (c.name === 'ear') c.rotation.z = 0.15 + (Math.sin(t * 0.6 + c.position.z * 40) > 0.96 ? 0.35 : 0); }); }
      for (const s of spotMeshes) { const on = sel.current === s.region; const pulse = 1 + (reduce ? 0 : Math.sin(t * 3) * 0.12); s.m.scale.setScalar(on ? 1.6 : 1); s.halo.scale.setScalar((on ? 2.1 : 1.2) * pulse); (s.halo.material as THREE.MeshBasicMaterial).opacity = on ? 0.55 : 0.3; }
      controls.update(); renderer.render(scene, camera);
    };
    loop();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp); controls.dispose(); renderer.dispose(); scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); }); el.removeChild(renderer.domElement); };
  }, []);
  return <div ref={mount} role="img" aria-label="3D-Pferd. Tippe auf einen gelben Punkt oder wähle unten einen Bereich." style={{ width: '100%', height: 300, background: '#CFE0FF', position: 'relative' }} />;
}

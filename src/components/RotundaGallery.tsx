import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Artwork, CollectionInfo, CurrencyCode } from '../types/artwork';
import { formatPrice } from '../utils/aiAnalyzer';

interface RotundaGalleryProps {
  artworks: Artwork[];
  collections: CollectionInfo[];
  currency: CurrencyCode;
  theme: 'light' | 'dark';
  onSelectArtwork: (artwork: Artwork) => void;
  onViewCollection: (collectionSlug: string) => void;
}

type PlaceItem =
  | { plaque: true; colIdx: number }
  | { plaque?: false; colIdx: number; artwork: Artwork };

interface Place {
  colIdx: number;
  outer: PlaceItem;
  inner: Artwork | null;
}

const G = 2.5 / 12;
const CR = 9.7;
const OR = 12;
const IR = 7.4;
const PW = (2.5 / 12) * 14.8 - 0.7;

const ROOM_THEMES = {
  light: {
    bg: '#f0efeb',
    floor: '#d3d1cb',
    inner: '#f4f3ef',
    outer: '#fbfaf7',
    lamp: 0.22,
    pool: 0.05,
  },
  dark: {
    bg: '#11151f',
    floor: '#2a2a2e',
    inner: '#e2e0da',
    outer: '#e9e7e1',
    lamp: 0.55,
    pool: 0.16,
  },
};

export const RotundaGallery: React.FC<RotundaGalleryProps> = ({
  artworks,
  collections,
  currency,
  theme,
  onSelectArtwork,
  onViewCollection,
}) => {
  const [viewMode, setViewMode] = useState<'gallery' | 'list'>('gallery');
  const [activeColTitle, setActiveColTitle] = useState(
    collections[0]?.title || "It's 2027 and you're in the Studio"
  );
  const [activeColSlug, setActiveColSlug] = useState(
    collections[0]?.slug || 'its-2027-and-youre-in-the-studio'
  );
  const [focused, setFocused] = useState(false);
  const [landed, setLanded] = useState(false);
  const [loadPct, setLoadPct] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const jumpRef = useRef<(dir: -1 | 1) => void>(() => {});
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const currencyRef = useRef(currency);
  currencyRef.current = currency;

  const viewModeRef = useRef(viewMode);
  viewModeRef.current = viewMode;

  useEffect(() => {
    if (viewMode !== 'list') return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute('data-shown', '');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    const els = document.querySelectorAll('#list-view [data-reveal]');
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [viewMode, artworks]);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Build PLACES: each collection has a title plaque + outer wall prints + inner drum prints
    const PLACES: Place[] = [];
    collections.forEach((col, ci) => {
      const its = artworks.filter((a) => a.collectionSlug === col.slug);
      // If a collection has <= 4 items, duplicate/spread nicely so both walls feel rich
      const outerList = its.slice(0, Math.max(2, Math.ceil(its.length * 0.65)));
      const innerList = its.slice(Math.max(1, Math.floor(its.length * 0.5)));
      const outerItems: PlaceItem[] = [
        { plaque: true, colIdx: ci },
        ...outerList.map((artwork) => ({ colIdx: ci, artwork })),
      ];
      outerItems.forEach((o, n) => {
        PLACES.push({
          colIdx: ci,
          outer: o,
          inner: n % 2 === 0 ? innerList[Math.floor(n / 2) % Math.max(1, innerList.length)] || null : null,
        });
      });
    });

    if (PLACES.length === 0) return;
    const P = PLACES.length;
    const mod = (n: number, m: number) => ((n % m) + m) % m;
    const placeAt = (k: number) => PLACES[mod(k, P)];

    // Three.js Setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(
      window.innerWidth < 720 ? 72 : 62,
      window.innerWidth / window.innerHeight,
      0.1,
      60
    );
    cam.position.set(0, 1.55, CR);

    const canvasTex = (
      w: number,
      h: number,
      fn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
    ) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (ctx) fn(ctx, w, h);
      const t = new THREE.CanvasTexture(c);
      t.anisotropy = 4;
      return t;
    };

    const glowTex = canvasTex(256, 256, (g) => {
      const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
    });

    const lampMat = (col: string, op: number) =>
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color: col,
        transparent: true,
        opacity: op,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });

    const M = {
      floor: new THREE.MeshBasicMaterial(),
      outerWall: new THREE.MeshBasicMaterial({ side: THREE.BackSide }),
      innerWall: new THREE.MeshBasicMaterial({ side: THREE.FrontSide }),
      lamp: lampMat('#fff1d6', 0.22),
      innerLamp: lampMat('#fff1d6', 0.22),
      pool: lampMat('#ffe8c2', 0.05),
    };

    const applyRoomTextures = () => {
      const t = themeRef.current === 'dark' ? ROOM_THEMES.dark : ROOM_THEMES.light;
      scene.background = new THREE.Color(t.bg);
      scene.fog = new THREE.Fog(t.bg, 8, 24);
      M.floor.color.set(t.floor);
      M.outerWall.color.set(t.outer);
      M.innerWall.color.set(t.inner);
      M.lamp.opacity = t.lamp;
      M.innerLamp.userData.full = t.lamp;
      M.pool.opacity = t.pool;
    };
    applyRoomTextures();

    const addMesh = (geo: THREE.BufferGeometry, mat: THREE.Material, y = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.y = y;
      scene.add(m);
      return m;
    };

    const floorMesh = addMesh(new THREE.RingGeometry(7.2, 12.2, 160), M.floor);
    floorMesh.rotation.x = -Math.PI / 2;
    addMesh(new THREE.CylinderGeometry(OR, OR, 3.6, 160, 1, true), M.outerWall, 1.8);
    addMesh(new THREE.CylinderGeometry(IR, IR, 3.6, 120, 1, true), M.innerWall, 1.8);

    // Texture caches
    const texLoader = new THREE.TextureLoader();
    const artTexCache = new Map<string, THREE.Texture>();
    const labTexCache = new Map<string, THREE.Texture>();
    const plaqCache = new Map<number, THREE.Texture>();

    const texOf = (a: Artwork) => {
      let t = artTexCache.get(a.id);
      if (!t) {
        t = texLoader.load(a.src);
        t.anisotropy = 4;
        artTexCache.set(a.id, t);
      }
      return t;
    };

    const labOf = (a: Artwork) => {
      const key = `${a.id}-${currencyRef.current}`;
      let t = labTexCache.get(key);
      if (!t) {
        t = canvasTex(512, 256, (g, w, h) => {
          g.fillStyle = '#f7f6f2';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#1a1a1a';
          g.textBaseline = 'top';
          const fit = (s: string) => {
            let txt = s;
            while (txt.length > 1 && g.measureText(txt).width > w - 60) {
              txt = txt.slice(0, -1);
            }
            return txt === s ? txt : txt.trimEnd() + '…';
          };
          g.font = '600 48px "Cormorant Garamond", Georgia, serif';
          g.fillText(fit(a.artist), 28, 24);
          g.font = 'italic 400 46px "Cormorant Garamond", Georgia, serif';
          g.fillText(fit(a.title), 28, 90);
          g.font = '500 26px "IBM Plex Mono", monospace';
          g.globalAlpha = 0.72;
          g.fillText(
            `${formatPrice(a.basePriceUSD, currencyRef.current)} · AI ${a.aiAnalysis.compositionScore}/100`,
            28,
            h - 54
          );
        });
        labTexCache.set(key, t);
      }
      return t;
    };

    const plaqOf = (ci: number) => {
      let t = plaqCache.get(ci);
      if (!t) {
        const col = collections[ci];
        const count = artworks.filter((a) => a.collectionSlug === col.slug).length;
        t = canvasTex(512, 640, (g) => {
          g.fillStyle = '#efede7';
          g.fillRect(0, 0, 512, 640);
          g.fillStyle = '#1a1a1a';
          g.font = '400 58px "Oswald", "Helvetica Neue", sans-serif';
          g.textBaseline = 'top';
          let line = '';
          let y = 70;
          for (const w of col.title.toUpperCase().split(/\s+/)) {
            const test = line ? `${line} ${w}` : w;
            if (g.measureText(test).width > 412 && line) {
              g.fillText(line, 48, y);
              y += 68;
              line = w;
            } else {
              line = test;
            }
          }
          if (line) g.fillText(line, 48, y);
          g.font = '500 24px "IBM Plex Mono", monospace';
          g.globalAlpha = 0.65;
          g.fillText(`${count} WORKS · 2027`, 48, y + 96);
        });
        plaqCache.set(ci, t);
      }
      return t;
    };

    // 15 recycled slots on each wall (outer + inner drum)
    const pickable: THREE.Mesh[] = [];
    const slotO: { g: THREE.Group; art: THREE.Mesh; lab: THREE.Mesh; r: number }[] = [];
    const slotI: {
      g: THREE.Group;
      art: THREE.Mesh;
      lab: THREE.Mesh;
      lamp: THREE.Mesh;
      r: number;
    }[] = [];

    for (let i = 0; i < 15; i++) {
      const g = new THREE.Group();
      scene.add(g);
      const lamp = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3), M.lamp);
      lamp.position.set(0, 1.8, 0.07);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2), M.pool);
      pool.position.set(0, 0.02, 1.1);
      pool.rotation.x = -Math.PI / 2;
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ transparent: true })
      );
      art.position.z = 0.1;
      const lab = new THREE.Mesh(
        new THREE.PlaneGeometry(0.54, 0.27),
        new THREE.MeshBasicMaterial({ transparent: true })
      );
      g.add(lamp, pool, art, lab);
      art.userData = { side: 'outer', slot: i };
      pickable.push(art);
      slotO.push({ g, art, lab, r: 0 });

      const h = new THREE.Group();
      scene.add(h);
      const il = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.8), M.innerLamp);
      il.position.set(0, 1.8, 0.01);
      il.renderOrder = 1;
      const ia = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ transparent: true })
      );
      ia.position.z = 0.03;
      ia.renderOrder = 2;
      const ib = new THREE.Mesh(
        new THREE.PlaneGeometry(0.54, 0.27),
        new THREE.MeshBasicMaterial({ transparent: true })
      );
      ib.renderOrder = 2;
      h.add(il, ia, ib);
      ia.userData = { side: 'inner', slot: i };
      pickable.push(ia);
      slotI.push({ g: h, art: ia, lab: ib, lamp: il, r: 0 });
    }

    const placeLabel = (lab: THREE.Mesh, w: number, h: number) => {
      lab.position.set(-w / 2 + 0.27, 1.6 - h / 2 - 0.1 - 0.135, 0.1);
    };

    const walk = { at: -0.2, target: -0.2, moved: 0 };
    const intro = { phase: 'wait' as 'wait' | 'run' | 'done', at: 0, from: 0, to: 0 };
    let focusMesh: THREE.Mesh | null = null;
    let focusAt = 0;
    let hovered: THREE.Mesh | null = null;
    let curCol = -1;
    let landedLocal = false;

    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const wantPos = new THREE.Vector3();
    const wantLook = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const ptr = { x: 0, y: 0 };

    const artOf = (mesh: THREE.Mesh): PlaceItem | null => {
      const d = mesh.userData as { side: string; slot: number };
      const s = (d.side === 'outer' ? slotO : slotI)[d.slot];
      const pl = placeAt(s.r);
      if (d.side === 'outer') return pl.outer;
      return pl.inner ? { colIdx: pl.colIdx, artwork: pl.inner } : null;
    };

    const setFocus = (m: THREE.Mesh | null) => {
      focusMesh = m;
      focusAt = performance.now();
      setFocused(!!m);
    };

    jumpRef.current = (dirn: -1 | 1) => {
      const currentR = Math.round((walk.target + 0.28) / G);
      const currentCol = placeAt(currentR).colIdx;
      const targetCol =
        (currentCol + dirn + collections.length) % collections.length;

      let r = currentR;
      if (dirn > 0) {
        r += 1;
        while (placeAt(r).colIdx !== targetCol || !placeAt(r).outer.plaque) {
          r++;
          if (r - currentR > P + 2) break;
        }
      } else {
        r -= 1;
        while (placeAt(r).colIdx !== targetCol || !placeAt(r).outer.plaque) {
          r--;
          if (currentR - r > P + 2) break;
        }
      }
      walk.target = r * G - 0.28;
      walk.moved = performance.now();
      setFocus(null);
    };

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const pick = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      ray.setFromCamera(ndc, cam);
      const hit = ray
        .intersectObjects(pickable)
        .find(
          (h) =>
            h.object.visible &&
            (h.object as THREE.Mesh).material &&
            ((h.object as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity > 0.35
        );
      return hit ? (hit.object as THREE.Mesh) : null;
    };

    const updateHover = (e: PointerEvent) => {
      const m = landedLocal ? pick(e) : null;
      hovered = m;
      container.classList.toggle('hot', !!m);
      const pill = pillRef.current;
      if (pill) {
        pill.classList.toggle('on', !!m);
        if (m) {
          const item = artOf(m);
          pill.textContent =
            m === focusMesh
              ? item?.plaque
                ? 'Open the collection'
                : 'Open the print'
              : 'Look closer';
        }
      }
    };

    let drag: { id: number; t: number; v: number; x: number; y: number } | null = null;
    let dragged = false;

    const onWheel = (e: WheelEvent) => {
      if (viewModeRef.current !== 'gallery') return;
      e.preventDefault();
      const d =
        e.deltaMode === 1 ? (e.deltaY + e.deltaX) * 16 : e.deltaY + e.deltaX;
      walk.target += 9e-4 * Math.max(-120, Math.min(120, d));
      walk.moved = performance.now();
      if (focusMesh && walk.moved > focusAt) setFocus(null);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (drag) return;
      drag = {
        id: e.pointerId,
        t: e.timeStamp,
        v: 0,
        x: e.clientX,
        y: e.clientY,
      };
      dragged = false;
      container.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      ptr.x = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.y = -((e.clientY / window.innerHeight) * 2 - 1);
      if (pillRef.current) {
        pillRef.current.style.left = `${e.clientX}px`;
        pillRef.current.style.top = `${e.clientY}px`;
      }
      if (!drag || drag.id !== e.pointerId) {
        updateHover(e);
        return;
      }
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      const l = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
      if (Math.abs(l) > 3) {
        dragged = true;
        container.classList.add('drag');
        walk.moved = performance.now();
        if (focusMesh) setFocus(null);
      }
      walk.target -= 0.0022 * l;
      const dt = Math.max(1, e.timeStamp - drag.t);
      drag.v = 0.6 * drag.v + (l / dt) * 0.4;
      drag.t = e.timeStamp;
      drag.x = e.clientX;
      drag.y = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const d = drag;
      if (!d || d.id !== e.pointerId) return;
      drag = null;
      container.classList.remove('drag');
      if (dragged) {
        if (e.timeStamp - d.t <= 80) {
          walk.target -= 220 * Math.max(-3, Math.min(3, d.v)) * 0.0022;
          walk.moved = performance.now();
        }
        return;
      }
      const hit = pick(e);
      if (!hit) {
        setFocus(null);
        return;
      }
      if (focusMesh !== hit) {
        setFocus(hit);
        return;
      }
      const item = artOf(hit);
      if (!item) return;
      if (item.plaque) {
        onViewCollection(collections[item.colIdx].slug);
      } else {
        onSelectArtwork(item.artwork);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (viewModeRef.current !== 'gallery') return;
      if (e.key === 'Escape') {
        setFocus(null);
        return;
      }
      if (['ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        walk.target += 2 * G;
        walk.moved = performance.now();
        setFocus(null);
      }
      if (e.key === 'ArrowLeft') {
        walk.target -= 2 * G;
        walk.moved = performance.now();
        setFocus(null);
      }
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      cam.fov = w < 720 ? 72 : 62;
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };

    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    // Boot & Animation Loop
    const clock = new THREE.Clock();
    let rafId = 0;
    let lastTheme = themeRef.current;

    const showUI = () => {
      if (landedLocal) return;
      landedLocal = true;
      setLanded(true);
    };

    const frame = () => {
      if (lastTheme !== themeRef.current) {
        lastTheme = themeRef.current;
        applyRoomTextures();
      }

      const dt = Math.min(clock.getDelta(), 1 / 30);
      const now = performance.now();
      const el = clock.elapsedTime;
      const l = intro;

      if (l.phase === 'wait' && !l.at) {
        l.at = now;
        l.to = walk.target;
        l.from = l.to - 5;
      }
      if (l.phase !== 'done' && (reduceMotion || walk.moved > l.at)) {
        if (!reduceMotion) walk.target = walk.at + (walk.target - l.to);
        l.phase = 'done';
        showUI();
      }
      if (l.phase === 'wait') {
        walk.at = l.from;
        l.phase = 'run';
        l.at = now;
      } else if (l.phase === 'run') {
        const e = Math.min(1, (now - l.at) / 5000);
        walk.at = l.from + (l.to - l.from) * (1 - (1 - e) ** 3);
        if (e >= 0.8) showUI();
        if (e >= 1) {
          l.phase = 'done';
          walk.target = l.to;
        }
      } else {
        if (!focusMesh && !reduceMotion) walk.target += 0.0075 * dt;
        walk.at += (walk.target - walk.at) * Math.min(1, 2.4 * dt);
      }

      const a = walk.at;
      tmp.set(
        CR * Math.sin(a),
        1.55 + (reduceMotion ? 0 : 0.012 * Math.sin(1.4 * el)),
        CR * Math.cos(a)
      );
      const c = a + 0.32 + 0.25 * ptr.x;
      const look = new THREE.Vector3(
        CR * Math.sin(c),
        1.5 + 0.25 * ptr.y,
        CR * Math.cos(c)
      );

      if (focusMesh) {
        focusMesh.getWorldPosition(wantLook);
        focusMesh.getWorldDirection(dir);
        wantPos.copy(wantLook).addScaledVector(dir, 2.2);
        wantLook.y -= 0.3;
      } else {
        wantLook.copy(look);
        wantPos.copy(tmp);
      }

      if (!camPos.lengthSq()) {
        const e = CR / Math.sqrt(10);
        const t = Math.atan(3);
        camPos.set(Math.sin(a - t) * e, 1.55, Math.cos(a - t) * e);
        camLook.set(Math.sin(c - t) * e, look.y, Math.cos(c - t) * e);
      }

      const prog = l.phase === 'run' ? Math.min(1, (now - l.at) / 3600) : 1;
      const k = Math.min(1, dt * (reduceMotion ? 20 : 1 + 1.8 * prog * prog));
      camPos.lerp(wantPos, k);
      camLook.lerp(wantLook, k);
      cam.position.copy(camPos);
      cam.lookAt(camLook);

      const u = THREE.MathUtils.smoothstep(Math.hypot(camPos.x, camPos.z), 7.6, 9.2);
      M.innerWall.transparent = u < 1;
      M.innerWall.opacity = u;
      M.innerLamp.opacity = (M.innerLamp.userData.full ?? 0.22) * u;

      const base = Math.floor(a / G);
      for (let e = -3; e <= 11; e++) {
        const t = e + 3;
        const r = base + e;
        const pl = placeAt(r);
        const o = r * G;
        const so = slotO[t];
        const si = slotI[t];
        so.r = r;
        si.r = r;

        so.g.position.set(11.97 * Math.sin(o), 0, 11.97 * Math.cos(o));
        so.g.rotation.y = o + Math.PI;

        if (pl.outer.plaque) {
          so.art.scale.set(1.15, 1.44, 1);
          so.art.position.y = 1.55;
          const pt = plaqOf(pl.colIdx);
          if ((so.art.material as THREE.MeshBasicMaterial).map !== pt) {
            (so.art.material as THREE.MeshBasicMaterial).map = pt;
            (so.art.material as THREE.MeshBasicMaterial).needsUpdate = true;
          }
          so.lab.visible = false;
        } else {
          const aw = pl.outer.artwork;
          const rt = Math.min(1.4, Math.max(0.55, aw.ratio || 0.75));
          const w = 1.45 * rt;
          so.art.scale.set(w, 1.45, 1);
          so.art.position.y = 1.6;
          const m = texOf(aw);
          if ((so.art.material as THREE.MeshBasicMaterial).map !== m) {
            (so.art.material as THREE.MeshBasicMaterial).map = m;
            (so.art.material as THREE.MeshBasicMaterial).needsUpdate = true;
          }
          so.lab.visible = true;
          placeLabel(so.lab, w, 1.45);
          const lb = labOf(aw);
          if ((so.lab.material as THREE.MeshBasicMaterial).map !== lb) {
            (so.lab.material as THREE.MeshBasicMaterial).map = lb;
            (so.lab.material as THREE.MeshBasicMaterial).needsUpdate = true;
          }
        }

        si.g.visible = !!pl.inner;
        if (pl.inner) {
          const q = o + 0.04;
          si.g.position.set(Math.sin(q) * (IR + 0.03), 0, Math.cos(q) * (IR + 0.03));
          si.g.rotation.y = q;
          const rt = Math.min(1.4, Math.max(0.55, pl.inner.ratio || 0.75));
          const s = Math.min(1.305, PW / rt);
          si.art.scale.set(s * rt, s, 1);
          si.art.position.y = 1.6;
          const m = texOf(pl.inner);
          if ((si.art.material as THREE.MeshBasicMaterial).map !== m) {
            (si.art.material as THREE.MeshBasicMaterial).map = m;
            (si.art.material as THREE.MeshBasicMaterial).needsUpdate = true;
          }
          placeLabel(si.lab, s * rt, s);
          si.lab.position.z = 0.03;
          const lb = labOf(pl.inner);
          if ((si.lab.material as THREE.MeshBasicMaterial).map !== lb) {
            (si.lab.material as THREE.MeshBasicMaterial).map = lb;
            (si.lab.material as THREE.MeshBasicMaterial).needsUpdate = true;
          }
          (si.art.material as THREE.MeshBasicMaterial).opacity = u;
          (si.lab.material as THREE.MeshBasicMaterial).opacity = u;
        }
      }

      if (hovered && pillRef.current) {
        const item = artOf(hovered);
        pillRef.current.textContent =
          hovered === focusMesh
            ? item?.plaque
              ? 'Open the collection'
              : 'Open the print'
            : 'Look closer';
      }

      const colIdx = placeAt(Math.round((a + 0.25) / G)).colIdx;
      if (colIdx !== curCol) {
        curCol = colIdx;
        setActiveColTitle(collections[colIdx]?.title || '');
        setActiveColSlug(collections[colIdx]?.slug || '');
      }

      renderer.render(scene, cam);
      rafId = requestAnimationFrame(frame);
    };

    const tick = setInterval(() => {
      setLoadPct((p) => (p >= 96 ? 100 : p + 12));
    }, 55);

    setTimeout(() => {
      clearInterval(tick);
      setLoadPct(100);
      rafId = requestAnimationFrame(frame);
    }, 260);

    return () => {
      clearInterval(tick);
      cancelAnimationFrame(rafId);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [artworks, collections, onSelectArtwork, onViewCollection]);

  return (
    <div className="home-stage">
      {/* Top-right Gallery | List segmented toggle */}
      <div className="view-toggle-bar" role="tablist" aria-label="View mode">
        <button
          role="tab"
          aria-selected={viewMode === 'gallery'}
          className={`toggle-seg ${viewMode === 'gallery' ? 'is-active' : ''}`}
          onClick={() => setViewMode('gallery')}
        >
          Gallery
        </button>
        <button
          role="tab"
          aria-selected={viewMode === 'list'}
          className={`toggle-seg ${viewMode === 'list' ? 'is-active' : ''}`}
          onClick={() => setViewMode('list')}
        >
          List
        </button>
      </div>

      {/* Three.js WebGL Ring Corridor */}
      <div
        style={{
          display: viewMode === 'gallery' ? 'block' : 'none',
        }}
      >
        {!landed && (
          <div className="loader-overlay mono-xs">
            Hanging the work · {loadPct}%
          </div>
        )}

        <div
          ref={stageRef}
          id="webgl-stage"
          aria-label="A circular museum corridor. Scroll, drag or use arrow keys to walk round; click a painting to look closer."
        />

        <div className={`rotunda-caption ${landed ? 'is-landed' : ''}`}>
          <span className="hud-eyebrow">YOU ARE WALKING PAST</span>
          <h1 className="hud-title">{activeColTitle.toUpperCase()}</h1>
          <button
            className="hud-link"
            onClick={() => onViewCollection(activeColSlug)}
          >
            ENTER THE COLLECTION →
          </button>
        </div>

        <div className={`hud-controls-right ${landed ? 'is-landed' : ''}`}>
          <button
            className="circle-step"
            onClick={() => jumpRef.current(-1)}
            aria-label="Previous collection"
          >
            <ArrowLeft size={16} />
          </button>
          <button
            className="circle-step"
            onClick={() => jumpRef.current(1)}
            aria-label="Next collection"
          >
            <ArrowRight size={16} />
          </button>
        </div>

        <div className={`hint-right mono-xs ${landed ? 'is-landed' : ''}`}>
          {focused ? (
            <>
              <div>CLICK THE PAINTING TO OPEN IT</div>
              <div>ESC OR CLICK AWAY TO STEP BACK</div>
            </>
          ) : (
            <>
              <div>SCROLL OR DRAG TO WALK ROUND</div>
              <div>CLICK A PAINTING TO LOOK CLOSER</div>
            </>
          )}
        </div>

        <div ref={pillRef} className="hover-pill mono-xs">
          Look closer
        </div>
      </div>

      {/* LIST MODE — Exact 4-column editorial layout with clip-path wipe-up & scaleX rule reveal */}
      {viewMode === 'list' && (
        <section id="list-view" className="list-view-container">
          {collections.map((col) => {
            const items = artworks.filter((a) => a.collectionSlug === col.slug);
            return (
              <div key={col.slug} className="collection-list-block">
                <div className="collection-list-head" data-reveal>
                  <div>
                    <span className="mono-xs muted">{col.year} EDITION · {items.length} WORKS</span>
                    <h2 className="collection-list-title">{col.title.toUpperCase()}</h2>
                  </div>
                  <button
                    className="all-link"
                    onClick={() => onViewCollection(col.slug)}
                  >
                    ALL {items.length} →
                  </button>
                </div>

                <ul className="editorial-rows">
                  {items.map((art, rowIdx) => (
                    <li
                      key={art.id}
                      data-reveal
                      style={{ '--reveal-delay': `${Math.min(rowIdx, 4) * 0.06}s` } as React.CSSProperties}
                    >
                      <button
                        className="editorial-row"
                        onClick={() => onSelectArtwork(art)}
                      >
                        <span className="row-thumb">
                          <img src={art.src} alt={art.title} loading="lazy" />
                        </span>
                        <span className="row-meta">
                          <span className="row-title">{art.title}</span>
                          <span className="row-tag">
                            {art.artist.toUpperCase()} · {art.itemType.toUpperCase()} ·{' '}
                            {art.collectionTitle.toUpperCase()}
                          </span>
                        </span>
                        <span className="row-price">
                          {formatPrice(art.basePriceUSD, currency)}
                        </span>
                        <span className="row-arrow">→</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};

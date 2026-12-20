/**
 * ADVENTURES OF LOLO - ALBW DIORAMA ENGINE
 * Procedural Hand-Painted Textures & Composite 3-12 Part 3D Models
 * Inspired by The Legend of Zelda: A Link Between Worlds (Nintendo 3DS)
 * and GitHub stylized diorama toolkits (sloemo01/diorama, Robpayot/zelda-project-public)
 */

import * as THREE from 'three';
import { floorMaterial, terrainReady, terrainTile } from './terrainArt';
import { EnemyType, WorldTheme } from './types';
import { HeroSkin } from './spriteAtlas';

export interface WorldVisualConfig {
  bgHex: number;
  fogHex: number;
  keyLightHex: number;
  keyIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  rimHex: number;
  floorLight: string;
  floorDark: string;
  floorLine: string;
  wallTop: string;
  wallSide: string;
  wallMortar: string;
  waterShallow: string;
  waterDeep: string;
  accentParticle: number;
}

export const WORLD_VISUALS: Record<WorldTheme, WorldVisualConfig> = {
  CASTLE: {
    bgHex: 0x263242,
    fogHex: 0x263242,
    keyLightHex: 0xfff2d6,
    keyIntensity: 2.3,
    hemiSkyHex: 0x9cd8ff,
    hemiGroundHex: 0x8f6642,
    hemiIntensity: 1.05,
    rimHex: 0xffd58a,
    floorLight: '#f3d39c',
    floorDark: '#e4be82',
    floorLine: '#be8b52',
    wallTop: '#f5e2c4',
    wallSide: '#c89e68',
    wallMortar: '#7d5b3b',
    waterShallow: '#48cde8',
    waterDeep: '#1d7e9e',
    accentParticle: 0xffe699
  },
  GARDENS: {
    bgHex: 0x1d382c,
    fogHex: 0x1d382c,
    keyLightHex: 0xfff7dc,
    keyIntensity: 2.4,
    hemiSkyHex: 0xb7f0ff,
    hemiGroundHex: 0x4b7a35,
    hemiIntensity: 1.1,
    rimHex: 0xc8ff90,
    floorLight: '#8ec953',
    floorDark: '#79b842',
    floorLine: '#578f32',
    wallTop: '#b7db65',
    wallSide: '#5b9444',
    wallMortar: '#2f5934',
    waterShallow: '#5ad8ee',
    waterDeep: '#1c86a1',
    accentParticle: 0xd9ff7a
  },
  CRYSTAL_CAVERN: {
    bgHex: 0x151c2c,
    fogHex: 0x151c2c,
    keyLightHex: 0xdceeff,
    keyIntensity: 2.1,
    hemiSkyHex: 0x7fd8ff,
    hemiGroundHex: 0x3b2c52,
    hemiIntensity: 1.0,
    rimHex: 0x6ce8ff,
    floorLight: '#676d85',
    floorDark: '#555b72',
    floorLine: '#383d52',
    wallTop: '#9fb4c7',
    wallSide: '#596d82',
    wallMortar: '#2c3647',
    waterShallow: '#3cc7e8',
    waterDeep: '#164d73',
    accentParticle: 0x72eeff
  },
  SUN_TEMPLE: {
    bgHex: 0x2f1916,
    fogHex: 0x2f1916,
    keyLightHex: 0xffd79e,
    keyIntensity: 2.4,
    hemiSkyHex: 0xffb36b,
    hemiGroundHex: 0x702d20,
    hemiIntensity: 1.0,
    rimHex: 0xff8442,
    floorLight: '#edb96a',
    floorDark: '#db9f52',
    floorLine: '#a36434',
    wallTop: '#ffd98c',
    wallSide: '#cf6c3c',
    wallMortar: '#753322',
    waterShallow: '#ff8e3c',
    waterDeep: '#c93420',
    accentParticle: 0xffbe63
  },
  SHADOW_TOWER: {
    bgHex: 0x1b1326,
    fogHex: 0x1b1326,
    keyLightHex: 0xf2dcff,
    keyIntensity: 2.1,
    hemiSkyHex: 0xb68cff,
    hemiGroundHex: 0x45203b,
    hemiIntensity: 1.0,
    rimHex: 0xff6b8b,
    floorLight: '#694e6e',
    floorDark: '#553d5c',
    floorLine: '#312138',
    wallTop: '#d4a6cf',
    wallSide: '#874363',
    wallMortar: '#3d1e33',
    waterShallow: '#7e63a8',
    waterDeep: '#3c2b59',
    accentParticle: 0xf09eff
  }
};

// --- PROCEDURAL PAINTERLY CANVAS TEXTURES (ALBW Hand-Painted Vibe) ---

function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  maxAnisotropy: number,
  repeat = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (repeat !== 1) tex.repeat.set(repeat, repeat);
  tex.needsUpdate = true;
  return tex;
}

export interface DioramaTexturePack {
  floor: THREE.CanvasTexture;
  wallTop: THREE.CanvasTexture;
  wallSide: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  lava: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  arrow: THREE.CanvasTexture;
  tree: THREE.CanvasTexture;
  dispose: () => void;
}

export function createThemeTexturePack(theme: WorldTheme, maxAnisotropy: number): DioramaTexturePack {
  const cfg = WORLD_VISUALS[theme];

  const floor = makeCanvasTexture(
    128,
    (ctx, s) => {
      ctx.fillStyle = cfg.floorLight;
      ctx.fillRect(0, 0, s, s);
      // Soft painterly checkerboard flagstones
      ctx.fillStyle = cfg.floorDark;
      ctx.fillRect(0, 0, s / 2, s / 2);
      ctx.fillRect(s / 2, s / 2, s / 2, s / 2);

      // Hand-painted rounded tile bevels
      ctx.strokeStyle = cfg.floorLine;
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, s / 2 - 4, s / 2 - 4);
      ctx.strokeRect(s / 2 + 2, 2, s / 2 - 4, s / 2 - 4);
      ctx.strokeRect(2, s / 2 + 2, s / 2 - 4, s / 2 - 4);
      ctx.strokeRect(s / 2 + 2, s / 2 + 2, s / 2 - 4, s / 2 - 4);

      // Subtle sunlit highlight corners
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(5, 5, s / 2 - 14, 5);
      ctx.fillRect(s / 2 + 5, 5, s / 2 - 14, 5);
      ctx.fillRect(5, s / 2 + 5, s / 2 - 14, 5);
      ctx.fillRect(s / 2 + 5, s / 2 + 5, s / 2 - 14, 5);

      // Tiny painterly pebbles
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.beginPath();
      ctx.arc(24, 42, 4, 0, Math.PI * 2);
      ctx.arc(96, 84, 5, 0, Math.PI * 2);
      ctx.arc(88, 28, 3, 0, Math.PI * 2);
      ctx.fill();
    },
    maxAnisotropy
  );

  const wallTop = makeCanvasTexture(
    128,
    (ctx, s) => {
      ctx.fillStyle = cfg.wallTop;
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = cfg.wallMortar;
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, s - 8, s - 8);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(10, 10, s - 20, 14);
      ctx.fillStyle = 'rgba(0,0,0,0.09)';
      ctx.fillRect(10, s - 22, s - 20, 12);
    },
    maxAnisotropy
  );

  const wallSide = makeCanvasTexture(
    128,
    (ctx, s) => {
      ctx.fillStyle = cfg.wallSide;
      ctx.fillRect(0, 0, s, s);
      // Warm carved ALBW stone brick rows
      ctx.fillStyle = cfg.wallMortar;
      ctx.fillRect(0, 40, s, 5);
      ctx.fillRect(0, 86, s, 5);
      ctx.fillRect(62, 0, 5, 42);
      ctx.fillRect(28, 42, 5, 46);
      ctx.fillRect(96, 42, 5, 46);
      ctx.fillRect(62, 88, 5, 40);

      // Top highlight lip
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, 0, s, 8);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(0, s - 12, s, 12);
    },
    maxAnisotropy
  );

  const grass = makeCanvasTexture(
    128,
    (ctx, s) => {
      ctx.fillStyle = '#5fb336';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#4c992c';
      for (let i = 0; i < 16; i++) {
        const rx = (i * 29) % s;
        const ry = (i * 47) % s;
        ctx.beginPath();
        ctx.arc(rx, ry, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      // Lush sunlit grass tufts
      ctx.fillStyle = '#9fe04b';
      for (let i = 0; i < 14; i++) {
        const bx = 10 + ((i * 37) % (s - 20));
        const by = 14 + ((i * 53) % (s - 24));
        ctx.fillRect(bx, by, 4, 12);
        ctx.fillRect(bx + 6, by - 3, 4, 15);
      }
      // Subtle sanctuary gold-green rim
      ctx.strokeStyle = '#a8eb5e';
      ctx.lineWidth = 5;
      ctx.strokeRect(3, 3, s - 6, s - 6);
    },
    maxAnisotropy
  );

  const sand = makeCanvasTexture(
    128,
    (ctx, s) => {
      ctx.fillStyle = '#f2cc7e';
      ctx.fillRect(0, 0, s, s);
      // Warm ALBW desert ripple bands
      ctx.strokeStyle = '#d69d52';
      ctx.lineWidth = 6;
      for (let y = 18; y < s; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(s * 0.33, y - 9, s * 0.66, y + 9, s, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff0b8';
      for (let i = 0; i < 20; i++) {
        ctx.fillRect((i * 41) % s, (i * 23) % s, 4, 4);
      }
    },
    maxAnisotropy
  );

  const water = makeCanvasTexture(
    128,
    (ctx, s) => {
      const grad = ctx.createLinearGradient(0, 0, s, s);
      grad.addColorStop(0, cfg.waterShallow);
      grad.addColorStop(1, cfg.waterDeep);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);

      // Stylized ALBW / Wind Waker cellular foam caustics
      ctx.strokeStyle = 'rgba(235, 252, 255, 0.55)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 43 + 18) % s);
        const cy = ((i * 59 + 22) % s);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 18, 9, 0.3, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    maxAnisotropy
  );

  const lava = makeCanvasTexture(
    128,
    (ctx, s) => {
      ctx.fillStyle = '#c4321d';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#ff7b29';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.ellipse((i * 37 + 14) % s, (i * 51 + 18) % s, 22, 12, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe57a';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc((i * 49 + 20) % s, (i * 31 + 26) % s, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    maxAnisotropy
  );

  const wood = makeCanvasTexture(
    128,
    (ctx, s) => {
      ctx.fillStyle = '#b8723d';
      ctx.fillRect(0, 0, s, s);
      // High-contrast dark ink plank seams
      ctx.fillStyle = '#3b2010';
      for (let y = 0; y < s; y += 32) {
        ctx.fillRect(0, y, s, 5);
      }
      ctx.fillStyle = '#d49055';
      for (let y = 7; y < s; y += 32) {
        ctx.fillRect(4, y, s - 8, 8);
      }
      // Crisp outer frame border
      ctx.strokeStyle = '#24130a';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, s - 6, s - 6);
      // Golden rivets with dark ink rim
      for (let y = 16; y < s; y += 32) {
        [16, s - 16].forEach(rx => {
          ctx.fillStyle = '#24130a';
          ctx.beginPath();
          ctx.arc(rx, y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffe082';
          ctx.beginPath();
          ctx.arc(rx, y, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    },
    maxAnisotropy
  );

  const arrow = makeCanvasTexture(
    128,
    (ctx, s) => {
      // Slate stone medallion with carved golden directional chevron pointing UP (-Z)
      ctx.fillStyle = '#3c4563';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#120d1a';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, s - 10, s - 10);

      ctx.beginPath();
      ctx.moveTo(s / 2, 16);
      ctx.lineTo(s - 20, 68);
      ctx.lineTo(s * 0.65, 68);
      ctx.lineTo(s * 0.65, s - 18);
      ctx.lineTo(s * 0.35, s - 18);
      ctx.lineTo(s * 0.35, 68);
      ctx.lineTo(20, 68);
      ctx.closePath();
      ctx.fillStyle = '#f7c548';
      ctx.fill();
      ctx.strokeStyle = '#120d1a';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.fillStyle = '#fff0a6';
      ctx.beginPath();
      ctx.moveTo(s / 2, 28);
      ctx.lineTo(s - 34, 64);
      ctx.lineTo(s * 0.58, 64);
      ctx.lineTo(s * 0.58, s - 28);
      ctx.lineTo(s * 0.42, s - 28);
      ctx.lineTo(s * 0.42, 64);
      ctx.lineTo(34, 64);
      ctx.closePath();
      ctx.fill();
    },
    maxAnisotropy
  );

  const tree = makeCanvasTexture(64, (ctx, size) => {
    ctx.fillStyle = '#485237';
    ctx.fillRect(size * 0.44, size * 0.52, size * 0.12, size * 0.40);
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.4, size * 0.25, size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }, maxAnisotropy);
  let disposed = false;
  void terrainReady().then(loaded => {
    if (!loaded || disposed) return;
    const surfaces = [
      [floor, floorMaterial(theme)], [wallTop, 'wall'], [wallSide, 'wall'],
      [grass, 'grass'], [sand, 'sand'], [water, 'water'], [wood, 'wood'], [tree, 'tree'],
    ] as const;
    for (const [texture, material] of surfaces) {
      const source = terrainTile(material, theme);
      const canvas = texture.image as HTMLCanvasElement;
      const ctx = canvas.getContext('2d');
      if (!source || !ctx) continue;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      if (texture === tree && source.height !== source.width) {
        const ratio = Math.min(canvas.width / source.width, canvas.height / source.height);
        const dw = Math.round(source.width * ratio);
        const dh = Math.round(source.height * ratio);
        ctx.drawImage(source, Math.round((canvas.width - dw) / 2), canvas.height - dh, dw, dh);
      } else {
        ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      }
      if (texture === wallTop) {
        ctx.fillStyle = 'rgba(255, 250, 236, 0.12)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
      } else if (texture === wallSide) {
        const shade = ctx.createLinearGradient(0, 0, 0, canvas.height);
        shade.addColorStop(0, 'rgba(0, 0, 0, 0.08)');
        shade.addColorStop(1, 'rgba(8, 10, 18, 0.34)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (texture === grass) {
        ctx.fillStyle = 'rgba(72, 198, 92, 0.12)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#a6c54b';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
      } else if (texture === sand) {
        ctx.fillStyle = 'rgba(255, 224, 152, 0.12)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      texture.needsUpdate = true;
    }
  });

  return {
    tree,
    floor,
    wallTop,
    wallSide,
    grass,
    sand,
    water,
    lava,
    wood,
    arrow,
    dispose: () => {
      disposed = true;
      tree.dispose();
      floor.dispose();
      wallTop.dispose();
      wallSide.dispose();
      grass.dispose();
      sand.dispose();
      water.dispose();
      lava.dispose();
      wood.dispose();
      arrow.dispose();
    }
  };
}

// --- COMPOSITE 3–12 PART PROCEDURAL 3D MODELS (ALL PIVOTED AT BOTTOM-CENTER Y=0) ---

function makeMat(params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial(params);
}

// --- HIGH-CONTRAST 3D CHARACTER INK OUTLINES, CREASE EDGES & CONTACT SHADOWS ---

const INK_OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: 0x120d1a,
  side: THREE.BackSide
});
INK_OUTLINE_MAT.userData.shared = true;

export const INK_EDGE_MAT = new THREE.LineBasicMaterial({
  color: 0x120d1a,
  transparent: true,
  opacity: 0.9
});
INK_EDGE_MAT.userData.shared = true;

let _contactShadowMat: THREE.MeshBasicMaterial | null = null;
function getContactShadowMaterial(): THREE.MeshBasicMaterial {
  if (_contactShadowMat) return _contactShadowMat;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 6, 32, 32, 30);
  g.addColorStop(0, 'rgba(14, 10, 22, 0.56)');
  g.addColorStop(0.65, 'rgba(14, 10, 22, 0.24)');
  g.addColorStop(1, 'rgba(14, 10, 22, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false
  });
  mat.userData.shared = true;
  _contactShadowMat = mat;
  return mat;
}

function createContactShadow(radius: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), getContactShadowMaterial());
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.015;
  mesh.renderOrder = 1;
  return mesh;
}

const _outlineBoxSize = new THREE.Vector3();

/** Attaches a uniform world-thickness inverted-hull dark ink outline as a child of a centered mesh. */
export function addInkOutline(mesh: THREE.Mesh, thickness = 0.028): THREE.Mesh {
  const geo = mesh.geometry;
  if (!geo.boundingBox) geo.computeBoundingBox();
  geo.boundingBox!.getSize(_outlineBoxSize);
  const sx = 1 + (2 * thickness) / Math.max(0.05, _outlineBoxSize.x * Math.abs(mesh.scale.x));
  const sy = 1 + (2 * thickness) / Math.max(0.05, _outlineBoxSize.y * Math.abs(mesh.scale.y));
  const sz = 1 + (2 * thickness) / Math.max(0.05, _outlineBoxSize.z * Math.abs(mesh.scale.z));

  const outline = new THREE.Mesh(geo, INK_OUTLINE_MAT);
  outline.scale.set(sx, sy, sz);
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return mesh;
}

/** Attaches a mathematically uniform inflated-tube ink outline to a Torus mesh. */
function addTorusOutline(
  mesh: THREE.Mesh,
  radius: number,
  tube: number,
  radialSeg: number,
  tubularSeg: number,
  arc = Math.PI * 2,
  thickness = 0.024
): THREE.Mesh {
  const outlineGeo = new THREE.TorusGeometry(radius, tube + thickness, radialSeg, tubularSeg, arc);
  const outline = new THREE.Mesh(outlineGeo, INK_OUTLINE_MAT);
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return mesh;
}

/** Attaches crisp dark ink crease lines to faceted/blocky meshes. */
export function addEdgeCreases(mesh: THREE.Mesh, thresholdAngle = 26): THREE.Mesh {
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, thresholdAngle), INK_EDGE_MAT);
  edges.scale.setScalar(1.008);
  mesh.add(edges);
  return mesh;
}

export function createLoloModel(skin: HeroSkin): THREE.Group {
  const group = new THREE.Group();
  group.add(createContactShadow(0.42));

  const bodyColor = skin === 'GREEN_NINJA' ? 0x3b8c4e : 0x2d8cf0;
  const bootColor = skin === 'GREEN_NINJA' ? 0x2d2a32 : 0xe04848;
  const trimColor = 0xffd75e;

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    roughness: 0.28,
    metalness: 0.05,
    clearcoat: 0.42,
    clearcoatRoughness: 0.18
  });

  // 1. Primary plump round body with crisp ink silhouette
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 18), bodyMat);
  body.scale.set(1.06, 0.96, 1.02);
  body.position.y = 0.42;
  body.castShadow = true;
  body.receiveShadow = true;
  addInkOutline(body, 0.032);
  group.add(body);

  // 2. Twin adorable adventurer boots with bold ink outlines
  const bootMat = makeMat({ color: bootColor, roughness: 0.55, metalness: 0.05 });
  const leftBoot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), bootMat);
  leftBoot.scale.set(0.95, 0.72, 1.35);
  leftBoot.position.set(-0.16, 0.09, 0.06);
  leftBoot.castShadow = true;
  addInkOutline(leftBoot, 0.024);
  group.add(leftBoot);

  const rightBoot = leftBoot.clone();
  rightBoot.position.x = 0.16;
  group.add(rightBoot);

  // 3. Cute side mittens/hands with crisp ink contour
  const handMat = makeMat({ color: 0xffe4b8, roughness: 0.5 });
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), handMat);
  leftHand.position.set(-0.37, 0.36, 0.08);
  leftHand.castShadow = true;
  addInkOutline(leftHand, 0.022);
  group.add(leftHand);

  const rightHand = leftHand.clone();
  rightHand.position.x = 0.37;
  group.add(rightHand);

  // 4. High-contrast expressive ALBW eyes facing +Z with ink rims & specular catchlights
  const whiteMat = makeMat({ color: 0xffffff, roughness: 0.16 });
  const pupilMat = makeMat({ color: 0x080a12, roughness: 0.1, metalness: 0.15 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = makeMat({ color: 0xff7894, roughness: 0.6 });

  [-0.13, 0.13].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), whiteMat);
    eye.scale.set(0.85, 1.15, 0.65);
    eye.position.set(ex, 0.49, 0.32);
    addInkOutline(eye, 0.017);
    group.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), pupilMat);
    pupil.position.set(ex, 0.49, 0.372);
    group.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), glintMat);
    glint.position.set(ex + 0.02, 0.525, 0.415);
    group.add(glint);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), blushMat);
    cheek.scale.set(1.2, 0.7, 0.5);
    cheek.position.set(ex * 1.65, 0.38, 0.3);
    group.add(cheek);
  });

  // 5. Distinct Headgear / Crown / Ninja Scarf accent with crisp outlines & edge lines
  const trimMat = makeMat({ color: trimColor, roughness: 0.25, metalness: 0.7 });
  if (skin === 'GREEN_NINJA') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 20), makeMat({ color: 0xe0394c, roughness: 0.55 }));
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.6;
    addTorusOutline(band, 0.32, 0.055, 8, 20, Math.PI * 2, 0.02);
    group.add(band);

    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.08), trimMat);
    plate.position.set(0, 0.61, 0.32);
    addInkOutline(plate, 0.018);
    addEdgeCreases(plate, 24);
    group.add(plate);
  } else {
    // Classic golden adventurer crown/crest + pointed cap visor forward (+Z)
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.24, 14), makeMat({ color: 0x1d62c4, roughness: 0.42 }));
    cap.position.set(0, 0.77, -0.04);
    cap.rotation.x = -0.25;
    cap.castShadow = true;
    addInkOutline(cap, 0.024);
    group.add(cap);

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), trimMat);
    gem.position.set(0, 0.71, 0.22);
    addInkOutline(gem, 0.018);
    addEdgeCreases(gem, 20);
    group.add(gem);
  }

  // 6. Crisp forward aiming chevron pip on ground so magic/power aim is effortless
  const aimCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.18, 4),
    makeMat({ color: 0xffe18d, emissive: 0xffb833, emissiveIntensity: 0.45, roughness: 0.3 })
  );
  aimCone.rotation.x = Math.PI / 2;
  aimCone.position.set(0, 0.12, 0.5);
  addInkOutline(aimCone, 0.018);
  group.add(aimCone);

  group.scale.setScalar(0.94);
  group.userData = { leftBoot, rightBoot };
  return group;
}

export function createHeartModel(hasMagic: boolean): THREE.Group {
  const group = new THREE.Group();
  group.add(createContactShadow(0.32));

  // Classic plump beveled extruded 3D Zelda Heart with crisp dark ink silhouette!
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.24);
  shape.bezierCurveTo(0.32, -0.02, 0.34, 0.28, 0.14, 0.28);
  shape.bezierCurveTo(0.04, 0.28, 0, 0.18, 0, 0.14);
  shape.bezierCurveTo(0, 0.18, -0.04, 0.28, -0.14, 0.28);
  shape.bezierCurveTo(-0.34, 0.28, -0.32, -0.02, 0, -0.24);

  const heartGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 3
  });
  heartGeo.center();

  const heartMat = new THREE.MeshPhysicalMaterial({
    color: hasMagic ? 0xff477e : 0xe82c4a,
    emissive: hasMagic ? 0x6b1235 : 0x4a0b16,
    emissiveIntensity: 0.45,
    roughness: 0.16,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1
  });

  const heartMesh = new THREE.Mesh(heartGeo, heartMat);
  heartMesh.position.y = 0.45;
  heartMesh.castShadow = true;
  addInkOutline(heartMesh, 0.026);
  group.add(heartMesh);

  // Golden frame rim medallion beneath heart with dark ink outline
  const goldMat = makeMat({ color: 0xffd75e, roughness: 0.25, metalness: 0.85 });
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 20), goldMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 0.12;
  addTorusOutline(crown, 0.28, 0.035, 8, 20, Math.PI * 2, 0.018);
  group.add(crown);

  let magicRing: THREE.Mesh | null = null;
  if (hasMagic) {
    magicRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.37, 0.038, 8, 24),
      makeMat({
        color: 0x66e8ff,
        emissive: 0x38d9ff,
        emissiveIntensity: 0.9,
        roughness: 0.15,
        metalness: 0.3
      })
    );
    magicRing.position.y = 0.45;
    magicRing.rotation.x = Math.PI / 3;
    addTorusOutline(magicRing, 0.37, 0.038, 8, 24, Math.PI * 2, 0.016);
    group.add(magicRing);
  }

  group.scale.setScalar(0.72);
  group.userData = { heartMesh, magicRing };
  return group;
}

export function createEmeraldBlockModel(woodTex: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();
  group.add(createContactShadow(0.48));

  // 1. Heavy sculpted wooden/brass crate core with bold ink outline & edge lines
  const baseMat = makeMat({ map: woodTex, roughness: 0.62, metalness: 0.08 });
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.72, 0.84), baseMat);
  core.position.y = 0.36;
  core.castShadow = true;
  core.receiveShadow = true;
  addInkOutline(core, 0.024);
  addEdgeCreases(core, 24);
  group.add(core);

  // 2. Burnished gold chamfered corner rails with crisp edge contrast
  const goldMat = makeMat({ color: 0xf0be59, roughness: 0.28, metalness: 0.78 });
  const topRim = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.9), goldMat);
  topRim.position.y = 0.72;
  topRim.castShadow = true;
  addInkOutline(topRim, 0.02);
  addEdgeCreases(topRim, 24);
  group.add(topRim);

  const botRim = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.9), goldMat);
  botRim.position.y = 0.04;
  addEdgeCreases(botRim, 24);
  group.add(botRim);

  // 3. Inlaid glowing faceted Emerald Jewel on top with crisp facet creases!
  const gemMat = new THREE.MeshPhysicalMaterial({
    color: 0x2de084,
    emissive: 0x0f6e3d,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1.0
  });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), gemMat);
  gem.scale.set(1.15, 0.55, 1.15);
  gem.position.y = 0.8;
  gem.castShadow = true;
  addInkOutline(gem, 0.02);
  addEdgeCreases(gem, 20);
  group.add(gem);

  group.scale.setScalar(0.86);
  return group;
}

export function createChestModel(): THREE.Group {
  const group = new THREE.Group();
  group.add(createContactShadow(0.48));

  const bodyMat = makeMat({ color: 0xa63333, roughness: 0.48, metalness: 0.1 });
  const goldMat = makeMat({ color: 0xffd257, roughness: 0.24, metalness: 0.85 });
  const darkMat = makeMat({ color: 0x241414, roughness: 0.8 });

  // 1. Chest lower base with crisp ink outline & edge lines
  const lower = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.42, 0.68), bodyMat);
  lower.position.y = 0.21;
  lower.castShadow = true;
  lower.receiveShadow = true;
  addInkOutline(lower, 0.026);
  addEdgeCreases(lower, 24);
  group.add(lower);

  // Dark hollow inside
  const hollow = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.56), darkMat);
  hollow.position.y = 0.41;
  group.add(hollow);

  // Gold straps & front lock clasp with crisp lines
  [-0.3, 0.3].forEach(sx => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.72), goldMat);
    strap.position.set(sx, 0.22, 0);
    addEdgeCreases(strap, 24);
    group.add(strap);
  });
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.08), goldMat);
  lock.position.set(0, 0.34, 0.36);
  addInkOutline(lock, 0.015);
  addEdgeCreases(lock, 24);
  group.add(lock);

  // 2. Hinged Lid Group (pivoted at back edge z = -0.34, y = 0.42)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.42, -0.34);

  const lidArch = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.84, 14, 1, false, 0, Math.PI), bodyMat);
  lidArch.rotation.z = Math.PI / 2;
  lidArch.position.set(0, 0, 0.34);
  lidArch.castShadow = true;
  addInkOutline(lidArch, 0.024);
  addEdgeCreases(lidArch, 34);
  lidPivot.add(lidArch);

  [-0.3, 0.3].forEach(sx => {
    const lidBand = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.09, 14, 1, false, 0, Math.PI), goldMat);
    lidBand.rotation.z = Math.PI / 2;
    lidBand.position.set(sx, 0, 0.34);
    addEdgeCreases(lidBand, 34);
    lidPivot.add(lidBand);
  });

  group.add(lidPivot);

  // 3. Hovering Radiant 4th Heart Piece (completes the Heart when collected!)
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.22);
  heartShape.bezierCurveTo(0.30, -0.02, 0.32, 0.26, 0.13, 0.26);
  heartShape.bezierCurveTo(0.04, 0.26, 0, 0.17, 0, 0.13);
  heartShape.bezierCurveTo(0, 0.17, -0.04, 0.26, -0.13, 0.26);
  heartShape.bezierCurveTo(-0.32, 0.26, -0.30, -0.02, 0, -0.22);
  const chestHeartGeo = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2
  });
  chestHeartGeo.center();

  const jewel = new THREE.Mesh(
    chestHeartGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0xff3b64,
      emissive: 0xff1e42,
      emissiveIntensity: 0.85,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1.0
    })
  );
  jewel.position.set(0, 0.78, 0);
  jewel.visible = false;
  addInkOutline(jewel, 0.022);
  group.add(jewel);

  group.scale.setScalar(0.80);
  group.userData = { lidPivot, jewel };
  return group;
}

export function createTreeModel(theme: WorldTheme, treeTexture: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  group.add(createContactShadow(0.42));

  if (theme === 'CRYSTAL_CAVERN' || theme === 'SUN_TEMPLE') {
    const color = theme === 'CRYSTAL_CAVERN' ? 0xb566ff : 0xff5e42;
    const emissive = theme === 'CRYSTAL_CAVERN' ? 0x4d1485 : 0x7a1c0c;
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color,
      emissive,
      emissiveIntensity: 0.45,
      roughness: 0.15,
      metalness: 0.1,
      clearcoat: 0.9
    });
    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), makeMat({ color: 0x4a4559, roughness: 0.85 }));
    base.scale.set(1.2, 0.45, 1.2);
    base.position.y = 0.12;
    addInkOutline(base, 0.022);
    addEdgeCreases(base, 24);
    group.add(base);

    const mainSpike = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.88, 6), crystalMat);
    mainSpike.position.set(0, 0.54, 0);
    mainSpike.castShadow = true;
    addInkOutline(mainSpike, 0.024);
    addEdgeCreases(mainSpike, 22);
    group.add(mainSpike);

    const sideA = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 6), crystalMat);
    sideA.position.set(-0.22, 0.34, 0.12);
    sideA.rotation.z = 0.38;
    sideA.castShadow = true;
    addInkOutline(sideA, 0.02);
    addEdgeCreases(sideA, 22);
    group.add(sideA);

    const sideB = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.5, 6), crystalMat);
    sideB.position.set(0.2, 0.32, -0.1);
    sideB.rotation.z = -0.35;
    sideB.castShadow = true;
    addInkOutline(sideB, 0.02);
    addEdgeCreases(sideB, 22);
    group.add(sideB);

    return group;
  }

  if (theme === 'SHADOW_TOWER') {
    const stoneMat = makeMat({ color: 0x45354f, roughness: 0.78 });
    const goldMat = makeMat({ color: 0xe3b14d, roughness: 0.32, metalness: 0.75 });
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.52, 8), stoneMat);
    pedestal.position.y = 0.26;
    pedestal.castShadow = true;
    addInkOutline(pedestal, 0.024);
    addEdgeCreases(pedestal, 26);
    group.add(pedestal);

    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.18, 8), goldMat);
    bowl.position.y = 0.58;
    bowl.castShadow = true;
    addInkOutline(bowl, 0.02);
    addEdgeCreases(bowl, 26);
    group.add(bowl);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.42, 8),
      makeMat({ color: 0xff9a3d, emissive: 0xff5912, emissiveIntensity: 1.1, roughness: 0.2 })
    );
    flame.position.y = 0.84;
    addInkOutline(flame, 0.018);
    group.add(flame);
    group.scale.setScalar(1.04);
    return group;
  }

  const canopy = new THREE.Sprite(new THREE.SpriteMaterial({ map: treeTexture, alphaTest: 0.35 }));
  canopy.position.y = 0.68;
  canopy.scale.set(1.36, 1.36, 1);
  group.add(canopy);

  return group;
}

export function createRockModel(theme: WorldTheme, stoneTexture: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  group.add(createContactShadow(0.44));

  const baseColor =
    theme === 'CRYSTAL_CAVERN' ? 0x627482 : theme === 'SUN_TEMPLE' ? 0xb56b45 : theme === 'SHADOW_TOWER' ? 0x5c4766 : 0x998e84;
  const rockMat = makeMat({ color: new THREE.Color(baseColor).lerp(new THREE.Color(0xffffff), 0.65), map: stoneTexture, roughness: 0.88, flatShading: true });

  const main = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4, 0), rockMat);
  main.scale.set(1.05, 0.82, 0.96);
  main.position.y = 0.31;
  main.castShadow = true;
  main.receiveShadow = true;
  addInkOutline(main, 0.028);
  addEdgeCreases(main, 22);
  group.add(main);

  const side = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), rockMat);
  side.position.set(0.25, 0.17, 0.18);
  side.castShadow = true;
  addInkOutline(side, 0.022);
  addEdgeCreases(side, 22);
  group.add(side);

  // Carved moss/mineral highlight cap with crisp ink contour
  const capColor = theme === 'GARDENS' || theme === 'CASTLE' ? 0x6db840 : 0xffd275;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), makeMat({ color: capColor, roughness: 0.72 }));
  cap.scale.set(1.3, 0.32, 1.0);
  cap.position.set(-0.06, 0.62, -0.04);
  addInkOutline(cap, 0.016);
  group.add(cap);

  group.scale.setScalar(0.86);
  return group;
}

export function createExitDoorModel(theme: WorldTheme): THREE.Group {
  const group = new THREE.Group();
  const cfg = WORLD_VISUALS[theme];

  const stoneMat = makeMat({ color: cfg.wallSide, roughness: 0.75 });
  const goldMat = makeMat({ color: 0xf7c954, roughness: 0.25, metalness: 0.85 });

  // Left & right carved stone pillars + lintel with bold architectural outlines & edge lines
  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.15, 0.95), stoneMat);
  leftPillar.position.set(-0.42, 0.575, 0);
  leftPillar.castShadow = true;
  addInkOutline(leftPillar, 0.022);
  addEdgeCreases(leftPillar, 24);
  group.add(leftPillar);

  const rightPillar = leftPillar.clone();
  rightPillar.position.x = 0.42;
  group.add(rightPillar);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.26, 1.02), stoneMat);
  lintel.position.set(0, 1.12, 0);
  lintel.castShadow = true;
  addInkOutline(lintel, 0.022);
  addEdgeCreases(lintel, 24);
  group.add(lintel);

  const keystone = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldMat);
  keystone.position.set(0, 1.14, 0.5);
  addInkOutline(keystone, 0.018);
  addEdgeCreases(keystone, 20);
  group.add(keystone);

  // Ascending Golden Castle Staircase inside doorway leading to the next floor
  const portalGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.96),
    makeMat({
      color: 0xfff7c8,
      emissive: 0xffcf4f,
      emissiveIntensity: 1.15,
      roughness: 0.1
    })
  );
  portalGlow.position.set(0, 0.48, -0.08);
  portalGlow.visible = false;
  group.add(portalGlow);

  for (let i = 0; i < 4; i++) {
    const stepMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.62 - i * 0.04, 0.16, 0.16),
      makeMat({ color: i === 3 ? 0xf7d67a : 0xc9a36b, roughness: 0.55 })
    );
    stepMesh.position.set(0, 0.08 + i * 0.16, 0.24 - i * 0.11);
    addEdgeCreases(stepMesh, 24);
    group.add(stepMesh);
  }

  // Twin golden locked doors pivoted on outer edges with crisp edge contrast
  const gateLeft = new THREE.Group();
  gateLeft.position.set(-0.32, 0, 0.34);
  const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.1), goldMat);
  doorL.position.set(0.16, 0.475, 0);
  doorL.castShadow = true;
  addInkOutline(doorL, 0.016);
  addEdgeCreases(doorL, 24);
  gateLeft.add(doorL);
  group.add(gateLeft);

  const gateRight = new THREE.Group();
  gateRight.position.set(0.32, 0, 0.34);
  const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.1), goldMat);
  doorR.position.set(-0.16, 0.475, 0);
  doorR.castShadow = true;
  addInkOutline(doorR, 0.016);
  addEdgeCreases(doorR, 24);
  gateRight.add(doorR);
  group.add(gateRight);

  group.userData = { gateLeft, gateRight, portalGlow };
  return group;
}

// --- COMPOSITE ENEMY MINIATURES (WITH BUILT-IN EGG & WATER RAFT MODES) ---

function createEggSubgroup(): THREE.Group {
  const egg = new THREE.Group();
  egg.add(createContactShadow(0.36));

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.33, 16, 14),
    new THREE.MeshPhysicalMaterial({
      color: 0xfff6e5,
      roughness: 0.18,
      clearcoat: 0.85
    })
  );
  shell.scale.set(0.95, 1.22, 0.95);
  shell.position.y = 0.4;
  shell.castShadow = true;
  addInkOutline(shell, 0.03);
  egg.add(shell);

  // Cute turquoise magic spots around egg with crisp dark rim
  const spotMat = makeMat({ color: 0x4ad8ed, emissive: 0x168ea8, emissiveIntensity: 0.35, roughness: 0.25 });
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + 0.4;
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), spotMat);
    spot.position.set(Math.cos(angle) * 0.26, 0.4 + (i % 2 === 0 ? 0.08 : -0.06), Math.sin(angle) * 0.26);
    addInkOutline(spot, 0.012);
    egg.add(spot);
  }
  egg.scale.setScalar(0.76);
  egg.visible = false;
  return egg;
}

function createRaftSubgroup(woodTex: THREE.CanvasTexture): THREE.Group {
  const raft = new THREE.Group();
  const deckMat = makeMat({ map: woodTex, roughness: 0.65 });
  const trimMat = makeMat({ color: 0x704220, roughness: 0.78 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.86), deckMat);
  deck.position.y = 0.08;
  deck.receiveShadow = true;
  deck.castShadow = true;
  addInkOutline(deck, 0.02);
  addEdgeCreases(deck, 24);
  raft.add(deck);

  // Floating side logs with dark ink outlines
  [-0.36, 0.36].forEach(lx => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 10), trimMat);
    log.rotation.x = Math.PI / 2;
    log.position.set(lx, 0.08, 0);
    addInkOutline(log, 0.018);
    raft.add(log);
  });

  // Glowing cyan ripple ring beneath boat
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.56, 20),
    makeMat({ color: 0xdffbff, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  raft.add(ring);

  raft.visible = false;
  return raft;
}

export function createEnemyContainer(type: EnemyType, woodTex: THREE.CanvasTexture): THREE.Group {
  const container = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.add(createContactShadow(type === 'MEDUSA' || type === 'ROCKY' ? 0.42 : 0.38));

  const whiteMat = makeMat({ color: 0xffffff, roughness: 0.16 });
  const pupilMat = makeMat({ color: 0x080a12, roughness: 0.1 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const goldMat = makeMat({ color: 0xffd257, roughness: 0.28, metalness: 0.8 });

  if (type === 'SNAKEY') {
    const greenMat = makeMat({ color: 0x4ec445, roughness: 0.38 });
    const bellyMat = makeMat({ color: 0xffe07a, roughness: 0.55 });
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.12, 10, 18), greenMat);
    coil.rotation.x = Math.PI / 2;
    coil.position.y = 0.12;
    coil.castShadow = true;
    addTorusOutline(coil, 0.24, 0.12, 10, 18, Math.PI * 2, 0.026);
    bodyGroup.add(coil);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.42, 12), greenMat);
    neck.position.set(0, 0.34, 0.05);
    neck.castShadow = true;
    addInkOutline(neck, 0.026);
    bodyGroup.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), greenMat);
    head.scale.set(1.1, 0.9, 1.2);
    head.position.set(0, 0.56, 0.12);
    head.castShadow = true;
    addInkOutline(head, 0.028);
    bodyGroup.add(head);

    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), bellyMat);
    chin.position.set(0, 0.46, 0.16);
    addInkOutline(chin, 0.02);
    bodyGroup.add(chin);

    [-0.1, 0.1].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), whiteMat);
      eye.position.set(ex, 0.62, 0.3);
      addInkOutline(eye, 0.015);
      bodyGroup.add(eye);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), pupilMat);
      pup.position.set(ex, 0.62, 0.352);
      bodyGroup.add(pup);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), glintMat);
      glint.position.set(ex + 0.014, 0.64, 0.382);
      bodyGroup.add(glint);
    });
  } else if (type === 'MEDUSA') {
    const stoneMat = makeMat({ color: 0x8f75a8, roughness: 0.55 });
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.24, 8), stoneMat);
    pedestal.position.y = 0.12;
    pedestal.castShadow = true;
    addInkOutline(pedestal, 0.028);
    addEdgeCreases(pedestal, 26);
    bodyGroup.add(pedestal);

    const bust = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 14), stoneMat);
    bust.position.y = 0.48;
    bust.castShadow = true;
    addInkOutline(bust, 0.03);
    bodyGroup.add(bust);

    // Glowing crimson hypnotic eye core framed with bold ink rim
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 12),
      makeMat({ color: 0xff3055, emissive: 0xff1443, emissiveIntensity: 0.9, roughness: 0.15 })
    );
    eye.position.set(0, 0.52, 0.24);
    addInkOutline(eye, 0.02);
    bodyGroup.add(eye);

    // Serpent crown tentacles with crisp outlines
    const snakeMat = makeMat({ color: 0x47b55e, roughness: 0.45 });
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const tent = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 7), snakeMat);
      tent.position.set(Math.cos(a) * 0.25, 0.74, Math.sin(a) * 0.25);
      tent.rotation.z = -Math.cos(a) * 0.5;
      tent.rotation.x = Math.sin(a) * 0.5;
      addInkOutline(tent, 0.018);
      bodyGroup.add(tent);
    }
  } else if (type === 'DON_MEDUSA') {
    const maskMat = makeMat({ color: 0xd92944, roughness: 0.32, metalness: 0.25 });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 1), maskMat);
    core.scale.set(1.05, 1.15, 0.85);
    core.position.y = 0.54;
    core.castShadow = true;
    addInkOutline(core, 0.03);
    addEdgeCreases(core, 22);
    bodyGroup.add(core);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 8, 20), goldMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.54;
    addTorusOutline(halo, 0.38, 0.045, 8, 20, Math.PI * 2, 0.02);
    bodyGroup.add(halo);

    [-0.12, 0.12].forEach(ex => {
      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        makeMat({ color: 0xfff08a, emissive: 0xffaa00, emissiveIntensity: 1.2 })
      );
      glow.position.set(ex, 0.58, 0.26);
      addInkOutline(glow, 0.018);
      bodyGroup.add(glow);
    });
  } else if (type === 'GOLG') {
    const dragonMat = makeMat({ color: 0xe6492d, roughness: 0.4 });
    const hornMat = makeMat({ color: 0xfff0c2, roughness: 0.45 });

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), dragonMat);
    torso.scale.set(1.05, 0.9, 1.15);
    torso.position.y = 0.34;
    torso.castShadow = true;
    addInkOutline(torso, 0.03);
    bodyGroup.add(torso);

    // Distinct snout pointing strictly along +Z with crisp outline & edge lines
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.34), dragonMat);
    snout.position.set(0, 0.44, 0.3);
    snout.castShadow = true;
    addInkOutline(snout, 0.026);
    addEdgeCreases(snout, 24);
    bodyGroup.add(snout);

    const flameTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.22, 6),
      makeMat({ color: 0xffd04a, emissive: 0xff6200, emissiveIntensity: 0.95 })
    );
    flameTip.rotation.x = Math.PI / 2;
    flameTip.position.set(0, 0.44, 0.54);
    addInkOutline(flameTip, 0.016);
    bodyGroup.add(flameTip);

    // Twin horns + side wings with crisp ink outlines
    [-0.14, 0.14].forEach(hx => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 6), hornMat);
      horn.position.set(hx, 0.66, -0.02);
      horn.rotation.z = -hx * 1.4;
      addInkOutline(horn, 0.018);
      bodyGroup.add(horn);

      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.08), goldMat);
      wing.position.set(hx * 2.4, 0.42, -0.05);
      wing.rotation.z = hx * 2.2;
      addInkOutline(wing, 0.02);
      addEdgeCreases(wing, 24);
      bodyGroup.add(wing);
    });
    bodyGroup.userData.flameTip = flameTip;
  } else if (type === 'SKULL') {
    const boneMat = makeMat({ color: 0xf0eef5, roughness: 0.42 });
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), boneMat);
    cranium.position.y = 0.44;
    cranium.castShadow = true;
    addInkOutline(cranium, 0.032);
    bodyGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.28), boneMat);
    jaw.position.set(0, 0.16, 0.08);
    jaw.castShadow = true;
    addInkOutline(jaw, 0.026);
    addEdgeCreases(jaw, 24);
    bodyGroup.add(jaw);

    // Crisp dark tooth groove lines on Skull's jaw
    const grooveMat = new THREE.MeshBasicMaterial({ color: 0x120d1a });
    [-0.08, 0, 0.08].forEach(tx => {
      const groove = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.13, 0.02), grooveMat);
      groove.position.set(tx, 0.15, 0.225);
      bodyGroup.add(groove);
    });

    const socketMat = makeMat({ color: 0x3b1e54, emissive: 0x62f2ff, emissiveIntensity: 0.9 });
    [-0.12, 0.12].forEach(ex => {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), socketMat);
      socket.position.set(ex, 0.45, 0.27);
      addInkOutline(socket, 0.02);
      bodyGroup.add(socket);
    });
    bodyGroup.userData.socketMat = socketMat;
  } else if (type === 'ALMA') {
    const shellMat = makeMat({ color: 0xd93838, roughness: 0.34, metalness: 0.2 });
    const armorMat = makeMat({ color: 0xffb84d, roughness: 0.35, metalness: 0.55 });

    // Dedicated roll pivot centered at y=0.34 so rolling stays flush on the ground!
    const rollPivot = new THREE.Group();
    rollPivot.position.y = 0.34;

    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), shellMat);
    shell.scale.set(1.0, 0.9, 1.15);
    shell.castShadow = true;
    addInkOutline(shell, 0.03);
    rollPivot.add(shell);

    // Armored ridge bands with uniform torus outlines
    for (let i = -1; i <= 1; i++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 8, 18, Math.PI), armorMat);
      band.position.set(0, 0, i * 0.12);
      addTorusOutline(band, 0.33, 0.04, 8, 18, Math.PI, 0.018);
      rollPivot.add(band);
    }

    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 8), makeMat({ color: 0xffd2a1, roughness: 0.5 }));
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.06, 0.42);
    addInkOutline(snout, 0.022);
    rollPivot.add(snout);

    bodyGroup.add(rollPivot);
    bodyGroup.userData.rollPivot = rollPivot;
  } else if (type === 'ROCKY') {
    const clayMat = makeMat({ color: 0xc26d3e, roughness: 0.78, flatShading: true });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.62, 0.54), clayMat);
    torso.position.y = 0.36;
    torso.castShadow = true;
    addInkOutline(torso, 0.03);
    addEdgeCreases(torso, 24);
    bodyGroup.add(torso);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.16), makeMat({ color: 0x5c2e1c, roughness: 0.85 }));
    brow.position.set(0, 0.52, 0.25);
    addInkOutline(brow, 0.022);
    addEdgeCreases(brow, 24);
    bodyGroup.add(brow);

    [-0.14, 0.14].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), whiteMat);
      eye.position.set(ex, 0.43, 0.28);
      addInkOutline(eye, 0.016);
      bodyGroup.add(eye);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), pupilMat);
      pup.position.set(ex, 0.43, 0.332);
      bodyGroup.add(pup);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), glintMat);
      glint.position.set(ex + 0.015, 0.45, 0.365);
      bodyGroup.add(glint);
    });
  } else {
    // LEEPER: Adorable mint/azure plush creature with crisp dark ink outlines
    const mintMat = new THREE.MeshPhysicalMaterial({ color: 0x4be0b8, roughness: 0.35, clearcoat: 0.3 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), mintMat);
    body.scale.set(1.05, 0.88, 1.05);
    body.position.y = 0.34;
    body.castShadow = true;
    addInkOutline(body, 0.03);
    bodyGroup.add(body);

    // Floppy ears with crisp outlines
    [-0.24, 0.24].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.18, 6, 8), mintMat);
      ear.position.set(ex, 0.58, 0);
      ear.rotation.z = -ex * 1.6;
      addInkOutline(ear, 0.022);
      bodyGroup.add(ear);
    });

    [-0.11, 0.11].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), whiteMat);
      eye.position.set(ex, 0.4, 0.28);
      addInkOutline(eye, 0.016);
      bodyGroup.add(eye);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), pupilMat);
      pup.position.set(ex, 0.4, 0.332);
      bodyGroup.add(pup);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), glintMat);
      glint.position.set(ex + 0.014, 0.42, 0.365);
      bodyGroup.add(glint);
    });

    // Sleeping pillow aura ring (shown when isSleepingObstacle = true)
    const sleepRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.045, 8, 20),
      makeMat({ color: 0x72eeff, emissive: 0x2cc8eb, emissiveIntensity: 0.8 })
    );
    sleepRing.rotation.x = Math.PI / 2;
    sleepRing.position.y = 0.08;
    sleepRing.visible = false;
    addTorusOutline(sleepRing, 0.38, 0.045, 8, 20, Math.PI * 2, 0.014);
    bodyGroup.add(sleepRing);
    bodyGroup.userData.sleepRing = sleepRing;
  }

  const bodyScale =
    type === 'MEDUSA' || type === 'DON_MEDUSA'
      ? 1.02
      : type === 'GOLG' || type === 'ROCKY'
        ? 0.94
        : type === 'SNAKEY'
          ? 0.86
          : 0.82;
  bodyGroup.scale.setScalar(bodyScale);

  const eggGroup = createEggSubgroup();
  const raftGroup = createRaftSubgroup(woodTex);

  container.add(bodyGroup);
  container.add(eggGroup);
  container.add(raftGroup);

  container.userData = { type, bodyGroup, eggGroup, raftGroup };
  return container;
}

export function createMagicShotMesh(): THREE.Group {
  const g = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.2, 0),
    makeMat({ color: 0xd9fbff, emissive: 0x4ce4ff, emissiveIntensity: 1.5, roughness: 0.1 })
  );
  addInkOutline(core, 0.02);
  addEdgeCreases(core, 20);
  g.add(core);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.04, 8, 16),
    makeMat({ color: 0x6cecff, emissive: 0x1fc4ff, emissiveIntensity: 1.1 })
  );
  ring.rotation.x = Math.PI / 2;
  addTorusOutline(ring, 0.28, 0.04, 8, 16, Math.PI * 2, 0.016);
  g.add(ring);

  g.scale.setScalar(0.82);
  g.visible = false;
  return g;
}

export function createFireballMesh(): THREE.Group {
  const g = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    makeMat({ color: 0xffe875, emissive: 0xff6200, emissiveIntensity: 1.6, roughness: 0.1 })
  );
  addInkOutline(core, 0.022);
  g.add(core);

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 10, 8),
    makeMat({ color: 0xff4517, emissive: 0xd92600, emissiveIntensity: 0.9, transparent: true, opacity: 0.55 })
  );
  g.add(shell);
  return g;
}

export function disposeObject3D(root: THREE.Object3D) {
  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();
  root.traverse(obj => {
    const mesh = obj as THREE.Mesh | THREE.LineSegments;
    if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
      disposedGeos.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach(m => {
        if (!m.userData?.shared && !disposedMats.has(m)) {
          disposedMats.add(m);
          m.dispose();
        }
      });
    }
  });
}

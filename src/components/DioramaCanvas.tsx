/**
 * ADVENTURES OF LOLO - ALBW 2.5D/3D DIORAMA CANVAS
 * Three.js r160+ PBR Diorama Renderer inspired by The Legend of Zelda: A Link Between Worlds
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Direction, LiveRenderState, WorldTheme } from '../game/types';
import { HeroSkin } from '../game/spriteAtlas';
import { getNextStep, ONBOARDING_NUDGE_SECONDS } from '../game/onboarding';
import {
  WORLD_VISUALS,
  DioramaTexturePack,
  createThemeTexturePack,
  createLoloModel,
  createHeartModel,
  createEmeraldBlockModel,
  createChestModel,
  createTreeModel,
  createRockModel,
  createExitDoorModel,
  createEnemyContainer,
  createMagicShotMesh,
  createFireballMesh,
  INK_EDGE_MAT,
  addInkOutline,
  addEdgeCreases,
  disposeObject3D
} from '../game/dioramaAssets';

interface DioramaCanvasProps {
  liveRef: React.MutableRefObject<LiveRenderState>;
  heroSkin: HeroSkin;
  guideEnabled?: boolean;
}

const DIR_TO_YAW: Record<Direction, number> = {
  DOWN: 0,
  RIGHT: Math.PI / 2,
  UP: Math.PI,
  LEFT: -Math.PI / 2
};

// Pre-allocated math helpers outside render loop (Zero GC)
const _vStart = new THREE.Vector3();
const _vEnd = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _vDelta = new THREE.Vector3();
const _quat = new THREE.Quaternion();

function shortestAngleLerp(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export const DioramaCanvas: React.FC<DioramaCanvasProps> = ({ liveRef, heroSkin, guideEnabled = false }) => {
  const guideRef = useRef(guideEnabled);
  guideRef.current = guideEnabled;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const heroSkinRef = useRef<HeroSkin>(heroSkin);
  heroSkinRef.current = heroSkin;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance'
      });
    } catch {
      return;
    }

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setPixelRatio(pixelRatio);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialSize = Math.max(260, container.clientWidth || 468);
    renderer.setSize(initialSize, initialSize);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Protect against mobile tab-switch WebGL context loss
    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Scene & Neutral Environment Map (subtle reflection fill without tint or glare)
    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.25;
    pmremGenerator.dispose();

    // Signature A Link Between Worlds ~62° tilted diorama camera (frames all 13x13 cleanly!)
    const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 80);
    camera.position.set(0, 19.8, 10.6);
    camera.lookAt(0, -0.25, 0.25);

    // Clean Neutral Daylight Rig (no warm tint, no blue shadow tint, no golden rim)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x555555, 0.7);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(7.5, 16, 8.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 34;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Scene Sub-Groups
    const terrainGroup = new THREE.Group();
    const dynamicGroup = new THREE.Group();
    scene.add(terrainGroup);
    scene.add(dynamicGroup);

    // Special Power Target Highlight Reticle on floor
    const reticleMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.48, 4),
      new THREE.MeshBasicMaterial({
        color: 0xffe88c,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide
      })
    );
    reticleMesh.rotation.x = -Math.PI / 2;
    reticleMesh.rotation.z = Math.PI / 4;
    reticleMesh.position.y = 0.06;
    reticleMesh.visible = false;
    scene.add(reticleMesh);

    // Onboarding guide marker: anel pulsante + seta flutuante sobre o alvo
    const guideGroup = new THREE.Group();
    const guideRing = new THREE.Mesh(
      new THREE.RingGeometry(0.36, 0.5, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe88c, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthTest: false })
    );
    guideRing.rotation.x = -Math.PI / 2;
    guideRing.renderOrder = 10;
    const guideArrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.42, 4),
      new THREE.MeshBasicMaterial({ color: 0xffe88c, depthTest: false })
    );
    guideArrow.rotation.x = Math.PI;
    guideArrow.renderOrder = 11;
    guideGroup.add(guideRing, guideArrow);
    guideGroup.visible = false;
    scene.add(guideGroup);
    let guideKey = '';
    let guideSince = performance.now();

    // Laser Beam cylinder
    const laserMat = new THREE.MeshBasicMaterial({ color: 0xff2b55, transparent: true, opacity: 0.94 });
    const laserCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const laserGroup = new THREE.Group();
    const laserOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1, 8), laserMat);
    const laserInner = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1, 8), laserCoreMat);
    laserGroup.add(laserOuter);
    laserGroup.add(laserInner);
    laserGroup.visible = false;
    scene.add(laserGroup);

    // Tracked Dynamic Meshes
    let currentTheme: WorldTheme | null = null;
    let texPack: DioramaTexturePack | null = null;
    let builtLevelId = -1;
    let builtGridSig = '';
    let builtSkin: HeroSkin | null = null;

    let loloMesh: THREE.Group | null = null;
    let loloYaw = Math.PI;
    let chestMesh: THREE.Group | null = null;
    let exitDoorMesh: THREE.Group | null = null;
    const heartMeshes = new Map<string, THREE.Group>();
    const emeraldMeshes = new Map<string, THREE.Group>();
    const enemyMeshes = new Map<string, THREE.Group>();
    const magicShotMesh = createMagicShotMesh();
    scene.add(magicShotMesh);

    const fireballPool: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) {
      const fb = createFireballMesh();
      fb.visible = false;
      scene.add(fb);
      fireballPool.push(fb);
    }

    let prevPlayerDead = false;
    let prevPlayerX = 0;
    let prevPlayerY = 0;

    const rebuildTerrain = (state: LiveRenderState) => {
      disposeObject3D(terrainGroup);
      terrainGroup.clear();

      const theme = state.currentLevel.theme;
      if (currentTheme !== theme || !texPack) {
        if (texPack) texPack.dispose();
        texPack = createThemeTexturePack(theme, maxAniso);
        currentTheme = theme;

        const vis = WORLD_VISUALS[theme];
        scene.background = new THREE.Color(vis.bgHex);
      }

      const pack = texPack;
      const vis = WORLD_VISUALS[theme];

      // 1. Sculpted Diorama Plinth Skirt
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(13.6, 0.9, 13.6),
        new THREE.MeshStandardMaterial({ color: vis.wallMortar, roughness: 0.88 })
      );
      plinth.position.set(0, -0.5, 0);
      plinth.receiveShadow = true;
      terrainGroup.add(plinth);

      // 2. Shared Floor & Wall Materials
      const wallMats = [
        new THREE.MeshStandardMaterial({ map: pack.wallSide, roughness: 0.68 }),
        new THREE.MeshStandardMaterial({ map: pack.wallSide, roughness: 0.68 }),
        new THREE.MeshStandardMaterial({ map: pack.wallTop, roughness: 0.6 }),
        new THREE.MeshStandardMaterial({ map: pack.wallSide, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ map: pack.wallSide, roughness: 0.68 }),
        new THREE.MeshStandardMaterial({ map: pack.wallSide, roughness: 0.68 })
      ];
      const floorGeo = new THREE.BoxGeometry(1, 0.14, 1);
      const wallGeo = new THREE.BoxGeometry(1, 0.96, 1);
      const perimWallGeo = new THREE.BoxGeometry(1, 1.08, 1);
      // Cutaway lower south parapet so Row 10 is 100% unobstructed from the tilted 3D camera!
      const southParapetGeo = new THREE.BoxGeometry(1, 0.42, 1);
      const carpetGeo = new THREE.BoxGeometry(0.76, 0.03, 1);
      const goldEdgeGeo = new THREE.BoxGeometry(0.84, 0.02, 1);
      const wallEdgeGeo = new THREE.EdgesGeometry(wallGeo, 25);
      const perimWallEdgeGeo = new THREE.EdgesGeometry(perimWallGeo, 25);
      const southParapetEdgeGeo = new THREE.EdgesGeometry(southParapetGeo, 25);

      const floorMat = new THREE.MeshStandardMaterial({ map: pack.floor, roughness: 0.74 });
      const grassMat = new THREE.MeshStandardMaterial({ map: pack.grass, roughness: 0.78 });
      const sandMat = new THREE.MeshStandardMaterial({ map: pack.sand, roughness: 0.9 });
      const waterMat = new THREE.MeshPhysicalMaterial({
        map: pack.water,
        roughness: 0.1,
        metalness: 0.08,
        clearcoat: 0.95,
        clearcoatRoughness: 0.08
      });
      const lavaMat = new THREE.MeshStandardMaterial({
        map: pack.lava,
        emissive: 0xcc3a14,
        emissiveIntensity: 0.3,
        roughness: 0.4
      });
      const woodMat = new THREE.MeshStandardMaterial({ map: pack.wood, roughness: 0.64 });
      const arrowMat = new THREE.MeshStandardMaterial({ map: pack.arrow, roughness: 0.48, metalness: 0.28 });
      const carpetMat = new THREE.MeshStandardMaterial({ color: 0xd92647, roughness: 0.8 });
      const goldEdgeMat = new THREE.MeshStandardMaterial({ color: 0xf7c954, roughness: 0.3, metalness: 0.75 });

      // 3. Outer 13x13 Castle Perimeter Walls + Ornate Exit Door
      for (let c = -6; c <= 6; c++) {
        for (let r = -6; r <= 6; r++) {
          const isBorder = Math.abs(c) === 6 || Math.abs(r) === 6;
          if (!isBorder) continue;

          if (r === -6 && c === 0) {
            exitDoorMesh = createExitDoorModel(theme);
            exitDoorMesh.position.set(0, 0, -6);
            // Preserve gate open state when terrain rebuilds mid-room (e.g. after Special Power)
            if (state.chest.isCollected) {
              const { gateLeft, gateRight, portalGlow } = exitDoorMesh.userData as {
                gateLeft: THREE.Group;
                gateRight: THREE.Group;
                portalGlow: THREE.Mesh;
              };
              gateLeft.rotation.y = -Math.PI * 0.55;
              gateRight.rotation.y = Math.PI * 0.55;
              portalGlow.visible = true;
            }
            terrainGroup.add(exitDoorMesh);

            const threshold = new THREE.Mesh(floorGeo, floorMat);
            threshold.position.set(0, -0.07, -6);
            threshold.receiveShadow = true;
            terrainGroup.add(threshold);
          } else {
            const isSouthCutaway = r === 6 && Math.abs(c) < 6;
            const w = new THREE.Mesh(isSouthCutaway ? southParapetGeo : perimWallGeo, wallMats);
            w.position.set(c, isSouthCutaway ? 0.17 : 0.5, r);
            w.castShadow = true;
            w.receiveShadow = true;
            const wEdges = new THREE.LineSegments(isSouthCutaway ? southParapetEdgeGeo : perimWallEdgeGeo, INK_EDGE_MAT);
            wEdges.scale.setScalar(1.006);
            w.add(wEdges);
            terrainGroup.add(w);
          }
        }
      }

      // 4. Inner 11x11 Playfield Tiles
      for (let r = 0; r < 11; r++) {
        for (let c = 0; c < 11; c++) {
          const tile = state.grid[r][c];
          const wx = c - 5;
          const wz = r - 5;

          if (tile === 'WATER' || tile === 'LAVA') {
            const isLava = tile === 'LAVA' || theme === 'SUN_TEMPLE';
            const surf = new THREE.Mesh(floorGeo, isLava ? lavaMat : waterMat);
            surf.position.set(wx, -0.13, wz);
            surf.receiveShadow = true;
            terrainGroup.add(surf);
            continue;
          }

          if (tile === 'BRIDGE_H' || tile === 'BRIDGE_V') {
            const isLava = theme === 'SUN_TEMPLE';
            const waterUnder = new THREE.Mesh(floorGeo, isLava ? lavaMat : waterMat);
            waterUnder.position.set(wx, -0.16, wz);
            terrainGroup.add(waterUnder);

            const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.96), woodMat);
            bridge.position.set(wx, -0.01, wz);
            if (tile === 'BRIDGE_H') bridge.rotation.y = Math.PI / 2;
            bridge.receiveShadow = true;
            bridge.castShadow = true;
            addInkOutline(bridge, 0.018);
            addEdgeCreases(bridge, 24);
            terrainGroup.add(bridge);
            continue;
          }

          const baseMat = tile === 'GRASS' ? grassMat : tile === 'SAND' ? sandMat : floorMat;
          const base = new THREE.Mesh(floorGeo, baseMat);
          base.position.set(wx, tile === 'GRASS' ? -0.04 : -0.07, wz);
          base.receiveShadow = true;
          terrainGroup.add(base);

          // Royal Crimson & Gold Carpet Runner in World 5 center column (shared geometry/materials)
          if (theme === 'SHADOW_TOWER' && c === 5 && tile === 'EMPTY') {
            const carpet = new THREE.Mesh(carpetGeo, carpetMat);
            carpet.position.set(wx, 0.015, wz);
            carpet.receiveShadow = true;
            terrainGroup.add(carpet);

            const goldEdge = new THREE.Mesh(goldEdgeGeo, goldEdgeMat);
            goldEdge.position.set(wx, 0.01, wz);
            terrainGroup.add(goldEdge);
          }

          if (tile === 'WALL') {
            const wall = new THREE.Mesh(wallGeo, wallMats);
            wall.position.set(wx, 0.48, wz);
            wall.castShadow = true;
            wall.receiveShadow = true;
            const wallEdges = new THREE.LineSegments(wallEdgeGeo, INK_EDGE_MAT);
            wallEdges.scale.setScalar(1.006);
            wall.add(wallEdges);
            terrainGroup.add(wall);
          } else if (tile === 'TREE') {
            const tree = createTreeModel(theme);
            tree.position.set(wx, 0, wz);
            const s = 0.94 + ((c * 7 + r * 13) % 5) * 0.03;
            tree.scale.setScalar(s);
            terrainGroup.add(tree);
          } else if (tile === 'ROCK') {
            const rock = createRockModel(theme);
            rock.position.set(wx, 0, wz);
            rock.rotation.y = ((c * 11 + r * 7) % 6) * 1.05;
            terrainGroup.add(rock);
          } else if (tile.startsWith('ARROW_')) {
            const plate = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.86), arrowMat);
            plate.position.set(wx, 0.03, wz);
            if (tile === 'ARROW_RIGHT') plate.rotation.y = -Math.PI / 2;
            else if (tile === 'ARROW_DOWN') plate.rotation.y = Math.PI;
            else if (tile === 'ARROW_LEFT') plate.rotation.y = Math.PI / 2;
            plate.receiveShadow = true;
            addInkOutline(plate, 0.016);
            addEdgeCreases(plate, 24);
            terrainGroup.add(plate);
          }
        }
      }
    };

    const rebuildEntities = (state: LiveRenderState) => {
      disposeObject3D(dynamicGroup);
      dynamicGroup.clear();
      heartMeshes.clear();
      emeraldMeshes.clear();
      enemyMeshes.clear();

      if (!texPack) {
        texPack = createThemeTexturePack(state.currentLevel.theme, maxAniso);
        currentTheme = state.currentLevel.theme;
      }

      loloMesh = createLoloModel(heroSkinRef.current);
      builtSkin = heroSkinRef.current;
      loloYaw = DIR_TO_YAW[state.player.dir];
      loloMesh.position.set(state.player.renderX - 5, 0, state.player.renderY - 5);
      loloMesh.rotation.y = loloYaw;
      dynamicGroup.add(loloMesh);

      chestMesh = createChestModel();
      chestMesh.position.set(state.chest.x - 5, 0, state.chest.y - 5);
      dynamicGroup.add(chestMesh);

      state.hearts.forEach(h => {
        const hm = createHeartModel(h.shotsGranted > 0);
        hm.position.set(h.x - 5, 0, h.y - 5);
        dynamicGroup.add(hm);
        heartMeshes.set(h.id, hm);
      });

      state.emeralds.forEach(e => {
        const em = createEmeraldBlockModel(texPack!.wood);
        em.position.set(e.renderX - 5, 0, e.renderY - 5);
        dynamicGroup.add(em);
        emeraldMeshes.set(e.id, em);
      });

      state.enemies.forEach(en => {
        const cont = createEnemyContainer(en.type, texPack!.wood);
        cont.position.set(en.renderX - 5, 0, en.renderY - 5);
        cont.rotation.y = DIR_TO_YAW[en.dir];
        dynamicGroup.add(cont);
        enemyMeshes.set(en.id, cont);
      });

      prevPlayerDead = state.player.isDead;
      prevPlayerX = state.player.renderX;
      prevPlayerY = state.player.renderY;
    };

    // Initial Build
    const initState = liveRef.current;
    builtLevelId = initState.currentLevel.id;
    builtGridSig = initState.grid.map(r => r.join(',')).join('|');
    rebuildTerrain(initState);
    rebuildEntities(initState);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver for crisp responsive sizing
    const resizeObserver = new ResizeObserver(entries => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(200, Math.floor(entry.contentRect.width));
      const h = Math.max(200, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    // Continuous 60fps Game Loop with Software-WebGL fence pacing
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      if (contextLost) {
        if (!isSoftwareGl) frameId = requestAnimationFrame(tick);
        else frameId = window.setTimeout(tick, 120);
        return;
      }

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      const s = liveRef.current;

      // Detect Level Change, Entity Mismatch, Same-Room Restart, Grid Modification, or Hero Skin Change
      const gridSig = s.grid.map(r => r.join(',')).join('|');
      const entityMismatch =
        heartMeshes.size !== s.hearts.length ||
        emeraldMeshes.size !== s.emeralds.length ||
        enemyMeshes.size !== s.enemies.length;

      if (s.currentLevel.id !== builtLevelId || entityMismatch) {
        builtLevelId = s.currentLevel.id;
        builtGridSig = gridSig;
        rebuildTerrain(s);
        rebuildEntities(s);
      } else {
        const playerJumped =
          Math.abs(s.player.renderX - prevPlayerX) + Math.abs(s.player.renderY - prevPlayerY) > 1.6;
        const respawnedFromDeath = prevPlayerDead && !s.player.isDead;
        if (respawnedFromDeath || playerJumped) {
          loloYaw = DIR_TO_YAW[s.player.dir];
        }
        if (gridSig !== builtGridSig) {
          builtGridSig = gridSig;
          rebuildTerrain(s);
        }

        if (heroSkinRef.current !== builtSkin && loloMesh) {
          dynamicGroup.remove(loloMesh);
          disposeObject3D(loloMesh);
          loloMesh = createLoloModel(heroSkinRef.current);
          builtSkin = heroSkinRef.current;
          dynamicGroup.add(loloMesh);
        }
      }
      prevPlayerDead = s.player.isDead;
      prevPlayerX = s.player.renderX;
      prevPlayerY = s.player.renderY;

      // 1. Animate Flowing Water & Lava UV scrolling
      if (texPack) {
        texPack.water.offset.x = (t * 0.14) % 1;
        texPack.water.offset.y = Math.sin(t * 0.9) * 0.045;
        texPack.lava.offset.x = (t * 0.08) % 1;
        texPack.lava.offset.y = (t * 0.045) % 1;
      }

      // 2. Sync Lolo + Gentle Camera Sway
      if (loloMesh) {
        const lx = s.player.renderX - 5;
        const lz = s.player.renderY - 5;
        const playerTile =
          s.player.y >= 0 && s.player.y < 11 && s.player.x >= 0 && s.player.x < 11
            ? s.grid[s.player.y][s.player.x]
            : null;
        const onRaft = playerTile === 'WATER' || playerTile === 'LAVA';

        const baseY = onRaft ? 0.16 + Math.sin(t * 4) * 0.03 : 0;
        const bounce = s.player.isVictory
          ? Math.abs(Math.sin(t * 9)) * 0.55
          : s.player.isMoving
          ? Math.abs(Math.sin(s.player.moveProgress * Math.PI)) * 0.14
          : Math.sin(t * 3.5) * 0.025;

        loloMesh.position.set(lx, baseY + bounce, lz);

        const targetYaw = DIR_TO_YAW[s.player.dir];
        loloYaw = shortestAngleLerp(loloYaw, targetYaw, Math.min(1, dt * 18));
        loloMesh.rotation.y = loloYaw;
        loloMesh.rotation.z = s.player.isDead ? Math.PI * 0.55 : 0;

        const { leftBoot, rightBoot } = loloMesh.userData as { leftBoot?: THREE.Mesh; rightBoot?: THREE.Mesh };
        if (leftBoot && rightBoot) {
          const stride = s.player.isMoving ? Math.sin(t * 22) * 0.09 : 0;
          leftBoot.position.z = 0.06 + stride;
          rightBoot.position.z = 0.06 - stride;
        }

        const targetCamX = THREE.MathUtils.clamp(lx * 0.08, -0.35, 0.35);
        const targetCamZ = 10.6 + THREE.MathUtils.clamp(lz * 0.05, -0.22, 0.22);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 4.5, dt);
        camera.position.y = 19.8;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 4.5, dt);
        camera.lookAt(camera.position.x * 0.2, -0.25, 0.25);
      }

      // 5. Sync Hearts
      s.hearts.forEach(h => {
        const hm = heartMeshes.get(h.id);
        if (!hm) return;
        hm.visible = !h.collected;
        if (!h.collected) {
          const { heartMesh, magicRing } = hm.userData as {
            heartMesh?: THREE.Mesh;
            magicRing?: THREE.Mesh | null;
          };
          if (heartMesh) {
            heartMesh.rotation.y = t * 2.2 + h.x;
            heartMesh.position.y = 0.45 + Math.sin(t * 3.8 + h.x + h.y) * 0.08;
          }
          if (magicRing) {
            magicRing.rotation.z = t * 3.4;
          }
        }
      });

      // 6. Sync Emerald Push-Blocks
      s.emeralds.forEach(e => {
        const em = emeraldMeshes.get(e.id);
        if (em) em.position.set(e.renderX - 5, 0, e.renderY - 5);
      });

      // 7. Sync Treasure Chest & Exit Door
      if (chestMesh) {
        const { lidPivot, jewel } = chestMesh.userData as { lidPivot: THREE.Group; jewel: THREE.Mesh };
        const targetLid = s.chest.isOpen ? -Math.PI * 0.62 : 0;
        lidPivot.rotation.x = THREE.MathUtils.damp(lidPivot.rotation.x, targetLid, 8, dt);

        const showJewel = s.chest.isOpen && !s.chest.isCollected;
        jewel.visible = showJewel;
        if (showJewel) {
          jewel.rotation.y = t * 3.0;
          jewel.position.y = 0.8 + Math.sin(t * 4.5) * 0.1;
        }
      }

      if (exitDoorMesh) {
        const { gateLeft, gateRight, portalGlow } = exitDoorMesh.userData as {
          gateLeft: THREE.Group;
          gateRight: THREE.Group;
          portalGlow: THREE.Mesh;
        };
        const targetGate = s.chest.isCollected ? Math.PI * 0.55 : 0;
        gateLeft.rotation.y = THREE.MathUtils.damp(gateLeft.rotation.y, -targetGate, 7, dt);
        gateRight.rotation.y = THREE.MathUtils.damp(gateRight.rotation.y, targetGate, 7, dt);
        portalGlow.visible = s.chest.isCollected;
      }

      // 8. Sync Enemies
      s.enemies.forEach(en => {
        const cont = enemyMeshes.get(en.id);
        if (!cont) return;

        if (en.vanished || en.isFlownAway) {
          cont.visible = false;
          return;
        }
        cont.visible = true;

        const { bodyGroup, eggGroup, raftGroup } = cont.userData as {
          bodyGroup: THREE.Group;
          eggGroup: THREE.Group;
          raftGroup: THREE.Group;
        };

        const ex = en.renderX - 5;
        const ez = en.renderY - 5;

        if (en.isEgg && en.isInWater) {
          bodyGroup.visible = false;
          eggGroup.visible = false;
          raftGroup.visible = true;
          const bob = Math.sin(t * 4.5 + en.x) * 0.04;
          if (en.eggWobble && Math.sin(t * 22) < 0) raftGroup.visible = false;
          cont.position.set(ex, -0.05 + bob, ez);
          cont.rotation.set(0, 0, 0);
        } else if (en.isEgg) {
          bodyGroup.visible = false;
          raftGroup.visible = false;
          eggGroup.visible = true;
          const wob = en.eggWobble ? Math.sin(t * 28) * 0.16 : 0;
          cont.position.set(ex, 0, ez);
          cont.rotation.set(0, 0, wob);
        } else {
          bodyGroup.visible = true;
          eggGroup.visible = false;
          raftGroup.visible = false;

          let hoverY = 0;
          if (en.type === 'DON_MEDUSA') hoverY = Math.sin(t * 5) * 0.1;
          else if (en.type === 'LEEPER' && !en.isSleepingObstacle) hoverY = Math.abs(Math.sin(t * 6 + en.startX)) * 0.16;
          else if ((en.type === 'SKULL' || en.type === 'GOLG') && en.isAwake) hoverY = Math.sin(t * 10) * 0.04;

          cont.position.set(ex, hoverY, ez);
          cont.rotation.z = 0;

          if (en.type === 'ALMA') {
            const rollPivot = bodyGroup.userData.rollPivot as THREE.Group | undefined;
            if (en.isRolling) {
              cont.rotation.y = DIR_TO_YAW[en.dir];
              if (rollPivot) rollPivot.rotation.x = t * 14;
            } else {
              if (rollPivot) rollPivot.rotation.x = 0;
              cont.rotation.y = shortestAngleLerp(cont.rotation.y, DIR_TO_YAW[en.dir], Math.min(1, dt * 12));
            }
          } else {
            cont.rotation.y = shortestAngleLerp(cont.rotation.y, DIR_TO_YAW[en.dir], Math.min(1, dt * 12));
          }

          if (en.type === 'GOLG' && bodyGroup.userData.flameTip) {
            const ft = bodyGroup.userData.flameTip as THREE.Mesh;
            ft.visible = Boolean(en.isAwake);
            ft.scale.setScalar(en.isAwake ? 1 + Math.sin(t * 18) * 0.25 : 0.01);
          }

          if (en.type === 'SKULL' && bodyGroup.userData.socketMat) {
            const sm = bodyGroup.userData.socketMat as THREE.MeshStandardMaterial;
            sm.emissiveIntensity = en.isAwake ? 0.45 : 0.1;
          }

          if (en.type === 'LEEPER' && bodyGroup.userData.sleepRing) {
            const sr = bodyGroup.userData.sleepRing as THREE.Mesh;
            sr.visible = Boolean(en.isSleepingObstacle);
            bodyGroup.scale.y = en.isSleepingObstacle ? 0.72 : 1.0;
          }
        }
      });

      // 9. Sync Magic Shot
      if (s.magicShot && s.magicShot.active) {
        magicShotMesh.visible = true;
        magicShotMesh.position.set(s.magicShot.x - 5, 0.45, s.magicShot.y - 5);
        magicShotMesh.rotation.y = t * 14;
      } else {
        magicShotMesh.visible = false;
      }

      // 10. Sync Golg Fireballs
      for (let i = 0; i < fireballPool.length; i++) {
        const fbData = s.fireballs[i];
        const fbMesh = fireballPool[i];
        if (fbData && fbData.active) {
          fbMesh.visible = true;
          fbMesh.position.set(fbData.x - 5, 0.45, fbData.y - 5);
          fbMesh.scale.setScalar(1 + Math.sin(t * 24 + i) * 0.16);
        } else {
          fbMesh.visible = false;
        }
      }

      // 11. Sync Medusa Laser Beam
      if (s.laserBeam && s.laserBeam.active) {
        _vStart.set(s.laserBeam.startX - 5, 0.5, s.laserBeam.startY - 5);
        _vEnd.set(s.laserBeam.endX - 5, 0.5, s.laserBeam.endY - 5);
        _vDelta.subVectors(_vEnd, _vStart);
        const len = Math.max(0.1, _vDelta.length());
        _vMid.addVectors(_vStart, _vEnd).multiplyScalar(0.5);
        _vDelta.normalize();
        _quat.setFromUnitVectors(_vUp, _vDelta);

        laserGroup.visible = true;
        laserGroup.position.copy(_vMid);
        laserGroup.quaternion.copy(_quat);
        laserGroup.scale.set(1, len, 1);
      } else {
        laserGroup.visible = false;
      }

      // 12. Special Power Reticle
      reticleMesh.visible = false;
      if (s.player.powerAvailable && !s.player.powerUsed && s.player.powerType && !s.player.isDead && !s.player.isVictory) {
        const dx = s.player.dir === 'RIGHT' ? 1 : s.player.dir === 'LEFT' ? -1 : 0;
        const dy = s.player.dir === 'DOWN' ? 1 : s.player.dir === 'UP' ? -1 : 0;
        const tx = s.player.x + dx;
        const ty = s.player.y + dy;
        if (tx >= 0 && tx < 11 && ty >= 0 && ty < 11) {
          const tile = s.grid[ty][tx];
          const valid =
            (s.player.powerType === 'HAMMER' && tile === 'ROCK') ||
            (s.player.powerType === 'BRIDGE' && (tile === 'WATER' || tile === 'LAVA')) ||
            (s.player.powerType === 'ARROW_ROTATE' && tile.startsWith('ARROW_'));
          if (valid) {
            reticleMesh.visible = true;
            reticleMesh.position.set(tx - 5, tile === 'ROCK' ? 0.78 : 0.1, ty - 5);
            reticleMesh.scale.setScalar(0.95 + Math.sin(t * 8) * 0.1);
          }
        }
      }

      // 13. Onboarding guide marker
      const step = guideRef.current ? getNextStep(s) : null;
      if (step) {
        const key = `${step.kind}:${step.target.x},${step.target.y}:${s.player.x},${s.player.y}`;
        if (key !== guideKey) {
          guideKey = key;
          guideSince = performance.now();
        }
        const idle = (performance.now() - guideSince) / 1000 > ONBOARDING_NUDGE_SECONDS;
        const pulse = 0.5 + 0.5 * Math.sin(t * (idle ? 9 : 5));
        guideGroup.visible = true;
        guideGroup.position.set(step.target.x - 5, 0.15, step.target.y - 5);
        guideRing.scale.setScalar(0.95 + pulse * (idle ? 0.3 : 0.15));
        guideArrow.position.y = 0.95 + Math.sin(t * 6) * 0.12;
      } else {
        guideGroup.visible = false;
        guideKey = '';
      }

      // Standard Native Hardware MSAA Render
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      tick();
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost, false);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored, false);

      disposeObject3D(terrainGroup);
      disposeObject3D(dynamicGroup);
      disposeObject3D(magicShotMesh);
      disposeObject3D(laserGroup);
      fireballPool.forEach(disposeObject3D);
      reticleMesh.geometry.dispose();
      (reticleMesh.material as THREE.Material).dispose();
      if (texPack) texPack.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [liveRef]);

  return (
    <div
      className="relative inline-block rounded-2xl overflow-hidden shadow-2xl border-4 border-[#d78b4a]/80 bg-[#141b1b]"
      style={{
        width: 'min(92vw, 468px)',
        height: 'min(92vw, 468px)'
      }}
    >
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};

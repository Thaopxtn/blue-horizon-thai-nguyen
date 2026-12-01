import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { Language } from '../data';
import type { ThemeMode } from './Navbar';
import {
  applyThemeToGlassUniforms,
  createGlassMaterial,
  loadMergedCenteredGltf,
} from '../utils/glassShader';
import { FluidPushSolver } from '../utils/fluidPushPass';

interface WebGLStageProps {
  themeMode: ThemeMode;
  lang: Language;
}

const STICKER_URLS = Array.from(
  { length: 12 },
  (_, i) => `sticker_img/s_${String(i + 1).padStart(2, '0')}.png`
);

interface StickerParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  rot: number;
  rotSpeed: number;
  scale: number;
  windPhase: number;
  windAmp: number;
  isBurst: boolean;
}

export const WebGLStage: React.FC<WebGLStageProps> = ({ themeMode, lang }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<ThemeMode>(themeMode);
  themeRef.current = themeMode;
  const langRef = useRef<Language>(lang);
  langRef.current = lang;

  const glassMaterialsRef = useRef<THREE.ShaderMaterial[]>([]);
  const fluidSolverRef = useRef<FluidPushSolver | null>(null);
  const bgSceneRef = useRef<THREE.Scene | null>(null);
  const heroGroupEnRef = useRef<THREE.Group | null>(null);
  const heroGroupViRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const isDark = themeMode === 'night';
    glassMaterialsRef.current.forEach((mat) => {
      applyThemeToGlassUniforms(mat, isDark, '#64c3ff', '#8e9dc4');
    });
    fluidSolverRef.current?.setTheme(isDark);
    if (bgSceneRef.current) {
      bgSceneRef.current.background = new THREE.Color(isDark ? '#0b0e10' : '#f2efe6');
    }
  }, [themeMode]);

  useEffect(() => {
    if (heroGroupEnRef.current) heroGroupEnRef.current.visible = lang === 'en';
    if (heroGroupViRef.current) heroGroupViRef.current.visible = lang === 'vi';
  }, [lang]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(45, width / Math.max(height, 1), 0.1, 140);
    const updateCameraProjection = (w: number, h: number) => {
      const aspect = Math.max(w / Math.max(h, 1), 0.1);
      const hFov = w >= 1024 ? 60 : 42;
      const vFovRad = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(hFov) / 2) / aspect);
      camera.fov = THREE.MathUtils.radToDeg(vFovRad);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    updateCameraProjection(width, height);
    camera.position.set(0, 0, 25);

    const rtW = Math.max(1, Math.floor(width * Math.min(dpr, 1.5)));
    const rtH = Math.max(1, Math.floor(height * Math.min(dpr, 1.5)));
    const envTarget = new THREE.WebGLRenderTarget(rtW, rtH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });
    const sceneTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(width * dpr)),
      Math.max(1, Math.floor(height * dpr)),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
      }
    );

    const isDarkInit = themeRef.current === 'night';
    const bgScene = new THREE.Scene();
    bgScene.background = new THREE.Color(isDarkInit ? '#0b0e10' : '#f2efe6');
    bgSceneRef.current = bgScene;

    const glassScene = new THREE.Scene();

    // FluidPushSolver (exact 7-pass Navier-Stokes + #C0FE04 pixel pointer trail from cO/cI)
    const fluidSolver = new FluidPushSolver(isDarkInit);
    fluidSolver.setSize(width, height, dpr);
    fluidSolverRef.current = fluidSolver;

    // Subtle refraction glow orbs inside bgScene
    const orbCanvas = document.createElement('canvas');
    orbCanvas.width = 128;
    orbCanvas.height = 128;
    const oCtx = orbCanvas.getContext('2d')!;
    const oGrad = oCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
    oGrad.addColorStop(0, 'rgba(255,255,255,1)');
    oGrad.addColorStop(0.45, 'rgba(255,255,255,0.45)');
    oGrad.addColorStop(1, 'rgba(255,255,255,0)');
    oCtx.fillStyle = oGrad;
    oCtx.fillRect(0, 0, 128, 128);
    const orbTex = new THREE.CanvasTexture(orbCanvas);

    [
      { pos: [-8, 3.5, -9] as [number, number, number], scale: 12, color: '#009dff', opacity: 0.58 },
      { pos: [9, -1.5, -10] as [number, number, number], scale: 11, color: '#c0fe04', opacity: 0.44 },
      { pos: [0, 5.5, -12] as [number, number, number], scale: 14, color: '#64c3ff', opacity: 0.48 },
    ].forEach((o) => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: orbTex,
          color: o.color,
          transparent: true,
          opacity: o.opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.position.set(...o.pos);
      sp.scale.set(o.scale, o.scale, 1);
      bgScene.add(sp);
    });

    // 1. StickerParticleSystem (32 GPU-instanced falling + fountain burst stickers)
    const ambientCount = 12;
    const totalStickers = 32;
    const cols = 4;
    const rows = 3;
    const cellSize = 256;
    const atlasCanvas = document.createElement('canvas');
    atlasCanvas.width = cols * cellSize;
    atlasCanvas.height = rows * cellSize;
    const atlasCtx = atlasCanvas.getContext('2d')!;
    const atlasTexture = new THREE.CanvasTexture(atlasCanvas);
    atlasTexture.colorSpace = THREE.SRGBColorSpace;

    const stickerPlane = new THREE.PlaneGeometry(1, 1);
    const uvRects = new Float32Array(totalStickers * 4);
    const particles: StickerParticle[] = [];

    for (let i = 0; i < totalStickers; i++) {
      const sIdx = i % STICKER_URLS.length;
      const c = sIdx % cols;
      const r = Math.floor(sIdx / cols);
      uvRects[i * 4] = c / cols;
      uvRects[i * 4 + 1] = 1 - (r + 1) / rows;
      uvRects[i * 4 + 2] = 1 / cols;
      uvRects[i * 4 + 3] = 1 / rows;

      const isAmbient = i < ambientCount;
      particles.push({
        x: (Math.random() - 0.5) * (isMobile ? 16 : 32),
        y: isAmbient ? 20 - Math.random() * 40 : -999,
        z: -6 + (Math.random() - 0.5) * 4,
        vx: 0,
        vy: isAmbient ? -(1.4 + Math.random() * 1.1) : 0,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.8,
        scale: isMobile ? 1.25 : 1.6,
        windPhase: Math.random() * Math.PI * 2,
        windAmp: 0.35 + Math.random() * 1.7,
        isBurst: !isAmbient,
      });
    }
    stickerPlane.setAttribute('uvRect', new THREE.InstancedBufferAttribute(uvRects, 4));

    const stickerMat = new THREE.ShaderMaterial({
      uniforms: { map: { value: atlasTexture } },
      vertexShader: `
        attribute vec4 uvRect;
        varying vec2 vAtlasUv;
        void main() {
          vAtlasUv = uvRect.xy + uv * uvRect.zw;
          vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D map;
        varying vec2 vAtlasUv;
        void main() {
          vec4 color = texture2D(map, vAtlasUv);
          if (color.a < 0.02) discard;
          gl_FragColor = color;
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const stickerMesh = new THREE.InstancedMesh(stickerPlane, stickerMat, totalStickers);
    stickerMesh.frustumCulled = false;
    bgScene.add(stickerMesh);

    let disposed = false;
    STICKER_URLS.forEach((url, idx) => {
      const img = new Image();
      img.onload = () => {
        if (disposed) return;
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        atlasCtx.clearRect(c * cellSize, r * cellSize, cellSize, cellSize);
        const pad = 10;
        atlasCtx.drawImage(img, c * cellSize + pad, r * cellSize + pad, cellSize - pad * 2, cellSize - pad * 2);
        atlasTexture.needsUpdate = true;
      };
      img.src = url;
    });

    // 2. Bilingual 3D Glass Calligraphy ("thai nguyen" EN default / "xin chào" VI) + Cursor Star
    const glassMats: THREE.ShaderMaterial[] = [];
    let cursorPivot: THREE.Group | null = null;
    let cursorMesh: THREE.Mesh | null = null;
    const geometriesToDispose: THREE.BufferGeometry[] = [];

    const mountHeroModel = (url: string, visible: boolean, targetRef: React.MutableRefObject<THREE.Group | null>) => {
      void loadMergedCenteredGltf(url).then((res) => {
        if (disposed || !res) return;
        geometriesToDispose.push(res.geometry);
        const mat = createGlassMaterial({
          isDark: themeRef.current === 'night',
          tintA: '#64c3ff',
          tintB: '#8e9dc4',
          yRange: res.yRange,
          loop: 3,
        });
        mat.uniforms.uTexture.value = envTarget.texture;
        mat.uniforms.uScreenResolutionPx.value.set(width * dpr, height * dpr);
        glassMats.push(mat);
        glassMaterialsRef.current = glassMats;

        const mesh = new THREE.Mesh(res.geometry, mat);
        const s = isMobile ? 12.5 : 17.8;
        mesh.scale.set(s, s, s);

        const pivot = new THREE.Group();
        pivot.visible = visible;
        pivot.position.set(-0.1, isMobile ? 3.1 : 2.9, 2);
        pivot.rotation.set(0, THREE.MathUtils.degToRad(4), 0);
        pivot.add(mesh);

        targetRef.current = pivot;
        glassScene.add(pivot);
      });
    };

    mountHeroModel('model/thai_nguyen.gltf', langRef.current === 'en', heroGroupEnRef);
    mountHeroModel('model/hello.gltf', langRef.current === 'vi', heroGroupViRef);

    void loadMergedCenteredGltf('model/cursor.glb').then((res) => {
      if (disposed || !res) return;
      geometriesToDispose.push(res.geometry);
      const mat = createGlassMaterial({
        isDark: themeRef.current === 'night',
        tintA: '#009dff',
        tintB: '#64c3ff',
        yRange: res.yRange,
        loop: 3,
      });
      mat.uniforms.uTexture.value = envTarget.texture;
      mat.uniforms.uScreenResolutionPx.value.set(width * dpr, height * dpr);
      glassMats.push(mat);
      glassMaterialsRef.current = glassMats;

      const mesh = new THREE.Mesh(res.geometry, mat);
      const s = isMobile ? 0.11 : 0.14;
      mesh.scale.set(s, s, s);

      const pivot = new THREE.Group();
      pivot.position.set(isMobile ? 4.4 : 11.2, isMobile ? 1.0 : 0.8, -2);
      pivot.rotation.set(0, 0, THREE.MathUtils.degToRad(45));
      pivot.add(mesh);

      cursorMesh = mesh;
      cursorPivot = pivot;
      glassScene.add(pivot);
    });

    // Pointer tracking (FluidPush splats + Light sweep + Camera parallax + Sticker repel + Click Burst)
    const pointerUv = new THREE.Vector2(0.5, 0.5);
    const prevPointerUv = new THREE.Vector2(0.5, 0.5);
    let pointerInside = false;
    let deltaXNorm = 0;
    let deltaYNorm = 0;
    let burstCursor = ambientCount;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = 1.0 - (e.clientY - rect.top) / rect.height;
      const inside = nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1;
      if (inside) {
        if (pointerInside) {
          deltaXNorm = THREE.MathUtils.clamp((nx - prevPointerUv.x) * 1.4, -0.15, 0.15);
          deltaYNorm = THREE.MathUtils.clamp((ny - prevPointerUv.y) * 1.4, -0.15, 0.15);
        }
        prevPointerUv.set(nx, ny);
        pointerUv.set(nx, ny);
      }
      pointerInside = inside;
    };

    const onClick = (e: MouseEvent) => {
      if (prefersReduced) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, select, textarea')) return;

      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.height <= 0) return;
      const nyCss = (e.clientY - rect.top) / rect.height;
      if (nyCss < 0 || nyCss > 1) return;

      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -nyCss * 2 + 1;
      const worldX = nx * 12;
      const worldY = ny * 7.5;

      // Inject energetic fluid push wave on click
      deltaXNorm = (Math.random() - 0.5) * 0.18;
      deltaYNorm = 0.12;

      // Erupt 7 custom stickers with upward/outward arc + gravity
      for (let k = 0; k < 7; k++) {
        const idx = ambientCount + ((burstCursor - ambientCount + k) % (totalStickers - ambientCount));
        const p = particles[idx];
        const angle = (k / 7) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const speed = 3.2 + Math.random() * 4.5;
        p.isBurst = true;
        p.x = worldX + (Math.random() - 0.5) * 1.2;
        p.y = worldY + (Math.random() - 0.5) * 1.0;
        p.z = -3.5 + (Math.random() - 0.5) * 2.5;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed * 0.65 + 4.2;
        p.scale = (isMobile ? 1.25 : 1.55) * (0.85 + Math.random() * 0.35);
        p.rot = Math.random() * Math.PI * 2;
        p.rotSpeed = (Math.random() - 0.5) * 5.2;
      }
      burstCursor = ambientCount + ((burstCursor - ambientCount + 7) % (totalStickers - ambientCount));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const d = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(d);
      renderer.setSize(w, h);
      updateCameraProjection(w, h);
      envTarget.setSize(
        Math.max(1, Math.floor(w * Math.min(d, 1.5))),
        Math.max(1, Math.floor(h * Math.min(d, 1.5)))
      );
      sceneTarget.setSize(Math.max(1, Math.floor(w * d)), Math.max(1, Math.floor(h * d)));
      fluidSolver.setSize(w, h, d);
      glassMats.forEach((m) => m.uniforms.uScreenResolutionPx.value.set(w * d, h * d));
    };
    window.addEventListener('resize', onResize);

    const dummy = new THREE.Object3D();
    const camOffset = new THREE.Vector3();
    const camTarget = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      if (!isMobile && !prefersReduced) {
        fluidSolver.updatePointer(pointerUv, pointerInside, deltaXNorm, deltaYNorm, dt);
      }
      deltaXNorm *= 0.65;
      deltaYNorm *= 0.65;

      // Camera mouse parallax (exact cK parallaxStrength=1.4, parallaxRotate=0.12)
      if (!prefersReduced && !isMobile) {
        const px = (0.5 - pointerUv.x) * 2;
        const py = (0.5 - pointerUv.y) * 2;
        camTarget.set(px * 1.4, py * 1.4 * 0.6, 0);
        lookTarget.set(-camTarget.x * 0.12, -camTarget.y * 0.12, 0);
        camOffset.lerp(camTarget, pointerInside ? 0.14 : 0.05);
        camera.position.x = camOffset.x;
        camera.position.y = camOffset.y;
        camera.lookAt(lookTarget);
      }

      const scrollProgress = Math.min(Math.max(window.scrollY / Math.max(window.innerHeight, 1), 0), 1);

      [heroGroupEnRef.current, heroGroupViRef.current].forEach((grp) => {
        if (!grp) return;
        const floatY = prefersReduced ? 0 : 0.18 * Math.sin(1.2 * t) + 0.06 * Math.sin(0.6 * t);
        grp.position.y = (isMobile ? 3.1 : 2.9) + floatY + scrollProgress * 4.5;
        const targetRotY = THREE.MathUtils.degToRad(4 + scrollProgress * 86);
        grp.rotation.y = THREE.MathUtils.damp(grp.rotation.y, targetRotY, 6, dt);
      });

      if (cursorPivot && cursorMesh) {
        const floatY = prefersReduced ? 0 : 0.18 * Math.sin(1.2 * t + 1.2) + 0.06 * Math.sin(0.6 * t);
        cursorPivot.position.y = (isMobile ? 1.0 : 0.8) + floatY + scrollProgress * 4.5;
        cursorMesh.rotation.y = t * 0.8 + scrollProgress * Math.PI * 2;
      }

      const lx = (pointerUv.x - 0.5) * 16;
      const ly = (pointerUv.y - 0.5) * 11 + 4;
      glassMats.forEach((m) => m.uniforms.uLight.value.set(lx, ly, 0.5));

      // Sticker physics + gentle cursor aerodynamic push when cursor passes close
      const ptrWorldX = (pointerUv.x * 2 - 1) * 12;
      const ptrWorldY = (pointerUv.y * 2 - 1) * 7.5;

      for (let i = 0; i < totalStickers; i++) {
        const p = particles[i];
        if (p.y < -100) {
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          stickerMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
        if (!prefersReduced) {
          if (i < ambientCount) {
            if (pointerInside) {
              const dx = p.x - ptrWorldX;
              const dy = p.y - ptrWorldY;
              const distSq = dx * dx + dy * dy;
              if (distSq < 9.0 && distSq > 0.01) {
                const push = (1.0 - Math.sqrt(distSq) / 3.0) * 6.5 * dt;
                p.vx += (dx / Math.sqrt(distSq)) * push;
              }
            }
            p.vx *= 0.94;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rot += p.rotSpeed * dt;
            if (p.y < -22) {
              p.y = 22 + Math.random() * 6;
              p.x = (Math.random() - 0.5) * (isMobile ? 16 : 32);
              p.vx = 0;
            }
          } else {
            // Burst particle with gravity & drag
            p.vy -= 9.5 * dt;
            p.vx *= 0.985;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rot += p.rotSpeed * dt;
            if (p.y < -24) {
              p.y = -999;
            }
          }
        }
        const swayX = i < ambientCount ? Math.sin(t * 0.35 + p.windPhase) * p.windAmp : 0;
        dummy.position.set(p.x + swayX, p.y, p.z);
        dummy.rotation.set(0, 0, p.rot);
        dummy.scale.set(p.scale, p.scale, 1);
        dummy.updateMatrix();
        stickerMesh.setMatrixAt(i, dummy.matrix);
      }
      stickerMesh.instanceMatrix.needsUpdate = true;

      // Pass 1: Render stickers + background light orbs into envTarget for real glass refraction
      renderer.setRenderTarget(envTarget);
      renderer.clear();
      renderer.render(bgScene, camera);

      // Pass 2: Render complete bgScene + Chromatic Dispersion Glass Models into sceneTarget
      renderer.setRenderTarget(sceneTarget);
      renderer.clear();
      renderer.autoClear = false;
      renderer.render(bgScene, camera);
      renderer.render(glassScene, camera);
      renderer.autoClear = true;

      // Pass 3: FluidPushPass Navier-Stokes warp + #C0FE04 pointer dot trail -> Screen
      fluidSolver.render(renderer, sceneTarget.texture);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      envTarget.dispose();
      sceneTarget.dispose();
      fluidSolver.dispose();
      orbTex.dispose();
      atlasTexture.dispose();
      stickerPlane.dispose();
      stickerMat.dispose();
      geometriesToDispose.forEach((g) => g.dispose());
      glassMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="pointer-events-none h-full w-full" aria-hidden="true" />;
};

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { ThemeMode } from './Navbar';
import {
  applyThemeToGlassUniforms,
  createGlassMaterial,
  loadMergedCenteredGltf,
} from '../utils/glassShader';

interface WebGLStageProps {
  themeMode: ThemeMode;
}

const STICKER_URLS = Array.from(
  { length: 12 },
  (_, i) => `sticker_img/s_${String(i + 1).padStart(2, '0')}.png`
);

const DOT_MATRIX_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Cloned from s1 DotMatrixHalftoneOverlay + cI #C0FE04 pixel pointer dot trail
const DOT_MATRIX_FRAG = `
precision highp float;

varying vec2 vUv;

uniform vec3 uColor;
uniform float uOpacity;
uniform float uPixelSize;
uniform float uRadiusScale;
uniform vec2 uResolution;

uniform vec2 uTrail[14];
uniform float uTrailStrength[14];
uniform float uPointerPixelSize;
uniform vec3 uPointerColor;

float cellEquals(vec2 a, vec2 b) {
  vec2 d = abs(a - b);
  return 1.0 - step(0.5, max(d.x, d.y));
}

void main() {
  float a = clamp(uOpacity, 0.0, 1.0);
  vec2 safeRes = max(uResolution, vec2(1.0));

  vec2 normCell = max(vec2(uPixelSize) / safeRes, vec2(1e-6));
  vec2 cellUV = fract(vUv / normCell);
  float dist = distance(cellUV, vec2(0.5));
  float aa = max(fwidth(dist) * 1.5, 0.002);
  float dotMask = smoothstep(uRadiusScale * a, uRadiusScale * a - aa, dist);

  // Pixel pointer dot trail in #C0FE04 (cI shader)
  vec2 ptrCellSize = max(vec2(uPointerPixelSize) / safeRes, vec2(1e-6));
  vec2 ptrCellId = floor(vUv / ptrCellSize);
  vec2 ptrCellUV = fract(vUv / ptrCellSize);
  float highlight = 0.0;
  for (int i = 0; i < 14; i++) {
    vec2 targetCell = floor(uTrail[i] / ptrCellSize);
    float same = cellEquals(ptrCellId, targetCell);
    highlight = max(highlight, same * clamp(uTrailStrength[i], 0.0, 1.0));
  }
  float ptrDist = distance(ptrCellUV, vec2(0.5));
  float ptrAa = max(fwidth(ptrDist) * 1.5, 0.002);
  float ptrCircle = smoothstep(0.68, 0.68 - ptrAa, ptrDist) * highlight * 0.9;

  vec3 outRgb = mix(uColor, uPointerColor, ptrCircle);
  float outAlpha = max(dotMask * 0.24, ptrCircle);

  gl_FragColor = vec4(outRgb, outAlpha);
}
`;

interface StickerParticle {
  x: number;
  y: number;
  z: number;
  fallSpeed: number;
  rot: number;
  rotSpeed: number;
  scale: number;
  windPhase: number;
  windAmp: number;
  atlasIndex: number;
  active: boolean;
}

export const WebGLStage: React.FC<WebGLStageProps> = ({ themeMode }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<ThemeMode>(themeMode);
  themeRef.current = themeMode;

  const glassMaterialsRef = useRef<THREE.ShaderMaterial[]>([]);
  const overlayMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const bgSceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  useEffect(() => {
    const isDark = themeMode === 'night';
    glassMaterialsRef.current.forEach((mat) => {
      applyThemeToGlassUniforms(mat, isDark, '#64c3ff', '#8e9dc4');
    });
    if (overlayMatRef.current) {
      overlayMatRef.current.uniforms.uColor.value.set(isDark ? '#0F1111' : '#FBFAF4');
    }
    if (bgSceneRef.current) {
      bgSceneRef.current.background = new THREE.Color(isDark ? '#0b0e10' : '#f2efe6');
    }
  }, [themeMode]);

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
    rendererRef.current = renderer;

    // Camera matching cK from lethao bundle: horizontal FOV 60deg desktop / 38deg mobile, z=25
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 140);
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

    // Offscreen FBO target for true background refraction through hello.gltf & cursor.glb
    const rtWidth = Math.max(1, Math.floor(width * Math.min(dpr, 1.5)));
    const rtHeight = Math.max(1, Math.floor(height * Math.min(dpr, 1.5)));
    const envTarget = new THREE.WebGLRenderTarget(rtWidth, rtHeight, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });

    // Background scene (stickers + volumetric cyan/lime/horizon glows for glass refraction)
    const isDarkInit = themeRef.current === 'night';
    const bgScene = new THREE.Scene();
    bgScene.background = new THREE.Color(isDarkInit ? '#0b0e10' : '#f2efe6');
    bgSceneRef.current = bgScene;

    const glassScene = new THREE.Scene();
    const overlayScene = new THREE.Scene();
    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Subtle glowing light orbs inside bgScene so hello.gltf glass refracts vivid spectrum colors
    const orbGroup = new THREE.Group();
    const orbSpecs: Array<{ pos: [number, number, number]; scale: number; color: string; opacity: number }> = [
      { pos: [-8, 3, -9], scale: 11, color: '#009dff', opacity: 0.55 },
      { pos: [9, -2, -10], scale: 10, color: '#c0fe04', opacity: 0.42 },
      { pos: [0, 5, -12], scale: 13, color: '#64c3ff', opacity: 0.45 },
    ];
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

    orbSpecs.forEach((o) => {
      const mat = new THREE.SpriteMaterial({
        map: orbTex,
        color: o.color,
        transparent: true,
        opacity: o.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(...o.pos);
      sprite.scale.set(o.scale, o.scale, 1);
      orbGroup.add(sprite);
    });
    bgScene.add(orbGroup);

    // 1. StickerParticleSystem (InstancedMesh atlas packing all 12 real sticker_img/s_*.png!)
    const totalStickers = 24;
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
      // Canvas Y=0 is top, UV v=0 is bottom -> invert row
      const u = c / cols;
      const v = 1 - (r + 1) / rows;
      uvRects[i * 4] = u;
      uvRects[i * 4 + 1] = v;
      uvRects[i * 4 + 2] = 1 / cols;
      uvRects[i * 4 + 3] = 1 / rows;

      const isambient = i < 12;
      particles.push({
        x: (Math.random() - 0.5) * (isMobile ? 16 : 32),
        y: isambient ? 20 - Math.random() * 40 : -999,
        z: -6 + (Math.random() - 0.5) * 4,
        fallSpeed: 1.8 * (0.6 + Math.random() * 0.8),
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.6,
        scale: isMobile ? 1.15 : 1.45,
        windPhase: Math.random() * Math.PI * 2,
        windAmp: 0.3 + Math.random() * 1.8,
        atlasIndex: sIdx,
        active: isambient,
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
          if (color.a < 0.01) discard;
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
        const pad = 12;
        atlasCtx.drawImage(img, c * cellSize + pad, r * cellSize + pad, cellSize - pad * 2, cellSize - pad * 2);
        atlasTexture.needsUpdate = true;
      };
      img.src = url;
    });

    // 2. Load real 3D GLTF Typography ("hello.gltf" = "xin chào") + 3D Cursor Star ("cursor.glb")
    let helloMesh: THREE.Mesh | null = null;
    let helloPivot: THREE.Group | null = null;
    let cursorMesh: THREE.Mesh | null = null;
    let cursorPivot: THREE.Group | null = null;

    const glassMats: THREE.ShaderMaterial[] = [];

    void loadMergedCenteredGltf('model/hello.gltf').then((res) => {
      if (disposed || !res) return;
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
      const s = isMobile ? 12.5 : 17.5;
      mesh.scale.set(s, s, s);
      const pivot = new THREE.Group();
      pivot.position.set(-0.1, isMobile ? 3.1 : 2.9, 2);
      pivot.rotation.set(0, THREE.MathUtils.degToRad(4), 0);
      pivot.add(mesh);

      helloMesh = mesh;
      helloPivot = pivot;
      glassScene.add(pivot);
    });

    void loadMergedCenteredGltf('model/cursor.glb').then((res) => {
      if (disposed || !res) return;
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

    // 3. CRT Dot-Matrix Halftone + Pointer Dot Trail overlay (s1 + cI)
    const trail = Array.from({ length: 14 }, () => new THREE.Vector2(0.5, 0.5));
    const trailStrength = Array.from({ length: 14 }, () => 0);
    const lastCell = new THREE.Vector2(-1, -1);
    const pointerUv = new THREE.Vector2(0.5, 0.5);
    let pointerInside = false;

    const overlayMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(isDarkInit ? '#0F1111' : '#FBFAF4') },
        uOpacity: { value: 0.36 },
        uPixelSize: { value: 6.0 },
        uRadiusScale: { value: 0.72 },
        uResolution: { value: new THREE.Vector2(width, height) },
        uTrail: { value: trail },
        uTrailStrength: { value: trailStrength },
        uPointerPixelSize: { value: 16.0 },
        uPointerColor: { value: new THREE.Color('#c0fe04') },
      },
      vertexShader: DOT_MATRIX_VERT,
      fragmentShader: DOT_MATRIX_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    overlayMatRef.current = overlayMat;
    const overlayQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), overlayMat);
    overlayScene.add(overlayQuad);

    // Click burst handler (spawns real stickers from click point in 3D space)
    let burstCursor = 12;
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = 1.0 - (e.clientY - rect.top) / rect.height;
      pointerInside = nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1;
      pointerUv.set(THREE.MathUtils.clamp(nx, 0, 1), THREE.MathUtils.clamp(ny, 0, 1));
    };

    const onClick = (e: MouseEvent) => {
      if (prefersReduced) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      const worldX = nx * 12;
      const worldY = ny * 7;

      for (let k = 0; k < 5; k++) {
        const idx = 12 + ((burstCursor - 12 + k) % (totalStickers - 12));
        const p = particles[idx];
        p.active = true;
        p.x = worldX + (Math.random() - 0.5) * 4;
        p.y = worldY + (Math.random() - 0.5) * 3;
        p.z = -4 + (Math.random() - 0.5) * 3;
        p.fallSpeed = 2.6 + Math.random() * 1.4;
        p.scale = (isMobile ? 1.2 : 1.5) * (0.9 + Math.random() * 0.3);
        p.rot = Math.random() * Math.PI * 2;
      }
      burstCursor = 12 + ((burstCursor - 12 + 5) % (totalStickers - 12));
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
      overlayMat.uniforms.uResolution.value.set(w, h);
      glassMats.forEach((m) => m.uniforms.uScreenResolutionPx.value.set(w * d, h * d));
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    const dummy = new THREE.Object3D();
    const camOffset = new THREE.Vector3();
    const camTarget = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.06);
      lastTime = now;
      const t = now * 0.001;

      // Update pixel dot-matrix pointer trail (cI exact math)
      if (!isMobile && !prefersReduced) {
        const pw = Math.max(16 / Math.max(width, 1), 1e-6);
        const ph = Math.max(16 / Math.max(height, 1), 1e-6);
        for (let i = pointerInside ? 1 : 0; i < 14; i++) {
          trailStrength[i] = THREE.MathUtils.damp(trailStrength[i], 0, 2.5, dt);
        }
        if (pointerInside) {
          const cx = Math.floor(pointerUv.x / pw);
          const cy = Math.floor(pointerUv.y / ph);
          if (cx !== lastCell.x || cy !== lastCell.y) {
            for (let i = 13; i > 0; i--) {
              trail[i].copy(trail[i - 1]);
              trailStrength[i] = trailStrength[i - 1];
            }
            lastCell.set(cx, cy);
          }
          trail[0].copy(pointerUv);
          trailStrength[0] = 1;
        } else {
          lastCell.set(-1, -1);
        }
      }

      // Camera mouse parallax (exact cK parallaxStrength=1.4, parallaxRotate=0.12)
      if (!prefersReduced && !isMobile) {
        const px = (0.5 - pointerUv.x) * 2;
        const py = (0.5 - pointerUv.y) * 2;
        camTarget.set(px * 1.4, py * 1.4 * 0.6, 0);
        lookTarget.set(-camTarget.x * 0.12, -camTarget.y * 0.12, 0);
        camOffset.lerp(camTarget, pointerInside ? 0.12 : 0.05);
        camera.position.x = camOffset.x;
        camera.position.y = camOffset.y;
        camera.lookAt(lookTarget);
      }

      // Scroll sync for "xin chào" + cursor.glb
      const scrollProgress = Math.min(Math.max(window.scrollY / Math.max(window.innerHeight, 1), 0), 1);

      if (helloPivot && helloMesh) {
        const floatY = prefersReduced ? 0 : 0.18 * Math.sin(1.2 * t) + 0.06 * Math.sin(0.6 * t);
        helloPivot.position.y = (isMobile ? 3.1 : 2.9) + floatY + scrollProgress * 4.5;
        const targetRotY = THREE.MathUtils.degToRad(4 + scrollProgress * 86);
        helloPivot.rotation.y = THREE.MathUtils.damp(helloPivot.rotation.y, targetRotY, 6, dt);
      }

      if (cursorPivot && cursorMesh) {
        const floatY = prefersReduced ? 0 : 0.18 * Math.sin(1.2 * t + 1.2) + 0.06 * Math.sin(0.6 * t);
        cursorPivot.position.y = (isMobile ? 1.0 : 0.8) + floatY + scrollProgress * 4.5;
        cursorMesh.rotation.y = t * 0.8 + scrollProgress * Math.PI * 2;
      }

      // Dynamic light sweep across glass
      const lx = (pointerUv.x - 0.5) * 14;
      const ly = (pointerUv.y - 0.5) * 10 + 4;
      glassMats.forEach((m) => m.uniforms.uLight.value.set(lx, ly, 0.5));

      // Update sticker particle physics (windStrength: 1.8, windFrequency: 0.3, fallSpeed: 1.8)
      for (let i = 0; i < totalStickers; i++) {
        const p = particles[i];
        if (!p.active) {
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          stickerMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
        if (!prefersReduced) {
          p.y -= p.fallSpeed * dt;
          p.rot += p.rotSpeed * dt;
          if (p.y < -22) {
            if (i < 12) {
              p.y = 22 + Math.random() * 6;
              p.x = (Math.random() - 0.5) * (isMobile ? 16 : 32);
            } else {
              p.active = false;
            }
          }
        }
        const swayX = Math.sin(t * 0.3 + p.windPhase) * p.windAmp;
        dummy.position.set(p.x + swayX, p.y, p.z);
        dummy.rotation.set(0, 0, p.rot);
        dummy.scale.set(p.scale, p.scale, 1);
        dummy.updateMatrix();
        stickerMesh.setMatrixAt(i, dummy.matrix);
      }
      stickerMesh.instanceMatrix.needsUpdate = true;

      // Pass 1: Render stickers + background light orbs into envTarget for real refraction
      renderer.setRenderTarget(envTarget);
      renderer.clear();
      renderer.render(bgScene, camera);

      // Pass 2: Composite bgScene + 3D chromatic glass models + CRT dot matrix/pointer trail to screen
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.autoClear = false;
      renderer.render(bgScene, camera);
      renderer.render(glassScene, camera);
      renderer.render(overlayScene, orthoCam);
      renderer.autoClear = true;
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      envTarget.dispose();
      orbTex.dispose();
      atlasTexture.dispose();
      stickerPlane.dispose();
      stickerMat.dispose();
      overlayMat.dispose();
      glassMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="pointer-events-none h-full w-full" aria-hidden="true" />;
};

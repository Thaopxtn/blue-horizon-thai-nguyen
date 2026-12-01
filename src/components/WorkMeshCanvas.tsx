import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface WorkLayerEntry {
  key: string;
  imageUrl: string;
  hoverImageUrl: string;
  el: HTMLElement | null;
  hovered: boolean;
}

interface WorkMeshCanvasProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  layersRef: React.MutableRefObject<Map<string, WorkLayerEntry>>;
  layersVersion: number;
  paused?: boolean;
}

const WORK_VERTEX_SHADER = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Cloned directly from cE WorkMeshLayerHover shader in lethao bundle (4d3f3b68dbbde33a.js)
const WORK_FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D map;
uniform sampler2D mapHover;
uniform vec4 uRect;
uniform float uCurlStrength;
uniform float uPolarityPositive;
uniform float uLayerOpacity;
uniform float uHoverRevealProgress;
uniform float uDotPixelSize;
uniform vec2 uViewportPx;

varying vec2 vUv;

vec2 applyCurl(vec2 screenUv) {
  float centered = 2.0 * screenUv.y - 1.0;
  float profile = 1.0 - sqrt(max(0.0, 1.0 - centered * centered));
  float uvScale = 1.0 - profile * uCurlStrength;
  float distortedX = (screenUv.x - 0.5) * uvScale + 0.5;
  return vec2(distortedX, screenUv.y);
}

vec3 applyPolarity(vec3 rgb) {
  float t = clamp(uPolarityPositive, 0.0, 1.0);
  return mix(1.0 - rgb, rgb, t);
}

float hoverDotCoverage(vec2 screenUv) {
  float hoverProgress = clamp(uHoverRevealProgress, 0.0, 1.0);
  if (hoverProgress <= 0.0) return 0.0;

  vec2 viewportPx = max(uViewportPx, vec2(1.0));
  float dotPx = max(2.0, uDotPixelSize);
  vec2 cellSizeUv = vec2(dotPx) / viewportPx;
  vec2 safeCellSize = max(cellSizeUv, vec2(1.0 / 4096.0));

  float rectWidthPx = max(uRect.z * uViewportPx.x, 1.0);
  float rectHeightPx = max(uRect.w * uViewportPx.y, 1.0);
  float rectAspect = max(rectWidthPx / rectHeightPx, 1e-5);
  vec2 localUv = (screenUv - uRect.xy) / uRect.zw;
  vec2 centered = localUv * 2.0 - 1.0;
  centered.x *= rectAspect;
  float distToCenter = length(centered);

  float maxRadius = sqrt(1.0 + rectAspect * rectAspect);
  float revealBand = max(length(safeCellSize) * 18.0, 0.08);
  float revealRadius = hoverProgress * (maxRadius + revealBand);
  float grow = clamp((revealRadius - distToCenter) / revealBand, 0.0, 1.0);
  grow = smoothstep(0.0, 1.0, grow);

  vec2 cellUv = fract(screenUv / safeCellSize);
  vec2 cellFromCenter = abs(cellUv - vec2(0.5));
  float squareExtent = mix(0.0, 0.5, grow);
  float squareDist = max(cellFromCenter.x, cellFromCenter.y);
  float squareAa = max(fwidth(squareDist), 0.0001) * 1.5;
  if (squareExtent <= squareAa) return 0.0;
  if (grow >= 0.999) return 1.0;

  return 1.0 - smoothstep(
    squareExtent - squareAa,
    squareExtent + squareAa,
    squareDist
  );
}

float edgeAaMask(vec2 uv, vec2 aaRef) {
  vec2 edgeDist = min(uv, 1.0 - uv);
  float xClip = smoothstep(0.0, aaRef.x, edgeDist.x);
  float yClip = smoothstep(0.0, aaRef.y, edgeDist.y);
  return xClip * yClip;
}

void main() {
  vec2 distortedScreenUv = applyCurl(vUv);
  vec2 localUv = (distortedScreenUv - uRect.xy) / max(uRect.zw, vec2(1e-5));
  vec2 aa = max(fwidth(localUv), vec2(1e-5));

  float hoverCov = hoverDotCoverage(vUv);
  vec2 lu = clamp(localUv, 0.0, 1.0);
  vec4 baseColor = texture2D(map, lu);
  vec4 sourceColor = hoverCov < 0.001
    ? baseColor
    : mix(baseColor, texture2D(mapHover, lu), clamp(hoverCov, 0.0, 1.0));

  float inside = edgeAaMask(localUv, aa);
  float outA = sourceColor.a * inside * clamp(uLayerOpacity, 0.0, 1.0);
  if (outA < 0.001) discard;

  gl_FragColor = vec4(applyPolarity(sourceColor.rgb), outA);
}
`;

interface RuntimeLayer {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  texDefault: THREE.Texture | null;
  texHover: THREE.Texture | null;
  hoverT: number;
  polarityT: number;
  entry: WorkLayerEntry;
}

export const WorkMeshCanvas: React.FC<WorkMeshCanvasProps> = ({
  sectionRef,
  layersRef,
  layersVersion,
  paused = false,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const versionRef = useRef(layersVersion);
  versionRef.current = layersVersion;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const sharedGeo = new THREE.PlaneGeometry(2, 2);
    const loader = new THREE.TextureLoader();

    const textureCache = new Map<string, THREE.Texture>();
    const runtimes = new Map<string, RuntimeLayer>();
    let disposed = false;

    const getTexture = (url: string, onReady: (tex: THREE.Texture) => void) => {
      const existing = textureCache.get(url);
      if (existing) {
        onReady(existing);
        return;
      }
      loader.load(url, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        textureCache.set(url, tex);
        onReady(tex);
      });
    };

    const syncLayers = () => {
      const activeKeys = new Set<string>();
      layersRef.current.forEach((entry, key) => {
        activeKeys.add(key);
        const existing = runtimes.get(key);
        if (existing) {
          existing.entry = entry;
          return;
        }

        const mat = new THREE.ShaderMaterial({
          uniforms: {
            map: { value: null },
            mapHover: { value: null },
            uRect: { value: new THREE.Vector4(0, 0, 1, 1) },
            uCurlStrength: { value: 0 },
            uPolarityPositive: { value: 0 },
            uLayerOpacity: { value: 0 },
            uHoverRevealProgress: { value: 0 },
            uDotPixelSize: { value: 18 },
            uViewportPx: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
          },
          vertexShader: WORK_VERTEX_SHADER,
          fragmentShader: WORK_FRAGMENT_SHADER,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        });

        const mesh = new THREE.Mesh(sharedGeo, mat);
        mesh.frustumCulled = false;
        mesh.visible = false;
        scene.add(mesh);

        const rt: RuntimeLayer = {
          mesh,
          texDefault: null,
          texHover: null,
          hoverT: 0,
          polarityT: 0,
          entry,
        };
        runtimes.set(key, rt);

        getTexture(entry.imageUrl, (tex) => {
          rt.texDefault = tex;
          mat.uniforms.map.value = tex;
          if (!rt.texHover) mat.uniforms.mapHover.value = tex;
        });

        if (entry.hoverImageUrl && entry.hoverImageUrl !== entry.imageUrl) {
          getTexture(entry.hoverImageUrl, (tex) => {
            rt.texHover = tex;
            mat.uniforms.mapHover.value = tex;
          });
        }
      });

      runtimes.forEach((rt, key) => {
        if (!activeKeys.has(key)) {
          scene.remove(rt.mesh);
          rt.mesh.material.dispose();
          runtimes.delete(key);
        }
      });
    };

    syncLayers();

    let prevScrollY = window.scrollY;
    let smoothedCurl = 0;
    let lastTime = performance.now();
    let rafId = 0;
    let syncedVersion = versionRef.current;

    const onResize = () => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (syncedVersion !== versionRef.current) {
        syncedVersion = versionRef.current;
        syncLayers();
      }

      const sec = sectionRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dpr = renderer.getPixelRatio();
      if (pausedRef.current) {
        renderer.setScissorTest(false);
        renderer.clear();
        return;
      }
      let clipBottom = 0;
      let clipHeight = vh * dpr;
      if (sec) {
        const sRect = sec.getBoundingClientRect();
        if (sRect.bottom < 0 || sRect.top > vh) {
          renderer.setScissorTest(false);
          renderer.clear();
          return;
        }
        const topPx = Math.max(0, sRect.top);
        const botPx = Math.min(vh, sRect.bottom);
        const cssH = Math.max(0, botPx - topPx);
        if (cssH <= 1) {
          renderer.setScissorTest(false);
          renderer.clear();
          return;
        }
        clipBottom = Math.round((vh - botPx) * dpr);
        clipHeight = Math.round(cssH * dpr);
      }

      const dt = Math.max(1 / 240, Math.min((now - lastTime) / 1000, 0.1));
      lastTime = now;

      // Scroll-velocity barrel curl (exact formula from cE)
      const syNow = window.scrollY;
      const velocity = Math.abs(syNow - prevScrollY) / dt;
      prevScrollY = syNow;
      const velNorm = THREE.MathUtils.clamp(velocity / 900, 0, 1);
      const tau = velNorm > smoothedCurl ? 0.03 : 0.18;
      smoothedCurl += (velNorm - smoothedCurl) * (1 - Math.exp(-dt / tau));
      const curlStrength = 0.055 * smoothedCurl;

      let anyVisible = false;
      runtimes.forEach((rt) => {
        const { entry, mesh } = rt;
        const el = entry.el;
        if (!el || !rt.texDefault) {
          mesh.visible = false;
          return;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0 || rect.bottom < -100 || rect.top > vh + 100) {
          mesh.visible = false;
          rt.polarityT = 0;
          return;
        }

        mesh.visible = true;
        anyVisible = true;

        // Smooth halftone hover reveal (0.42s eased cosine curve from cE)
        const step = dt / 0.38;
        rt.hoverT = entry.hovered
          ? Math.min(1, rt.hoverT + step)
          : Math.max(0, rt.hoverT - step);

        // Inverted polarity entrance (0.7s ease-in-out cubic)
        rt.polarityT = Math.min(1, rt.polarityT + dt / 0.72);
        const p = rt.polarityT;
        const pEased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

        const u = mesh.material.uniforms;
        u.uViewportPx.value.set(vw, vh);
        u.uRect.value.set(
          rect.left / vw,
          1 - (rect.top + rect.height) / vh,
          rect.width / vw,
          rect.height / vh
        );
        u.uCurlStrength.value = curlStrength;
        u.uHoverRevealProgress.value = 0.5 - 0.5 * Math.cos(Math.PI * rt.hoverT);
        u.uPolarityPositive.value = pEased;
        u.uLayerOpacity.value = 1.0;
      });

      if (anyVisible) {
        renderer.setScissorTest(true);
        renderer.setScissor(0, clipBottom, Math.round(vw * dpr), clipHeight);
        renderer.clear();
        renderer.render(scene, camera);
        renderer.setScissorTest(false);
      } else {
        renderer.setScissorTest(false);
        renderer.clear();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      runtimes.forEach((rt) => rt.mesh.material.dispose());
      textureCache.forEach((tex) => tex.dispose());
      sharedGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [sectionRef, layersRef]);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    />
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { DestinationItem, Language } from '../data';

interface ThaiNguyenTerrain3DProps {
  items: DestinationItem[];
  focusedId: string;
  lang: Language;
  onSelectPin: (item: DestinationItem) => void;
}

const LAT_MIN = 21.46;
const LAT_MAX = 22.58;
const LNG_MIN = 105.46;
const LNG_MAX = 106.16;

// Maps geographic [lat, lng] to Three.js X/Z terrain coordinates
function geoToWorldXZ(lat: number, lng: number): [number, number] {
  const nx = (lng - LNG_MIN) / (LNG_MAX - LNG_MIN); // 0 (West) -> 1 (East)
  const nz = 1.0 - (lat - LAT_MIN) / (LAT_MAX - LAT_MIN); // 0 (North/Ba Be) -> 1 (South/Thai Nguyen)
  return [(nx - 0.5) * 10.5, (nz - 0.5) * 12.5];
}

// Procedural heightfield reflecting Thai Nguyen & Ba Be real topography
export function sampleThaiNguyenElevation(x: number, z: number): { elev: number; lakeMask: number } {
  const lng = (x / 10.5 + 0.5) * (LNG_MAX - LNG_MIN) + LNG_MIN;
  const lat = (0.5 - z / 12.5) * (LAT_MAX - LAT_MIN) + LAT_MIN;

  // 1. Tam Dao Western Ridge (~105.56E, 21.56N -> 21.82N)
  const dTamDao = Math.hypot((lng - 105.55) * 1.6, (lat - 21.66) * 0.85);
  const tamDaoPeak = Math.exp(-dTamDao * dTamDao * 18) * 1.55;

  // 2. Ban Ten & Vo Nhai Karst Highlands (East/NE: ~105.95E, 21.76N)
  const dVoNhai = Math.hypot((lng - 105.96) * 1.4, (lat - 21.78) * 1.2);
  const voNhaiMassif = Math.exp(-dVoNhai * dVoNhai * 12) * 1.75;

  // 3. Ba Be Karst Amphitheater in the North (~105.61E, 22.42N)
  const dBaBeRing = Math.hypot((lng - 105.61) * 1.8, (lat - 22.42) * 1.5);
  const baBeMountains =
    Math.exp(-Math.pow(dBaBeRing - 0.19, 2) * 55) * 1.45 +
    Math.exp(-Math.pow(Math.hypot((lng - 105.88) * 1.4, (lat - 22.28) * 1.1), 2) * 10) * 1.15;

  // 4. Rolling Midhills (ATK Dinh Hoa -> Duom -> Tan Cuong)
  const organicNoise =
    0.22 * Math.sin(x * 1.35 + z * 0.7) * Math.cos(z * 1.15 - x * 0.5) +
    0.12 * Math.sin(x * 2.9 - z * 2.4) +
    0.06 * Math.cos(x * 5.2 + z * 4.8);

  const hillsBase = Math.max(0.08, 0.28 + organicNoise);

  // 5. Lake Basins (Nui Coc Lake & Ba Be Lake carved smoothly flat)
  const dNuiCoc = Math.hypot((lng - 105.69) * 3.1, (lat - 21.58) * 3.0);
  const nuiCocBasin = Math.exp(-dNuiCoc * dNuiCoc * 40);

  const dBaBeLake = Math.hypot((lng - 105.615) * 3.6, (lat - 22.416) * 2.6);
  const baBeBasin = Math.exp(-dBaBeLake * dBaBeLake * 46);

  const lakeMask = Math.min(1, Math.max(nuiCocBasin, baBeBasin));
  const landElev = hillsBase + tamDaoPeak + voNhaiMassif + baBeMountains;
  const elev = landElev * (1.0 - lakeMask * 0.86) + 0.04 * lakeMask;

  return { elev, lakeMask };
}

const TERRAIN_VERT = `
attribute float aLake;
varying float vElev;
varying float vLake;
varying vec3 vNormalDir;
varying vec3 vWorldPos;

void main() {
  vElev = position.y;
  vLake = aLake;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vNormalDir = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const TERRAIN_FRAG = `
precision highp float;

uniform float uTime;
uniform float uDark;
uniform vec3 uColorLow;
uniform vec3 uColorMid;
uniform vec3 uColorPeak;
uniform vec3 uColorLake;
uniform vec3 uColorContour;

varying float vElev;
varying float vLake;
varying vec3 vNormalDir;
varying vec3 vWorldPos;

void main() {
  vec3 lightDir = normalize(vec3(0.65, 1.0, 0.45));
  float diff = clamp(dot(normalize(vNormalDir), lightDir) * 0.65 + 0.35, 0.0, 1.0);

  float hNorm = clamp((vElev - 0.1) / 1.9, 0.0, 1.0);
  vec3 land = mix(uColorLow, uColorMid, smoothstep(0.0, 0.48, hNorm));
  land = mix(land, uColorPeak, smoothstep(0.45, 1.0, hNorm));
  land *= (0.72 + 0.42 * diff);

  // Crisp anti-aliased topographic contour lines via fwidth()
  float contourFreq = 12.0;
  float contourVal = abs(fract(vElev * contourFreq - 0.5) - 0.5) / max(fwidth(vElev * contourFreq), 0.0001);
  float contourMask = (1.0 - clamp(contourVal, 0.0, 1.0)) * (1.0 - smoothstep(0.35, 0.75, vLake));
  land = mix(land, uColorContour, contourMask * (uDark > 0.5 ? 0.42 : 0.35));

  // Subtle lake shimmer
  float ripple = sin(vWorldPos.x * 5.0 + uTime * 1.4) * cos(vWorldPos.z * 5.0 - uTime * 1.1) * 0.06;
  vec3 lakeCol = uColorLake + vec3(0.08, 0.18, 0.22) * (0.5 + ripple);
  vec3 base = mix(land, lakeCol, smoothstep(0.28, 0.72, vLake));

  // Soft edge fade into diorama frame
  float edgeX = smoothstep(5.25, 4.5, abs(vWorldPos.x));
  float edgeZ = smoothstep(6.25, 5.4, abs(vWorldPos.z));
  float alpha = edgeX * edgeZ;
  if (alpha < 0.02) discard;

  gl_FragColor = vec4(base, alpha * 0.96);
}
`;

interface ProjectedPin {
  id: string;
  order: number;
  name: string;
  x: number;
  y: number;
  visible: boolean;
}

export const ThaiNguyenTerrain3D: React.FC<ThaiNguyenTerrain3DProps> = ({
  items,
  focusedId,
  lang,
  onSelectPin,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const focusedRef = useRef(focusedId);
  focusedRef.current = focusedId;
  const onSelectRef = useRef(onSelectPin);
  onSelectRef.current = onSelectPin;

  const [hoveredPin, setHoveredPin] = useState<DestinationItem | null>(null);
  const [projectedPins, setProjectedPins] = useState<ProjectedPin[]>([]);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const focusedItem = useMemo(
    () => items.find((d) => d.id === focusedId) ?? items[0],
    [items, focusedId]
  );

  // Smoothly gently steer camera target toward selected destination when user clicks outside canvas
  useEffect(() => {
    if (!focusedItem || !controlsRef.current) return;
    const [wx, wz] = geoToWorldXZ(focusedItem.coordinates[0], focusedItem.coordinates[1]);
    const { elev } = sampleThaiNguyenElevation(wx, wz);
    controlsRef.current.target.lerp(new THREE.Vector3(wx * 0.35, elev * 0.45, wz * 0.35), 0.35);
  }, [focusedItem]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 440;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 100);
    camera.position.set(7.2, 7.6, 8.6);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6.2;
    controls.maxDistance = 17.5;
    controls.minPolarAngle = 0.32;
    controls.maxPolarAngle = 1.28;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;
    controlsRef.current = controls;

    // 1. Build High-Res Sculpted Thai Nguyen Terrain Mesh
    const segX = 96;
    const segZ = 112;
    const geo = new THREE.PlaneGeometry(10.5, 12.5, segX, segZ);
    geo.rotateX(-Math.PI / 2);

    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const lakeAttr = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const { elev, lakeMask } = sampleThaiNguyenElevation(x, z);
      posAttr.setY(i, elev);
      lakeAttr[i] = lakeMask;
    }
    geo.setAttribute('aLake', new THREE.BufferAttribute(lakeAttr, 1));
    geo.computeVertexNormals();

    const isDarkNow = () => document.documentElement.classList.contains('dark');
    const getThemeUniformPalette = (dark: boolean) => ({
      low: new THREE.Color(dark ? '#11191d' : '#dfdcd2'),
      mid: new THREE.Color(dark ? '#183440' : '#bacfc8'),
      peak: new THREE.Color(dark ? '#64c3ff' : '#2a7b76'),
      lake: new THREE.Color(dark ? '#0088e8' : '#009dff'),
      contour: new THREE.Color(dark ? '#c0fe04' : '#0077bc'),
    });

    const initPal = getThemeUniformPalette(isDarkNow());
    const terrainMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDark: { value: isDarkNow() ? 1.0 : 0.0 },
        uColorLow: { value: initPal.low },
        uColorMid: { value: initPal.mid },
        uColorPeak: { value: initPal.peak },
        uColorLake: { value: initPal.lake },
        uColorContour: { value: initPal.contour },
      },
      vertexShader: TERRAIN_VERT,
      fragmentShader: TERRAIN_FRAG,
      transparent: true,
    });

    const terrainMesh = new THREE.Mesh(geo, terrainMat);
    scene.add(terrainMesh);

    // Subtle wireframe grid base underneath diorama
    const gridHelper = new THREE.GridHelper(13, 26, 0x009dff, 0x1c2529);
    gridHelper.position.y = -0.05;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.25;
    scene.add(gridHelper);

    // 2. Interactive 3D Landmark Beacons
    const markersGroup = new THREE.Group();
    scene.add(markersGroup);

    const sphereGeo = new THREE.SphereGeometry(0.14, 14, 14);
    const stemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.55, 6);
    const beaconEntries: Array<{
      item: DestinationItem;
      group: THREE.Group;
      hitMesh: THREE.Mesh;
      headMat: THREE.MeshBasicMaterial;
      stemMat: THREE.MeshBasicMaterial;
      basePos: THREE.Vector3;
    }> = [];

    const rebuildMarkers = () => {
      while (markersGroup.children.length > 0) {
        markersGroup.remove(markersGroup.children[0]);
      }
      beaconEntries.length = 0;

      itemsRef.current.forEach((item) => {
        const [wx, wz] = geoToWorldXZ(item.coordinates[0], item.coordinates[1]);
        const { elev } = sampleThaiNguyenElevation(wx, wz);

        const group = new THREE.Group();
        group.position.set(wx, elev, wz);

        const stemMat = new THREE.MeshBasicMaterial({ color: '#64c3ff', transparent: true, opacity: 0.7 });
        const stem = new THREE.Mesh(stemGeo, stemMat);
        stem.position.y = 0.275;
        group.add(stem);

        const headMat = new THREE.MeshBasicMaterial({ color: '#c0fe04' });
        const head = new THREE.Mesh(sphereGeo, headMat);
        head.position.y = 0.58;
        head.userData = { item };
        group.add(head);

        markersGroup.add(group);
        beaconEntries.push({
          item,
          group,
          hitMesh: head,
          headMat,
          stemMat,
          basePos: new THREE.Vector3(wx, elev + 0.65, wz),
        });
      });
    };

    rebuildMarkers();

    // Pause auto-rotate briefly while user drags
    let interactionPauseTimer = 0;
    const onControlStart = () => {
      controls.autoRotate = false;
      window.clearTimeout(interactionPauseTimer);
    };
    const onControlEnd = () => {
      window.clearTimeout(interactionPauseTimer);
      interactionPauseTimer = window.setTimeout(() => {
        controls.autoRotate = true;
      }, 3200);
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Raycaster hover & click on 3D markers
    const raycaster = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const pickMarker = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      ptr.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(ptr, camera);
      const hits = raycaster.intersectObjects(
        beaconEntries.map((b) => b.hitMesh),
        false
      );
      return (hits[0]?.object?.userData?.item as DestinationItem | undefined) ?? null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = pickMarker(e);
      setHoveredPin(hit);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) return;
      const hit = pickMarker(e);
      if (hit) {
        onSelectRef.current(hit);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Watch <html class="dark|light"> changes dynamically
    const classObserver = new MutationObserver(() => {
      const dark = isDarkNow();
      const pal = getThemeUniformPalette(dark);
      terrainMat.uniforms.uDark.value = dark ? 1.0 : 0.0;
      terrainMat.uniforms.uColorLow.value.copy(pal.low);
      terrainMat.uniforms.uColorMid.value.copy(pal.mid);
      terrainMat.uniforms.uColorPeak.value.copy(pal.peak);
      terrainMat.uniforms.uColorLake.value.copy(pal.lake);
      terrainMat.uniforms.uColorContour.value.copy(pal.contour);
    });
    classObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 440;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    const projVec = new THREE.Vector3();
    let frameCount = 0;
    let rafId = 0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const t = now * 0.001;
      terrainMat.uniforms.uTime.value = t;
      controls.update();

      const activeId = focusedRef.current;
      beaconEntries.forEach((b) => {
        const isFocused = b.item.id === activeId;
        const pulse = isFocused ? 1.45 + Math.sin(t * 4) * 0.2 : 0.92;
        b.hitMesh.scale.setScalar(pulse);
        b.headMat.color.set(isFocused ? '#C0FE04' : '#009DFF');
        b.stemMat.color.set(isFocused ? '#C0FE04' : '#64C3FF');
        b.stemMat.opacity = isFocused ? 1.0 : 0.55;
      });

      renderer.render(scene, camera);

      // Throttle HTML label projection to every 2nd frame for zero overhead
      frameCount++;
      if (frameCount % 2 === 0 && container) {
        const cw = container.clientWidth || 720;
        const ch = container.clientHeight || 440;
        const nextPins: ProjectedPin[] = beaconEntries.map((b) => {
          projVec.copy(b.basePos).project(camera);
          const x = (projVec.x * 0.5 + 0.5) * cw;
          const y = (-projVec.y * 0.5 + 0.5) * ch;
          const inFront = projVec.z < 1.0 && x > 14 && x < cw - 14 && y > 14 && y < ch - 14;
          return {
            id: b.item.id,
            order: b.item.order,
            name: b.item.name,
            x,
            y,
            visible: inFront,
          };
        });
        setProjectedPins(nextPins);
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(interactionPauseTimer);
      window.removeEventListener('resize', onResize);
      classObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      geo.dispose();
      terrainMat.dispose();
      sphereGeo.dispose();
      stemGeo.dispose();
      beaconEntries.forEach((b) => {
        b.headMat.dispose();
        b.stemMat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [items]);

  const activeHoverOrFocused = hoveredPin ?? focusedItem;

  return (
    <div className="relative h-[380px] w-full select-none overflow-hidden sm:h-[460px]">
      <div ref={mountRef} className="h-full w-full" />

      {/* Projected crisp numbered pin buttons synced to 3D terrain */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {projectedPins.map((p) => {
          if (!p.visible) return null;
          const active = p.id === focusedId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                const found = items.find((it) => it.id === p.id);
                if (found) onSelectPin(found);
              }}
              style={{ transform: `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -100%)` }}
              className={`pointer-events-auto absolute left-0 top-0 cursor-pointer rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                active
                  ? 'z-20 bg-[#C0FE04] text-[#0F1111] shadow-lg ring-2 ring-[#C0FE04]/40'
                  : 'z-10 border border-line bg-card/85 text-l1 backdrop-blur-sm hover:border-[#C0FE04] hover:text-[#C0FE04]'
              }`}
              title={p.name}
            >
              {String(p.order).padStart(2, '0')}
            </button>
          );
        })}
      </div>

      {/* Bottom HUD telemetry overlay */}
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-line bg-card/85 px-3 py-1.5 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-[#C0FE04]" />
          <span className="font-mono-2 text-[10px] uppercase tracking-wider text-l1">
            {activeHoverOrFocused
              ? `#${String(activeHoverOrFocused.order).padStart(2, '0')} · ${activeHoverOrFocused.name}`
              : 'THAI NGUYEN RELIEF'}
          </span>
        </div>

        <div className="hidden rounded-full border border-line bg-card/85 px-3 py-1 font-mono-2 text-[10px] uppercase tracking-wider text-l2 backdrop-blur-md sm:block">
          {lang === 'en' ? 'DRAG TO ORBIT · SCROLL TO ZOOM · CLICK PIN' : 'KÉO ĐỂ XOAY 360° · CUỘN ZOOM · CHỌN ĐIỂM'}
        </div>
      </div>
    </div>
  );
};

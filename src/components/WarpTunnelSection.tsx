import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Language } from '../data';
import { loadMergedCenteredGltf } from '../utils/glassShader';

interface WarpTunnelSectionProps {
  lang: Language;
}

// Cloned from WarpSpeedTunnelShader.js
const WARP_VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const WARP_FRAGMENT_SHADER = `
precision highp float;

uniform float uTime;
uniform float uSpeed;
uniform float uIntensity;
uniform vec2 uResolution;

varying vec2 vUv;

float hash(float n) {
  return fract(sin(n) * 43758.5453123);
}

void main() {
  vec2 centered = (vUv - 0.5) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  float angle = atan(centered.y, centered.x);
  float dist = length(centered);

  float numRays = 64.0;
  float rayId = floor((angle / 6.2831853 + 0.5) * numRays);
  float rayAngle = fract((angle / 6.2831853 + 0.5) * numRays) - 0.5;

  float rayRand = hash(rayId * 13.37);
  float raySpeed = 0.7 + rayRand * 1.4;
  float progress = fract(uTime * uSpeed * raySpeed + rayRand * 10.0);

  float thickness = smoothstep(0.32, 0.0, abs(rayAngle));
  float radialMask = smoothstep(progress - 0.38, progress, dist) *
                     (1.0 - smoothstep(progress, progress + 0.05, dist));

  float flare = thickness * radialMask * smoothstep(0.04, 0.55, dist);

  vec3 colorCyan = vec3(0.0, 0.95, 1.0);
  vec3 colorViolet = vec3(0.75, 0.2, 1.0);
  vec3 rayColor = mix(colorCyan, colorViolet, rayRand);

  float alpha = flare * uIntensity * 0.85;
  gl_FragColor = vec4(rayColor * flare * uIntensity, clamp(alpha, 0.0, 0.92));
}
`;

// Cloned from cx cursor hyperspace stripe fragment shader in 4d3f3b68dbbde33a.js
const CURSOR_STRIPE_VERT = `
varying vec3 vWorldNormal;
varying vec3 vEyeVector;
void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
  vWorldNormal = normalize(modelMatrix * vec4(normal, 0.0)).xyz;
  vEyeVector = normalize(worldPos.xyz - cameraPosition);
}
`;

const CURSOR_STRIPE_FRAG = `
precision highp float;

uniform vec3 iResolution;
uniform float iTime;
uniform vec3 uAccentColor;
uniform vec3 uStripeColorA;
uniform vec3 uStripeColorB;
uniform float uStripeReveal;
uniform float uOpacity;
uniform vec3 uLight;

varying vec3 vWorldNormal;
varying vec3 vEyeVector;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 R = max(iResolution.xy, vec2(1.0));
  vec2 u = (gl_FragCoord.xy * 2.0 - R) / min(R.x, R.y);
  vec2 polar = vec2(atan(u.y, u.x) / 3.0, length(u));
  float cellDensity = 80.0;
  float angleCoord = (6.0 - polar.x) * cellDensity;
  float angleId = floor(angleCoord) + 0.5;
  float angleCell = abs(fract(angleCoord) - 0.5);
  float radialCoord = (6.0 - polar.y) * cellDensity;

  float phaseBase = (radialCoord * 0.02 + angleId * 0.4) * fract(angleId * 0.61);
  vec4 spark = max(1.0 - fract(vec4(7.0, 6.0, 4.0, 0.0) * 0.02 + phaseBase + iTime * 2.2) * 1.4, 0.0);
  float channelMix = max(max(spark.r, spark.g), spark.b);
  float star = smoothstep(0.1, 0.16, channelMix) * (1.0 - smoothstep(0.11, 0.17, angleCell));

  float blend = hash21(vec2(angleId, 19.713));
  vec3 stripes = mix(uStripeColorA, uStripeColorB, blend) * star * 1.8;

  vec3 normal = normalize(vWorldNormal);
  if (!gl_FrontFacing) normal = -normal;
  vec3 eyeDir = normalize(vEyeVector);
  vec3 lightDir = normalize(-uLight);
  float spec = pow(abs(dot(normal, normalize(eyeDir + lightDir))), 90.0);
  float fresnel = pow(1.0 - abs(dot(eyeDir, normal)), 3.0);

  vec3 rgb = mix(uAccentColor, vec3(0.02), uStripeReveal * 0.85) + stripes + spec * 0.9 + fresnel * 0.45 * uStripeColorB;
  gl_FragColor = vec4(rgb, uOpacity);
}
`;

const StaggerPhrase: React.FC<{ lines: string[]; active: boolean; highlightIndex?: number }> = ({
  lines,
  active,
  highlightIndex,
}) => {
  return (
    <div className="space-y-1 text-center">
      {lines.map((line, lIdx) => (
        <div
          key={line}
          className={`font-wdth-120 text-[9vw] font-medium leading-[0.98] tracking-tight sm:text-[6.2vw] lg:text-[4.6vw] ${
            highlightIndex === lIdx ? 'text-[#C0FE04]' : 'text-white'
          }`}
        >
          {Array.from(line).map((ch, idx) => {
            const delayMs = ((idx * 37 + lIdx * 5) % 14) * 32;
            return (
              <span
                key={`${line}-${idx}`}
                className="hsst-char"
                style={{
                  minWidth: ch === ' ' ? '0.28em' : undefined,
                  opacity: active ? 1 : 0,
                  animationName: active ? 'hsstFadeIn' : 'hsstFadeOut',
                  animationDuration: '0.24s',
                  animationDelay: `${delayMs}ms`,
                  animationTimingFunction: 'linear',
                  animationFillMode: 'forwards',
                }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const WarpTunnelSection: React.FC<WarpTunnelSectionProps> = ({ lang }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / total));
      progressRef.current = p;
      if (p < 0.25) setBeat(0);
      else if (p < 0.52) setBeat(1);
      else if (p < 0.78) setBeat(2);
      else setBeat(3);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const container = canvasWrapRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const tunnelScene = new THREE.Scene();
    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const warpMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: 1.0 },
        uIntensity: { value: 1.0 },
        uResolution: { value: new THREE.Vector2(width, height) },
      },
      vertexShader: WARP_VERTEX_SHADER,
      fragmentShader: WARP_FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const warpPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), warpMat);
    tunnelScene.add(warpPlane);

    // 3D Striped Hyperspace Cursor Star (cursor.glb from cx component)
    const starScene = new THREE.Scene();
    const starCam = new THREE.PerspectiveCamera(45, width / Math.max(height, 1), 0.1, 100);
    starCam.position.z = 16;

    const cursorStripeMat = new THREE.ShaderMaterial({
      uniforms: {
        iResolution: { value: new THREE.Vector3(width * dpr, height * dpr, 1) },
        iTime: { value: 0 },
        uAccentColor: { value: new THREE.Color('#009dff') },
        uStripeColorA: { value: new THREE.Color('#00f2ff') },
        uStripeColorB: { value: new THREE.Color('#c0fe04') },
        uStripeReveal: { value: 0.9 },
        uOpacity: { value: 0.92 },
        uLight: { value: new THREE.Vector3(4, 9, 2) },
      },
      vertexShader: CURSOR_STRIPE_VERT,
      fragmentShader: CURSOR_STRIPE_FRAG,
      transparent: true,
      side: THREE.DoubleSide,
    });

    let starMesh: THREE.Mesh | null = null;
    let disposed = false;

    void loadMergedCenteredGltf('model/cursor.glb').then((res) => {
      if (disposed || !res) return;
      starMesh = new THREE.Mesh(res.geometry, cursorStripeMat);
      starMesh.position.set(0, 0, -2);
      starMesh.scale.set(0.45, 0.45, 0.45);
      starScene.add(starMesh);
    });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const d = Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(d);
      renderer.setSize(w, h);
      warpMat.uniforms.uResolution.value.set(w, h);
      cursorStripeMat.uniforms.iResolution.value.set(w * d, h * d, 1);
      starCam.aspect = w / Math.max(h, 1);
      starCam.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    let lastY = window.scrollY;
    let smoothedSpeed = 1.0;
    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.06);
      lastTime = now;

      const curY = window.scrollY;
      const deltaY = Math.abs(curY - lastY);
      lastY = curY;
      const targetSpeed = prefersReduced ? 0.25 : 0.75 + Math.min(deltaY * 0.04, 2.2);
      smoothedSpeed += (targetSpeed - smoothedSpeed) * 0.1;

      warpMat.uniforms.uTime.value = now * 0.001;
      warpMat.uniforms.uSpeed.value = smoothedSpeed;
      cursorStripeMat.uniforms.iTime.value = now * 0.001;

      if (starMesh) {
        const p = progressRef.current;
        const targetScale = 0.28 + Math.sin(p * Math.PI) * 0.78;
        const curScale = THREE.MathUtils.damp(starMesh.scale.x, targetScale, 8, dt);
        starMesh.scale.set(curScale, curScale, curScale);
        starMesh.rotation.y = p * Math.PI * 2 + now * 0.0005;
        starMesh.rotation.z = THREE.MathUtils.degToRad(45) + p * Math.PI * 0.5;
      }

      renderer.clear();
      renderer.autoClear = false;
      renderer.render(tunnelScene, orthoCam);
      renderer.render(starScene, starCam);
      renderer.autoClear = true;
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      warpPlane.geometry.dispose();
      warpMat.dispose();
      cursorStripeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const stages = [
    lang === 'en' ? ['Curating', 'with', 'passion'] : ['Sáng tạo', 'với', 'đam mê'],
    lang === 'en' ? ['Rooted in', 'Thai Nguyen', 'heritage'] : ['Tận tâm', 'trong từng', 'hành trình'],
    lang === 'en' ? ['DISCOVER', 'HORIZONS'] : ['VẠN SỰ', 'NHƯ Ý'],
    lang === 'en' ? ['EXPLORE', 'A BRIGHTER', 'TOMORROW'] : ['CHẠM TỚI', 'CHÂN TRỜI', 'XANH'],
  ];

  return (
    <section
      id="hyper-space"
      ref={sectionRef}
      className="relative h-[220vh] bg-[#0F1111] text-white"
    >
      <div className="sticky top-0 flex h-dvh w-full flex-col items-center justify-center overflow-hidden px-4">
        {/* Exact WarpSpeedShader + 3D Cursor Star */}
        <div ref={canvasWrapRef} className="pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

        {/* Subtle Dark Radial Scrim */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(15,17,17,0.18) 0%, rgba(15,17,17,0.72) 70%, #0F1111 100%)',
          }}
        />

        {/* Rotating Orbital Ellipse Wireframes (matching lethao hyper-space) */}
        <svg
          className="rt-rotate-infinite pointer-events-none absolute h-[420px] w-[420px] opacity-28 sm:h-[580px] sm:w-[580px]"
          viewBox="0 0 400 400"
          fill="none"
          aria-hidden="true"
        >
          <ellipse cx="200" cy="200" rx="185" ry="62" stroke="#00f2ff" strokeWidth="1" strokeDasharray="5 7" />
          <ellipse cx="200" cy="200" rx="62" ry="185" stroke="#c0fe04" strokeWidth="1" strokeDasharray="3 8" />
          <circle cx="200" cy="200" r="142" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        </svg>

        <div className="relative z-10 flex max-w-5xl flex-col items-center">
          <span className="mb-8 rounded-full border border-[#C0FE04]/40 bg-[#0F1111]/75 px-4 py-1.5 font-mono-2 text-[10px] uppercase tracking-[0.26em] text-[#C0FE04] backdrop-blur-md">
            {lang === 'en'
              ? `WARP CORRIDOR · HANOI → THAI NGUYEN · 0${beat + 1} / 04`
              : `HÀNH LANG TỐC ĐỘ · HÀ NỘI → THÁI NGUYÊN · 0${beat + 1} / 04`}
          </span>

          <div className="min-h-[210px] flex items-center justify-center sm:min-h-[260px]">
            <StaggerPhrase
              key={beat}
              lines={stages[beat]}
              active
              highlightIndex={beat >= 2 ? 0 : 1}
            />
          </div>

          <p className="mt-8 max-w-xl text-center text-sm text-white/75 sm:text-base">
            {lang === 'en'
              ? 'From Hanoi’s Red River Delta to mist-draped Tan Cuong tea ridges, Lake Nui Coc, and Ba Be limestone mirrors in just 90 minutes.'
              : 'Từ đồng bằng sông Hồng đến những đồi chè Tân Cương, Hồ Núi Cốc và mặt gương Ba Bể chỉ trong 90 phút di chuyển.'}
          </p>

          <div className="mt-7 flex items-center gap-2.5">
            {stages.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  beat === idx ? 'w-10 bg-[#C0FE04]' : 'w-2.5 bg-white/25'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createGlassMaterial, loadMergedCenteredGltf } from '../utils/glassShader';

interface FooterCntStageProps {
  isDark?: boolean;
}

export const FooterCntStage: React.FC<FooterCntStageProps> = ({ isDark = true }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const width = host.clientWidth || 800;
    const height = host.clientHeight || 360;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 100);
    camera.position.set(0, 0, 22);

    const envTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(width * dpr)),
      Math.max(1, Math.floor(height * dpr))
    );

    const bgScene = new THREE.Scene();
    bgScene.background = new THREE.Color(isDark ? '#0b0e10' : '#efede7');

    // Subtle refraction glow backdrop for "Vạn sự như ý" calligraphy sculpture
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 128;
    glowCanvas.height = 128;
    const gCtx = glowCanvas.getContext('2d')!;
    const grad = gCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.4)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, 128, 128);
    const glowTex = new THREE.CanvasTexture(glowCanvas);

    [
      { x: -6, y: 2, s: 12, c: '#009dff', o: 0.65 },
      { x: 6, y: -2, s: 11, c: '#c0fe04', o: 0.45 },
    ].forEach((orb) => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: orb.c,
          transparent: true,
          opacity: orb.o,
          blending: THREE.AdditiveBlending,
        })
      );
      sp.position.set(orb.x, orb.y, -8);
      sp.scale.set(orb.s, orb.s, 1);
      bgScene.add(sp);
    });

    const glassScene = new THREE.Scene();
    let cntMesh: THREE.Mesh | null = null;
    let cntMat: THREE.ShaderMaterial | null = null;
    let disposed = false;

    void loadMergedCenteredGltf('model/cnt.gltf').then((res) => {
      if (disposed || !res) return;
      const mat = createGlassMaterial({
        isDark,
        tintA: '#FFFFFF',
        tintB: '#009dff',
        yRange: res.yRange,
        loop: 3,
      });
      mat.uniforms.uTexture.value = envTarget.texture;
      mat.uniforms.uScreenResolutionPx.value.set(width * dpr, height * dpr);
      cntMat = mat;

      const mesh = new THREE.Mesh(res.geometry, mat);
      const scale = width < 640 ? 13 : 18;
      mesh.scale.set(scale, scale, scale);
      cntMesh = mesh;
      glassScene.add(mesh);
    });

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 800;
      const h = host.clientHeight || 360;
      const d = Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(d);
      renderer.setSize(w, h);
      envTarget.setSize(Math.max(1, Math.floor(w * d)), Math.max(1, Math.floor(h * d)));
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      cntMat?.uniforms.uScreenResolutionPx.value.set(w * d, h * d);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      const t = now * 0.001;
      if (cntMesh && !prefersReduced) {
        cntMesh.rotation.y = Math.sin(t * 0.55) * 0.32;
        cntMesh.rotation.x = Math.cos(t * 0.4) * 0.08;
        cntMesh.position.y = Math.sin(t * 1.1) * 0.25;
      }
      if (cntMat) {
        cntMat.uniforms.uLight.value.set(Math.sin(t * 0.8) * 6, 4 + Math.cos(t * 0.6) * 3, 1.5);
      }
      renderer.setRenderTarget(envTarget);
      renderer.clear();
      renderer.render(bgScene, camera);

      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.autoClear = false;
      renderer.render(bgScene, camera);
      renderer.render(glassScene, camera);
      renderer.autoClear = true;
    };
    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      envTarget.dispose();
      glowTex.dispose();
      cntMat?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [isDark]);

  return <div ref={hostRef} className="pointer-events-none h-full w-full" aria-hidden="true" />;
};

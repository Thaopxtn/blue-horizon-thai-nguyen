import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface WebGLStageProps {
  className?: string;
}

function createStampTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 220;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 220);

  // Halftone background dots
  ctx.fillStyle = 'rgba(7, 26, 20, 0.72)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 192, 26);
  ctx.fill();
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Corner passport star
  ctx.fillStyle = accent;
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText('★ PASSPORT STAMP', 40, 58);

  ctx.fillStyle = '#F7F4EB';
  ctx.font = 'bold 36px "Be Vietnam Pro", sans-serif';
  ctx.fillText(title, 40, 118);

  ctx.fillStyle = accent;
  ctx.font = '500 21px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 40, 166);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const WebGLStage: React.FC<WebGLStageProps> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 10.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Volumetric lighting setup
    const ambient = new THREE.AmbientLight('#8be8d7', 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#f8e4a8', 2.4);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#C0FE04', 24, 24);
    rimLight.position.set(-4.5, -2, 5);
    scene.add(rimLight);

    const tealLight = new THREE.PointLight('#2dd4bf', 20, 22);
    tealLight.position.set(4.5, 2.5, 4);
    scene.add(tealLight);

    // Diagonal Volumetric Light Beams (additive shader planes)
    const beamGroup = new THREE.Group();
    const beamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#2a8e82') },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform vec3 uColor;
        void main() {
          float beam = sin(vUv.x * 3.14159);
          float fade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
          float shimmer = 0.72 + 0.28 * sin(uTime * 0.9 + vUv.x * 4.0);
          float alpha = pow(max(beam, 0.0), 2.2) * fade * shimmer * 0.14;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });

    [-3.8, -0.8, 2.6].forEach((bx, idx) => {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 16), beamMat);
      plane.position.set(bx, 0, -4.5 - idx * 0.4);
      plane.rotation.z = -0.42;
      beamGroup.add(plane);
    });
    scene.add(beamGroup);

    // Centerpiece 3D Refractive Glass Sculpture + Orbiting Medallion
    const centerpiece = new THREE.Group();
    centerpiece.position.set(2.8, 0.15, 0);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9ff5e2'),
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.85,
      thickness: 1.4,
      ior: 1.48,
      iridescence: 0.95,
      iridescenceIOR: 1.35,
      clearcoat: 1,
    });

    const knotMesh = new THREE.Mesh(new THREE.TorusKnotGeometry(1.18, 0.3, 140, 24), glassMat);
    centerpiece.add(knotMesh);

    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.025, 16, 120),
      new THREE.MeshBasicMaterial({ color: '#C0FE04', transparent: true, opacity: 0.55 })
    );
    orbitRing.rotation.x = 1.1;
    centerpiece.add(orbitRing);

    const goldRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.02, 16, 120),
      new THREE.MeshBasicMaterial({ color: '#D4A853', transparent: true, opacity: 0.45 })
    );
    goldRing.rotation.y = 0.8;
    centerpiece.add(goldRing);

    // Floating 3D Blue Horizon Mascot Logo Medallion
    const loader = new THREE.TextureLoader();
    const logoTex = loader.load('logo.png');
    logoTex.colorSpace = THREE.SRGBColorSpace;
    const coinMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.12, 48),
      [
        new THREE.MeshStandardMaterial({ color: '#D4A853', metalness: 0.8, roughness: 0.25 }),
        new THREE.MeshBasicMaterial({ map: logoTex }),
        new THREE.MeshBasicMaterial({ map: logoTex }),
      ]
    );
    coinMesh.rotation.x = Math.PI / 2;
    coinMesh.position.set(0, 0, 0.35);
    centerpiece.add(coinMesh);

    scene.add(centerpiece);

    // Floating 3D Thai Nguyen Passport Stamp Stickers
    const stampConfigs = [
      { title: 'ĐẠI PHÚC', sub: 'THÁI NGUYÊN · VN', color: '#C0FE04', pos: [-4.6, 2.2, -1.2] },
      { title: 'TÂN CƯƠNG', sub: 'FIRST TEA LAND', color: '#D4A853', pos: [-3.9, -2.0, -0.6] },
      { title: 'BA BỂ LAKE', sub: 'KARST PARADISE', color: '#58B7AC', pos: [5.0, -2.1, -1.0] },
    ];
    const stampSprites: { mesh: THREE.Mesh; base: THREE.Vector3; phase: number }[] = [];
    stampConfigs.forEach((cfg, i) => {
      const tex = createStampTexture(cfg.title, cfg.sub, cfg.color);
      const sp = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 0.98),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.88 })
      );
      sp.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      sp.rotation.z = (i % 2 === 0 ? -1 : 1) * 0.12;
      scene.add(sp);
      stampSprites.push({ mesh: sp, base: sp.position.clone(), phase: i * 2.1 });
    });

    // 3D Glossy Pointer Follower
    const cursorOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 1),
      new THREE.MeshPhysicalMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 0.5,
        roughness: 0.12,
        metalness: 0.2,
        clearcoat: 1,
      })
    );
    cursorOrb.position.set(0, 0, 2.2);
    scene.add(cursorOrb);

    // Ambient Tea-Mist Gold & Chartreuse Star Dust
    const starCount = 240;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const cGold = new THREE.Color('#D4A853');
    const cLime = new THREE.Color('#C0FE04');
    const cJade = new THREE.Color('#58B7AC');

    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
      const chosen = i % 5 === 0 ? cLime : i % 2 === 0 ? cGold : cJade;
      colors[i * 3] = chosen.r;
      colors[i * 3 + 1] = chosen.g;
      colors[i * 3 + 2] = chosen.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const starPoints = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ size: 0.065, vertexColors: true, transparent: true, opacity: 0.78 })
    );
    scene.add(starPoints);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      centerpiece.position.x = w < 900 ? 0 : 2.8;
      centerpiece.scale.setScalar(w < 900 ? 0.78 : 1);
    };
    onResize();
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderLoop = () => {
      const elapsed = clock.getElapsedTime();
      beamMat.uniforms.uTime.value = elapsed;

      if (!prefersReduced) {
        knotMesh.rotation.x = elapsed * 0.24 + pointerY * 0.35;
        knotMesh.rotation.y = elapsed * 0.32 + pointerX * 0.45;
        orbitRing.rotation.z = elapsed * 0.35;
        goldRing.rotation.z = -elapsed * 0.25;
        coinMesh.rotation.z = Math.sin(elapsed * 0.8) * 0.16;
        coinMesh.rotation.y = pointerX * 0.22;

        centerpiece.position.y = Math.sin(elapsed * 0.9) * 0.16 + pointerY * 0.2;

        stampSprites.forEach((item) => {
          item.mesh.position.y = item.base.y + Math.sin(elapsed * 0.85 + item.phase) * 0.18;
          item.mesh.position.x = item.base.x + pointerX * 0.35;
        });

        cursorOrb.position.x += (pointerX * 4.2 - cursorOrb.position.x) * 0.08;
        cursorOrb.position.y += (pointerY * 2.4 - cursorOrb.position.y) * 0.08;
        cursorOrb.rotation.x = elapsed * 1.4;
        cursorOrb.rotation.y = elapsed * 1.8;

        starPoints.rotation.y = elapsed * 0.03 + pointerX * 0.05;
        starPoints.rotation.x = pointerY * 0.04;
      }

      renderer.render(scene, camera);
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    renderLoop();

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={`pointer-events-none h-full w-full ${className}`} aria-hidden="true" />;
};

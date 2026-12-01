import * as THREE from 'three';

const FULLSCREEN_VERT = `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

const CURL_FRAG = `
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  float left = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float right = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float top = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float bottom = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  float value = 0.5 * (right - left - top + bottom);
  gl_FragColor = vec4(value, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_SPLAT_FRAG = `
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec2 uPointerDelta;
uniform float uCurlStrength;
uniform float uSplatRadius;
uniform float uSplatForce;
varying vec2 vUv;

void main() {
  float left = abs(texture2D(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x);
  float right = abs(texture2D(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x);
  float top = abs(texture2D(uCurl, vUv + vec2(0.0, uTexelSize.y)).x);
  float bottom = abs(texture2D(uCurl, vUv - vec2(0.0, uTexelSize.y)).x);
  float center = texture2D(uCurl, vUv).x;

  vec2 force = vec2(top - bottom, right - left);
  float forceLength = length(force);
  force = forceLength > 0.0001 ? force / forceLength : vec2(0.0);
  force *= uCurlStrength * center;
  force.y *= -1.0;

  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity += force * 0.016;
  velocity = clamp(velocity, vec2(-1000.0), vec2(1000.0));

  vec2 mouseUv = uPointer / max(uResolution, vec2(0.0001));
  vec2 diff = vUv - mouseUv;
  diff.x *= uResolution.x / max(uResolution.y, 0.0001);
  float pointerMask = exp(-dot(diff, diff) / max(uSplatRadius, 0.0001));
  velocity += (uPointerDelta / max(uResolution, vec2(0.0001))) * pointerMask * uSplatForce;

  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`;

const DIVERGENCE_FRAG = `
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  float left = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float right = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float top = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
  float bottom = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  float divergence = 0.5 * (right - left + top - bottom);
  gl_FragColor = vec4(divergence, 0.0, 0.0, 1.0);
}
`;

const CLEAR_FRAG = `
void main() {
  gl_FragColor = vec4(0.0);
}
`;

const PRESSURE_FRAG = `
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  float left = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float right = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float top = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float bottom = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float divergence = texture2D(uDivergence, vUv).x;
  float pressure = (left + right + top + bottom - divergence) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_FRAG = `
uniform sampler2D uVelocity;
uniform sampler2D uPressure;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  float left = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float right = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float top = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float bottom = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity -= vec2(right - left, top - bottom);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`;

const ADVECT_FRAG = `
uniform sampler2D uProjectedVelocity;
uniform vec2 uTexelSize;
uniform float uDissipation;
varying vec2 vUv;

void main() {
  vec2 velocity = texture2D(uProjectedVelocity, vUv).xy;
  vec2 coord = clamp(vUv - velocity * uTexelSize * 0.016, 0.0, 1.0);
  vec2 advected = texture2D(uProjectedVelocity, coord).xy;
  advected /= 1.0 + uDissipation * 0.016;
  gl_FragColor = vec4(advected, 0.0, 1.0);
}
`;

// Cloned from FluidPushPass displayMaterial + cI #C0FE04 pixel pointer trail
const DISPLAY_FRAG = `
precision highp float;

uniform sampler2D tDiffuse;
uniform sampler2D uVelocity;
uniform vec2 uSimSize;
uniform float uDisplacementStrength;
uniform float uChromaticBoost;
uniform float uEffectEnabled;

uniform vec2 uTrail[14];
uniform float uTrailStrength[14];
uniform vec3 uPointerColor;
uniform float uPointerOpacity;
uniform float uPointerDotRadius;
uniform float uPointerPixelSize;
uniform vec2 uResolution;
uniform float uDevicePixelRatio;

uniform vec3 uHalftoneColor;
uniform float uHalftonePixelSize;
uniform float uHalftoneOpacity;

varying vec2 vUv;

vec3 spectrum(float x) {
  return cos((x - vec3(0.0, 0.5, 1.0)) * vec3(0.6, 1.0, 0.5) * 3.14);
}

vec4 getFluidDisplayColor(vec2 uv) {
  vec2 velocity = texture2D(uVelocity, uv).xy;
  float effectEnabled = step(0.5, uEffectEnabled);
  vec2 displacement = velocity / max(uSimSize, vec2(1.0)) * uDisplacementStrength * effectEnabled;
  float velocityMagnitude = length(displacement);

  const int samples = 4;
  vec4 color = vec4(0.0);
  vec3 weightSum = vec3(0.0);

  for (int index = 0; index < samples; index++) {
    float t = float(index) / float(samples - 1);
    vec3 weight = max(vec3(0.0), cos((t - vec3(0.0, 0.5, 1.0)) * 3.14159 * 0.5));
    vec4 sampleColor = texture2D(
      tDiffuse,
      clamp(uv - displacement * 0.32 * (t + 0.3) * velocityMagnitude, 0.0, 1.0)
    );
    color.rgb += sampleColor.rgb * weight;
    color.a += sampleColor.a * (weight.r + weight.g + weight.b) / 3.0;
    weightSum += weight;
  }

  color.rgb /= max(weightSum, vec3(0.0001));
  color.a /= max((weightSum.r + weightSum.g + weightSum.b) / 3.0, 0.0001);

  vec3 spectralHighlight = spectrum(sin(velocityMagnitude * 2.0) * 0.4 + 0.6);
  color.rgb += spectralHighlight * smoothstep(0.18, 0.85, velocityMagnitude) * 0.5 * uChromaticBoost * effectEnabled;

  return color;
}

float cellEquals(vec2 a, vec2 b) {
  vec2 d = abs(a - b);
  return 1.0 - step(0.5, max(d.x, d.y));
}

void main() {
  vec4 color = getFluidDisplayColor(vUv);

  vec2 safeRes = max(uResolution, vec2(1.0));
  // Subtle CRT halftone grain
  vec2 hCell = max(vec2(uHalftonePixelSize * max(uDevicePixelRatio, 1.0)) / safeRes, vec2(1e-6));
  vec2 hUv = fract(vUv / hCell);
  float hDist = distance(hUv, vec2(0.5));
  float hAa = max(fwidth(hDist) * 1.5, 0.002);
  float hMask = smoothstep(0.32, 0.32 - hAa, hDist);
  color.rgb = mix(color.rgb, uHalftoneColor, hMask * uHalftoneOpacity);

  // Signature #C0FE04 stepped pixel pointer dot matrix trail
  float cssPixelSize = uPointerPixelSize * max(uDevicePixelRatio, 1.0);
  vec2 safePtrSize = max(vec2(cssPixelSize) / safeRes, vec2(1e-6));
  vec2 cellId = floor(vUv / safePtrSize);
  vec2 cellUV = fract(vUv / safePtrSize);

  float highlight = 0.0;
  for (int i = 0; i < 14; i++) {
    vec2 pointerCell = floor(uTrail[i] / safePtrSize);
    float same = cellEquals(cellId, pointerCell);
    float weight = clamp(uTrailStrength[i], 0.0, 1.0);
    highlight = max(highlight, same * weight);
  }

  float distToCenter = distance(cellUV, vec2(0.5));
  float aa = max(fwidth(distToCenter) * 1.5, 0.002);
  float radius = clamp(uPointerDotRadius, 0.0, 1.0);
  float circleMask = smoothstep(radius, radius - aa, distToCenter);
  float overlayAlpha = circleMask * highlight * clamp(uPointerOpacity, 0.0, 1.0);

  color.rgb = mix(color.rgb, uPointerColor, overlayAlpha);
  color.a = max(color.a, overlayAlpha);

  gl_FragColor = color;
}
`;

function createSimTarget(w: number, h: number): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), {
    depthBuffer: false,
    stencilBuffer: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: THREE.HalfFloatType,
  });
}

function createPassMat(frag: string, uniforms: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: frag,
    uniforms,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    toneMapped: false,
  });
}

export class FluidPushSolver {
  private simResolution = 160;
  private pressureIterations = 4;
  private simWidth = 160;
  private simHeight = 90;
  private cssW = 1280;
  private cssH = 720;
  private dpr = 1;

  private velocityRead = createSimTarget(1, 1);
  private velocityWrite = createSimTarget(1, 1);
  private curlTarget = createSimTarget(1, 1);
  private vortTarget = createSimTarget(1, 1);
  private divergenceTarget = createSimTarget(1, 1);
  private pressureA = createSimTarget(1, 1);
  private pressureB = createSimTarget(1, 1);
  private projectedTarget = createSimTarget(1, 1);

  private quadGeo = new THREE.PlaneGeometry(2, 2);
  private quadMesh = new THREE.Mesh(this.quadGeo);
  private orthoScene = new THREE.Scene();
  private orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  private pointer = new THREE.Vector2(-1, -1);
  private pointerDelta = new THREE.Vector2(0, 0);
  private trail = Array.from({ length: 14 }, () => new THREE.Vector2(0.5, 0.5));
  private trailStrength = Array.from({ length: 14 }, () => 0);
  private lastCell = new THREE.Vector2(-1, -1);

  private curlMat: THREE.ShaderMaterial;
  private vortMat: THREE.ShaderMaterial;
  private divMat: THREE.ShaderMaterial;
  private clearMat: THREE.ShaderMaterial;
  private pressureMat: THREE.ShaderMaterial;
  private gradMat: THREE.ShaderMaterial;
  private advectMat: THREE.ShaderMaterial;
  private displayMat: THREE.ShaderMaterial;

  constructor(isDark: boolean) {
    this.orthoScene.add(this.quadMesh);
    const texel = new THREE.Vector2(1 / 160, 1 / 90);
    const simResVec = new THREE.Vector2(160, 90);

    this.curlMat = createPassMat(CURL_FRAG, {
      uVelocity: { value: null },
      uTexelSize: { value: texel.clone() },
    });

    this.vortMat = createPassMat(VORTICITY_SPLAT_FRAG, {
      uVelocity: { value: null },
      uCurl: { value: null },
      uTexelSize: { value: texel.clone() },
      uResolution: { value: simResVec.clone() },
      uPointer: { value: this.pointer },
      uPointerDelta: { value: this.pointerDelta },
      uCurlStrength: { value: 2.5 },
      uSplatRadius: { value: 0.0032 },
      uSplatForce: { value: 3200.0 },
    });

    this.divMat = createPassMat(DIVERGENCE_FRAG, {
      uVelocity: { value: null },
      uTexelSize: { value: texel.clone() },
    });

    this.clearMat = createPassMat(CLEAR_FRAG, {});

    this.pressureMat = createPassMat(PRESSURE_FRAG, {
      uPressure: { value: null },
      uDivergence: { value: null },
      uTexelSize: { value: texel.clone() },
    });

    this.gradMat = createPassMat(GRADIENT_FRAG, {
      uVelocity: { value: null },
      uPressure: { value: null },
      uTexelSize: { value: texel.clone() },
    });

    this.advectMat = createPassMat(ADVECT_FRAG, {
      uProjectedVelocity: { value: null },
      uTexelSize: { value: texel.clone() },
      uDissipation: { value: 3.0 },
    });

    this.displayMat = createPassMat(DISPLAY_FRAG, {
      tDiffuse: { value: null },
      uVelocity: { value: null },
      uSimSize: { value: simResVec.clone() },
      uDisplacementStrength: { value: 1.15 },
      uChromaticBoost: { value: 0.7 },
      uEffectEnabled: { value: 1.0 },
      uTrail: { value: this.trail },
      uTrailStrength: { value: this.trailStrength },
      uPointerColor: { value: new THREE.Color('#c0fe04') },
      uPointerOpacity: { value: 1.0 },
      uPointerDotRadius: { value: 0.8 },
      uPointerPixelSize: { value: 16.0 },
      uResolution: { value: new THREE.Vector2(1280, 720) },
      uDevicePixelRatio: { value: 1.0 },
      uHalftoneColor: { value: new THREE.Color(isDark ? '#0F1111' : '#FBFAF4') },
      uHalftonePixelSize: { value: 4.0 },
      uHalftoneOpacity: { value: 0.22 },
    });
  }

  setTheme(isDark: boolean): void {
    this.displayMat.uniforms.uHalftoneColor.value.set(isDark ? '#0F1111' : '#FBFAF4');
  }

  setSize(cssWidth: number, cssHeight: number, dpr: number): void {
    this.cssW = Math.max(1, cssWidth);
    this.cssH = Math.max(1, cssHeight);
    this.dpr = Math.max(1, dpr);

    const aspect = this.cssW / this.cssH;
    this.simWidth = aspect >= 1 ? Math.round(this.simResolution * aspect) : this.simResolution;
    this.simHeight = aspect >= 1 ? this.simResolution : Math.round(this.simResolution / aspect);

    const targets = [
      this.velocityRead,
      this.velocityWrite,
      this.curlTarget,
      this.vortTarget,
      this.divergenceTarget,
      this.pressureA,
      this.pressureB,
      this.projectedTarget,
    ];
    targets.forEach((t) => t.setSize(this.simWidth, this.simHeight));

    const tx = 1 / this.simWidth;
    const ty = 1 / this.simHeight;
    [this.curlMat, this.vortMat, this.divMat, this.pressureMat, this.gradMat, this.advectMat].forEach((m) => {
      m.uniforms.uTexelSize.value.set(tx, ty);
    });
    this.vortMat.uniforms.uResolution.value.set(this.simWidth, this.simHeight);
    this.displayMat.uniforms.uSimSize.value.set(this.simWidth, this.simHeight);
    this.displayMat.uniforms.uResolution.value.set(this.cssW * this.dpr, this.cssH * this.dpr);
    this.displayMat.uniforms.uDevicePixelRatio.value = this.dpr;
  }

  updatePointer(uv: THREE.Vector2, inside: boolean, deltaXNorm: number, deltaYNorm: number, dt: number): void {
    // Trail update (exact cI 16px quantized grid cells)
    const cellW = Math.max(16 / Math.max(this.cssW, 1), 1e-6);
    const cellH = Math.max(16 / Math.max(this.cssH, 1), 1e-6);
    for (let i = inside ? 1 : 0; i < 14; i++) {
      this.trailStrength[i] = THREE.MathUtils.damp(this.trailStrength[i], 0, 2.2, dt);
    }
    if (inside) {
      const cx = Math.floor(uv.x / cellW);
      const cy = Math.floor(uv.y / cellH);
      if (cx !== this.lastCell.x || cy !== this.lastCell.y) {
        for (let i = 13; i > 0; i--) {
          this.trail[i].copy(this.trail[i - 1]);
          this.trailStrength[i] = this.trailStrength[i - 1];
        }
        this.lastCell.set(cx, cy);
      }
      this.trail[0].copy(uv);
      this.trailStrength[0] = 1.0;
    } else {
      this.lastCell.set(-1, -1);
    }

    // Fluid splat delta in simulation pixel units
    this.pointer.set(uv.x * this.simWidth, uv.y * this.simHeight);
    if (inside && (Math.abs(deltaXNorm) > 1e-5 || Math.abs(deltaYNorm) > 1e-5)) {
      this.pointerDelta.set(deltaXNorm * this.simWidth, deltaYNorm * this.simHeight);
    } else {
      this.pointerDelta.multiplyScalar(0.8);
    }
  }

  private runPass(renderer: THREE.WebGLRenderer, mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null): void {
    this.quadMesh.material = mat;
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(this.orthoScene, this.orthoCam);
  }

  render(renderer: THREE.WebGLRenderer, sceneTexture: THREE.Texture): void {
    const prevAutoClear = renderer.autoClear;
    renderer.autoClear = false;

    // 1. Curl
    this.curlMat.uniforms.uVelocity.value = this.velocityRead.texture;
    this.runPass(renderer, this.curlMat, this.curlTarget);

    // 2. Vorticity + pointer velocity splat
    this.vortMat.uniforms.uVelocity.value = this.velocityRead.texture;
    this.vortMat.uniforms.uCurl.value = this.curlTarget.texture;
    this.runPass(renderer, this.vortMat, this.vortTarget);

    // 3. Divergence
    this.divMat.uniforms.uVelocity.value = this.vortTarget.texture;
    this.runPass(renderer, this.divMat, this.divergenceTarget);

    // 4. Pressure solve
    this.runPass(renderer, this.clearMat, this.pressureA);
    this.pressureMat.uniforms.uDivergence.value = this.divergenceTarget.texture;
    let pRead = this.pressureA;
    let pWrite = this.pressureB;
    for (let i = 0; i < this.pressureIterations; i++) {
      this.pressureMat.uniforms.uPressure.value = pRead.texture;
      this.runPass(renderer, this.pressureMat, pWrite);
      const tmp = pRead;
      pRead = pWrite;
      pWrite = tmp;
    }

    // 5. Gradient subtraction
    this.gradMat.uniforms.uVelocity.value = this.vortTarget.texture;
    this.gradMat.uniforms.uPressure.value = pRead.texture;
    this.runPass(renderer, this.gradMat, this.projectedTarget);

    // 6. Advect
    this.advectMat.uniforms.uProjectedVelocity.value = this.projectedTarget.texture;
    this.runPass(renderer, this.advectMat, this.velocityWrite);

    const swap = this.velocityRead;
    this.velocityRead = this.velocityWrite;
    this.velocityWrite = swap;

    // 7. Composite distorted scene + #C0FE04 pointer dot trail to screen
    this.displayMat.uniforms.tDiffuse.value = sceneTexture;
    this.displayMat.uniforms.uVelocity.value = this.velocityRead.texture;
    this.runPass(renderer, this.displayMat, null);

    renderer.autoClear = prevAutoClear;
  }

  dispose(): void {
    [
      this.velocityRead,
      this.velocityWrite,
      this.curlTarget,
      this.vortTarget,
      this.divergenceTarget,
      this.pressureA,
      this.pressureB,
      this.projectedTarget,
    ].forEach((t) => t.dispose());
    [
      this.curlMat,
      this.vortMat,
      this.divMat,
      this.clearMat,
      this.pressureMat,
      this.gradMat,
      this.advectMat,
      this.displayMat,
    ].forEach((m) => m.dispose());
    this.quadGeo.dispose();
  }
}

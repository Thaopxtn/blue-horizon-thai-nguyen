import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const GLASS_VERTEX_SHADER = `
varying vec3 worldNormal;
varying vec3 eyeVector;
varying float modelLocalY;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec4 mvPosition = viewMatrix * worldPos;
  gl_Position = projectionMatrix * mvPosition;

  worldNormal = normalize(modelMatrix * vec4(normal, 0.0)).xyz;
  eyeVector = normalize(worldPos.xyz - cameraPosition);
  modelLocalY = position.y;
}
`;

export const GLASS_FRAGMENT_SHADER = `
uniform float uIorR;
uniform float uIorY;
uniform float uIorG;
uniform float uIorC;
uniform float uIorB;
uniform float uIorP;

uniform float uSaturation;
uniform float uChromaticAberration;
uniform float uRefractPower;
uniform float uFresnelPower;
uniform float uShininess;
uniform float uDiffuseness;
uniform vec3 uLight;
uniform float uBrightness;
uniform float uContrast;
uniform float uGamma;
uniform float uSpecularStrength;
uniform float uFresnelStrength;
uniform vec3 uFresnelSideDir;

uniform vec4 uTintColorA;
uniform vec4 uTintColorB;
uniform vec2 uTintLocalYRange;
uniform float uTintEnabled;
uniform float uTintMix;
uniform float uTintThicknessMinAlpha;
uniform float uTintThicknessMaxAlpha;

uniform vec2 uScreenResolutionPx;
uniform sampler2D uTexture;
uniform float uSceneRefractionEnabled;
uniform float uRgbRefraction;
uniform float uDark;
uniform int uLoop;

varying vec3 worldNormal;
varying vec3 eyeVector;
varying float modelLocalY;

float random(vec2 p) {
  return fract(sin(dot(p.xy, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 sat(vec3 rgb, float adjustment) {
  const vec3 W = vec3(0.2125, 0.7154, 0.0721);
  vec3 intensity = vec3(dot(rgb, W));
  return mix(intensity, rgb, adjustment);
}

float fresnel(vec3 eyeDir, vec3 normal, float power) {
  float fresnelFactor = abs(dot(eyeDir, normal));
  float inversefresnelFactor = 1.0 - fresnelFactor;
  return pow(inversefresnelFactor, power);
}

float specular(vec3 light, vec3 normal, vec3 eyeDir, float shininess, float diffuseness) {
  vec3 lightVector = normalize(-light);
  vec3 halfVector = normalize(eyeDir + lightVector);
  float NdotL = dot(normal, lightVector);
  float NdotH = abs(dot(normal, halfVector));
  float kDiffuse = max(0.0, NdotL);
  float kSpecular = pow(NdotH, shininess);
  return kSpecular + kDiffuse * diffuseness;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(uScreenResolutionPx.xy, vec2(1.0));
  vec3 normal = normalize(worldNormal);
  vec3 eyeDir = normalize(eyeVector);
  vec3 color;

  if (uSceneRefractionEnabled > 0.5) {
    color = vec3(0.0);
    float noise = random(uv) * 0.025;

    if (uRgbRefraction > 0.5) {
      vec3 refractVecR = refract(eyeDir, normal, 1.0 / uIorR);
      vec3 refractVecG = refract(eyeDir, normal, 1.0 / uIorG);
      vec3 refractVecB = refract(eyeDir, normal, 1.0 / uIorB);

      for (int i = 0; i < 6; i++) {
        if (i >= uLoop) break;
        float slide = float(i) / float(max(uLoop, 1)) * 0.1 + noise;
        float offset = (uRefractPower + slide) * uChromaticAberration;
        color.r += texture2D(uTexture, uv + refractVecR.xy * offset).r;
        color.g += texture2D(uTexture, uv + refractVecG.xy * offset).g;
        color.b += texture2D(uTexture, uv + refractVecB.xy * offset).b;
      }
    } else {
      vec3 refractVecR = refract(eyeDir, normal, 1.0 / uIorR);
      vec3 refractVecY = refract(eyeDir, normal, 1.0 / uIorY);
      vec3 refractVecG = refract(eyeDir, normal, 1.0 / uIorG);
      vec3 refractVecC = refract(eyeDir, normal, 1.0 / uIorC);
      vec3 refractVecB = refract(eyeDir, normal, 1.0 / uIorB);
      vec3 refractVecP = refract(eyeDir, normal, 1.0 / uIorP);

      for (int i = 0; i < 6; i++) {
        if (i >= uLoop) break;
        float slide = float(i) / float(max(uLoop, 1)) * 0.1 + noise;

        float offsetR = (uRefractPower + slide * 1.0) * uChromaticAberration;
        float offsetY = (uRefractPower + slide * 1.0) * uChromaticAberration;
        float offsetG = (uRefractPower + slide * 2.0) * uChromaticAberration;
        float offsetC = (uRefractPower + slide * 2.5) * uChromaticAberration;
        float offsetB = (uRefractPower + slide * 3.0) * uChromaticAberration;
        float offsetP = (uRefractPower + slide * 1.0) * uChromaticAberration;

        float r = texture2D(uTexture, uv + refractVecR.xy * offsetR).x * 0.5;
        vec3 ySample = texture2D(uTexture, uv + refractVecY.xy * offsetY).xyz;
        float y = (ySample.x * 2.0 + ySample.y * 2.0 - ySample.z) / 6.0;
        float g = texture2D(uTexture, uv + refractVecG.xy * offsetG).y * 0.5;
        vec3 cSample = texture2D(uTexture, uv + refractVecC.xy * offsetC).xyz;
        float c = (cSample.y * 2.0 + cSample.z * 2.0 - cSample.x) / 6.0;
        float b = texture2D(uTexture, uv + refractVecB.xy * offsetB).z * 0.5;
        vec3 pSample = texture2D(uTexture, uv + refractVecP.xy * offsetP).xyz;
        float p = (pSample.z * 2.0 + pSample.x * 2.0 - pSample.y) / 6.0;

        color.r += r + (2.0 * p + 2.0 * y - c) / 3.0;
        color.g += g + (2.0 * y + 2.0 * c - p) / 3.0;
        color.b += b + (2.0 * c + 2.0 * p - y) / 3.0;
      }
    }

    color /= float(max(uLoop, 1));
  } else {
    color = texture2D(uTexture, uv).rgb;
  }

  color = sat(color, uSaturation);
  color *= uBrightness;
  color = (color - 0.5) * uContrast + 0.5;
  color = pow(max(color, 0.0), vec3(1.0 / max(uGamma, 0.0001)));

  float mode = clamp(uDark, 0.0, 1.0);
  float localYMin = uTintLocalYRange.x;
  float localYMax = uTintLocalYRange.y;
  float tintGradientFactor = clamp((modelLocalY - localYMin) / max(localYMax - localYMin, 1e-5), 0.0, 1.0);
  vec4 tintColorGradient = mix(uTintColorB, uTintColorA, tintGradientFactor);

  float ndotv = abs(dot(normal, eyeDir));
  float thicknessMask = clamp(1.0 - ndotv, 0.0, 1.0);
  float tintAlpha = clamp(tintColorGradient.a, 0.0, 1.0);
  tintAlpha *= mix(clamp(uTintThicknessMaxAlpha, 0.0, 1.0), clamp(uTintThicknessMinAlpha, 0.0, 1.0), thicknessMask);

  float tintK_beer = clamp(uTintEnabled, 0.0, 1.0) * tintAlpha;
  vec3 tintColorClamped = clamp(tintColorGradient.rgb, 0.001, 1.0);
  vec3 transmittance = pow(tintColorClamped, vec3(clamp(uTintMix, 0.01, 3.0)));
  vec3 beerColor = mix(color, color * transmittance, tintK_beer);

  float tintK_hard = clamp(uTintEnabled, 0.0, 1.0) * clamp(uTintMix, 0.0, 1.0) * tintAlpha;
  vec3 baseClamped = clamp(color, 0.0, 1.0);
  vec3 blendClamped = clamp(tintColorGradient.rgb, 0.0, 1.0);
  vec3 h = step(vec3(0.5), blendClamped);
  vec3 hard = mix(
    2.0 * baseClamped * blendClamped,
    1.0 - 2.0 * (1.0 - blendClamped) * (1.0 - baseClamped),
    h
  );
  vec3 hardColor = mix(color, hard, tintK_hard);

  color = mix(beerColor, hardColor, mode);

  float specularLight = specular(uLight, normal, eyeDir, uShininess, uDiffuseness);
  color += specularLight * uSpecularStrength;

  float f = fresnel(eyeDir, normal, uFresnelPower);
  float sideDot = dot(normal, normalize(uFresnelSideDir));
  float sideMask = smoothstep(-0.5, 0.5, sideDot);
  color.rgb += f * sideMask * vec3(uFresnelStrength);

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function createGlassMaterial(options: {
  isDark: boolean;
  tintA?: string;
  tintB?: string;
  yRange?: [number, number];
  loop?: number;
}): THREE.ShaderMaterial {
  const { isDark, tintA = '#64c3ff', tintB = '#8e9dc4', yRange = [-1, 1], loop = 3 } = options;
  const colA = new THREE.Color(tintA);
  const colB = new THREE.Color(tintB);

  return new THREE.ShaderMaterial({
    uniforms: {
      uTexture: { value: null },
      uIorR: { value: 1.15 },
      uIorY: { value: 1.16 },
      uIorG: { value: 1.18 },
      uIorC: { value: 1.22 },
      uIorB: { value: 1.22 },
      uIorP: { value: 1.22 },
      uRefractPower: { value: 0.72 },
      uChromaticAberration: { value: 0.14 },
      uSaturation: { value: isDark ? 1.2 : 1.05 },
      uShininess: { value: isDark ? 100 : 120 },
      uDiffuseness: { value: isDark ? 0.05 : 0.1 },
      uFresnelPower: { value: isDark ? 3.0 : 1.5 },
      uBrightness: { value: isDark ? 0.65 : 0.85 },
      uContrast: { value: isDark ? 0.98 : 0.94 },
      uGamma: { value: 1.0 },
      uSpecularStrength: { value: 1.2 },
      uFresnelStrength: { value: isDark ? 0.72 : 0.34 },
      uFresnelSideDir: { value: new THREE.Vector3(-1, 0.3, 1) },
      uTintColorA: { value: new THREE.Vector4(colA.r, colA.g, colA.b, 1.0) },
      uTintColorB: { value: new THREE.Vector4(colB.r, colB.g, colB.b, 1.0) },
      uTintLocalYRange: { value: new THREE.Vector2(yRange[0], yRange[1]) },
      uTintEnabled: { value: 1.0 },
      uTintMix: { value: isDark ? 1.0 : 0.65 },
      uTintThicknessMinAlpha: { value: isDark ? 1.0 : 0.35 },
      uTintThicknessMaxAlpha: { value: isDark ? 0.4 : 0.85 },
      uDark: { value: isDark ? 1.0 : 0.0 },
      uLoop: { value: loop },
      uSceneRefractionEnabled: { value: 1.0 },
      uRgbRefraction: { value: loop <= 3 ? 1.0 : 0.0 },
      uLight: { value: new THREE.Vector3(4, 9, 0.5) },
      uScreenResolutionPx: { value: new THREE.Vector2(1280, 720) },
    },
    vertexShader: GLASS_VERTEX_SHADER,
    fragmentShader: GLASS_FRAGMENT_SHADER,
    transparent: true,
    toneMapped: false,
  });
}

export function applyThemeToGlassUniforms(
  mat: THREE.ShaderMaterial,
  isDark: boolean,
  tintA = '#64c3ff',
  tintB = '#8e9dc4'
): void {
  const u = mat.uniforms;
  const colA = new THREE.Color(tintA);
  const colB = new THREE.Color(tintB);
  u.uDark.value = isDark ? 1.0 : 0.0;
  u.uSaturation.value = isDark ? 1.2 : 1.05;
  u.uShininess.value = isDark ? 100 : 120;
  u.uDiffuseness.value = isDark ? 0.05 : 0.1;
  u.uFresnelPower.value = isDark ? 3.0 : 1.5;
  u.uFresnelStrength.value = isDark ? 0.72 : 0.34;
  u.uBrightness.value = isDark ? 0.65 : 0.85;
  u.uContrast.value = isDark ? 0.98 : 0.94;
  u.uTintMix.value = isDark ? 1.0 : 0.65;
  u.uTintThicknessMinAlpha.value = isDark ? 1.0 : 0.35;
  u.uTintThicknessMaxAlpha.value = isDark ? 0.4 : 0.85;
  u.uTintColorA.value.set(colA.r, colA.g, colA.b, 1.0);
  u.uTintColorB.value.set(colB.r, colB.g, colB.b, 1.0);
}

export async function loadMergedCenteredGltf(url: string): Promise<{
  geometry: THREE.BufferGeometry;
  yRange: [number, number];
} | null> {
  const loader = new GLTFLoader();
  try {
    const gltf = await loader.loadAsync(url);
    gltf.scene.updateMatrixWorld(true);
    const geos: THREE.BufferGeometry[] = [];
    gltf.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry) {
        const g = obj.geometry.clone();
        g.applyMatrix4(obj.matrixWorld);
        geos.push(g);
      }
    });
    if (geos.length === 0) return null;

    let merged: THREE.BufferGeometry;
    try {
      merged = mergeGeometries(geos, true) ?? geos[0];
    } catch {
      merged = geos[0];
    }

    merged.computeBoundingBox();
    const box = merged.boundingBox;
    if (box) {
      const cx = (box.min.x + box.max.x) / 2;
      const cy = (box.min.y + box.max.y) / 2;
      const cz = (box.min.z + box.max.z) / 2;
      if (Math.abs(cx) + Math.abs(cy) + Math.abs(cz) >= 1e-8) {
        merged.translate(-cx, -cy, -cz);
      }
      merged.computeBoundingBox();
      merged.computeBoundingSphere();
    }

    const minY = merged.boundingBox?.min.y ?? -0.5;
    const maxY = merged.boundingBox?.max.y ?? 0.5;
    const yRange: [number, number] = Math.abs(maxY - minY) < 1e-5 ? [minY, minY + 1] : [minY, maxY];

    return { geometry: merged, yRange };
  } catch {
    return null;
  }
}

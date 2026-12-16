import * as THREE from "three";

export function createSeededRandom(seed) {
  let a = seed;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Custom GLSL Holographic Fresnel + Vertex Wave Distortion Shader
 */
export function createHoloCoreMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColorBase: { value: new THREE.Color("#131317") },
      uColorRim: { value: new THREE.Color("#C6FF00") },
      uColorHighlight: { value: new THREE.Color("#F1EDE3") },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uScroll;
      uniform vec2 uPointer;

      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying float vWave;

      void main() {
        vec3 pos = position;
        float wave = sin(pos.x * 3.2 + uTime * 1.4)
                   * cos(pos.y * 3.2 - uTime * 1.1)
                   * sin(pos.z * 2.8 + uTime * 0.9);
        float pointerInfluence = dot(normalize(pos.xy + 0.001), uPointer) * 0.04;
        float displacement = wave * (0.045 + uScroll * 0.04) + pointerInfluence;

        pos += normal * displacement;
        vWave = wave;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColorBase;
      uniform vec3 uColorRim;
      uniform vec3 uColorHighlight;

      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying float vWave;

      void main() {
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.6);

        float scan = 0.5 + 0.5 * sin(vViewPosition.y * 18.0 - uTime * 3.2);
        vec3 col = mix(uColorBase, uColorRim, fresnel * 0.85);
        col += uColorHighlight * pow(fresnel, 4.0) * 0.35;
        col += uColorRim * scan * fresnel * 0.16;
        col += uColorRim * smoothstep(0.35, 0.9, vWave) * 0.18;

        gl_FragColor = vec4(col, 0.94);
      }
    `,
    transparent: true,
  });
}

/**
 * Custom GLSL GPU Particle Field Shader (zero CPU per-frame vertex updates)
 */
export function createParticleShaderMaterial({
  color = "#C6FF00",
  pointSize = 16.0,
  opacity = 0.65,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPixelRatio: { value: 1 },
      uPointSize: { value: pointSize },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute float aPhase;

      uniform float uTime;
      uniform float uScroll;
      uniform float uPixelRatio;
      uniform float uPointSize;

      varying float vAlpha;

      void main() {
        vec3 pos = position;
        pos.y += sin(uTime * 0.65 + aPhase) * 0.16;
        pos.x += cos(uTime * 0.45 + aPhase * 1.3) * 0.12;
        pos.z += uScroll * 1.35 * (0.4 + aScale * 0.6);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float dist = max(-mvPosition.z, 1.0);
        gl_PointSize = uPointSize * aScale * uPixelRatio * (1.0 / dist);
        vAlpha = 0.45 + 0.55 * (0.5 + 0.5 * sin(uTime * 1.6 + aPhase));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        float glow = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(uColor, glow * vAlpha * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Custom GLSL GPU Particle Wave Horizon Shader (for Contact section)
 */
export function createWaveHorizonMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPixelRatio: { value: 1 },
      uColorA: { value: new THREE.Color("#C6FF00") },
      uColorB: { value: new THREE.Color("#F1EDE3") },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uScroll;
      uniform float uPixelRatio;

      varying float vElevation;

      void main() {
        vec3 pos = position;
        float elev = sin(pos.x * 0.65 + uTime * 0.95) * 0.22
                   + cos(pos.z * 0.72 + uTime * 0.75) * 0.18
                   + sin((pos.x + pos.z) * 0.35 - uTime * 0.5) * 0.1;
        pos.y += elev + uScroll * 0.35;
        vElevation = elev;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = 18.0 * uPixelRatio * (1.0 / max(-mvPosition.z, 1.0));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying float vElevation;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;

        float mixFactor = smoothstep(-0.3, 0.35, vElevation);
        vec3 col = mix(uColorB * 0.45, uColorA, mixFactor);
        float alpha = smoothstep(0.5, 0.08, d) * (0.35 + 0.4 * mixFactor);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

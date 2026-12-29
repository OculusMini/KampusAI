import * as THREE from 'three';

// Video 1'deki parlayan ışık şeritleri: her biri yüzlerce ince çizgiden oluşan, bir Bézier
// eğrisi boyunca akan, ortada daralıp (odak) uçlarda açılan "ipek" bantlar.
// Konumlar tamamen vertex shader'da hesaplanır; CPU her karede yalnızca uniform günceller.

const VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSpread;
  uniform float uFocus;
  uniform float uIntensity;
  uniform float uTwist;
  uniform vec3 uP0;
  uniform vec3 uP1;
  uniform vec3 uP2;
  uniform vec3 uP3;
  uniform vec3 uColA;
  uniform vec3 uColB;
  uniform vec3 uColC;
  attribute float aT;
  attribute vec3 aRand;
  varying vec3 vColor;
  varying float vAlpha;

  vec3 bez(float t) {
    float u = 1.0 - t;
    return u * u * u * uP0 + 3.0 * u * u * t * uP1 + 3.0 * u * t * t * uP2 + t * t * t * uP3;
  }

  void main() {
    float t = aT;
    vec3 c = bez(t);
    vec3 tangent = normalize(bez(min(t + 0.01, 1.0)) - bez(max(t - 0.01, 0.0)));
    vec3 side = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)));
    vec3 depth = normalize(cross(tangent, side));

    float d = t - uFocus;
    float spread = (0.26 + 3.6 * d * d) * uSpread;
    float across = aRand.x;
    float ph = aRand.y * 6.2831853;
    float tw = t * uTwist + uTime * 0.07 + ph * 0.12;

    vec3 p = c
      + side * (across * spread * (0.75 + 0.25 * cos(tw * 0.5)))
      + depth * (sin(tw + across * 2.2) * spread * 0.55);
    p += side * sin(t * 6.0 + uTime * 0.45 + ph) * 0.07 * (0.35 + spread);
    p += depth * cos(t * 4.0 - uTime * 0.32 + ph) * 0.12;

    float ends = smoothstep(0.0, 0.16, t) * (1.0 - smoothstep(0.78, 1.0, t));
    float core = exp(-d * d * 34.0);
    float flow = 0.5 + 0.5 * sin(t * 24.0 - uTime * (1.1 + aRand.z * 0.9) + aRand.z * 40.0);
    flow = mix(0.4, 1.0, flow * flow);
    float centre = 1.0 - abs(across) * 0.72;
    vAlpha = ends * (0.05 + core * 0.2) * flow * centre * centre * uIntensity;

    vec3 col = mix(uColA, uColB, smoothstep(0.25, 0.95, aRand.z));
    col = mix(col, uColC, step(0.86, aRand.y) * 0.85);
    vColor = mix(col, vec3(1.0, 1.0, 0.9), core * 0.4);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor * vAlpha, 1.0);
    #include <colorspace_fragment>
  }
`;

const HAZE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HAZE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(max(1.0 - d, 0.0), 3.0);
    gl_FragColor = vec4(uColor * a * uIntensity, 1.0);
    #include <colorspace_fragment>
  }
`;

// Üç bant: ana "S" kıvrımı, onu kesen ikinci bant ve geniş, sönük bir perde.
const BANDS = [
  {
    strands: 160,
    p: [
      [-13, -6.5, -1],
      [-3.5, -6, 2.5],
      [-0.5, 4.5, -1.5],
      [13, 4, -3],
    ],
    spread: 1,
    focus: 0.42,
    twist: 5,
    intensity: 1,
    colors: ['#cbf53f', '#f2ff9a', '#5fd3c4'],
  },
  {
    strands: 80,
    p: [
      [-13, 1.5, -3],
      [-5, -3.5, 0],
      [4, 5.5, 1],
      [13, -0.5, -5],
    ],
    spread: 0.8,
    focus: 0.55,
    twist: 3.5,
    intensity: 0.55,
    colors: ['#a6e83a', '#d9ff6a', '#6fb7ff'],
  },
  {
    strands: 50,
    p: [
      [-12, -8.5, -4],
      [-2, -0.5, -2],
      [4, -2.5, -2],
      [14, 3.5, -6],
    ],
    spread: 1.7,
    focus: 0.46,
    twist: 2.5,
    intensity: 0.22,
    colors: ['#cbf53f', '#e9ff8f', '#5fd3c4'],
  },
];

function bezier(p, t, out) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  out.set(
    a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0],
    a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1],
    a * p[0][2] + b * p[1][2] + c * p[2][2] + d * p[3][2],
  );
  return out;
}

function buildBand(band, density, points) {
  const strands = Math.max(12, Math.round(band.strands * density));
  const count = strands * points;
  const aT = new Float32Array(count);
  const aRand = new Float32Array(count * 3);
  const index = new Uint32Array(strands * (points - 1) * 2);
  let k = 0;
  for (let s = 0; s < strands; s++) {
    // Çizgilerin çoğu bandın ortasında toplansın.
    const across = (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
    const r1 = Math.random();
    const r2 = Math.random();
    for (let j = 0; j < points; j++) {
      const i = s * points + j;
      aT[i] = j / (points - 1);
      aRand[i * 3] = across;
      aRand[i * 3 + 1] = r1;
      aRand[i * 3 + 2] = r2;
      if (j < points - 1) {
        index[k++] = i;
        index[k++] = i + 1;
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  geo.setAttribute('aRand', new THREE.BufferAttribute(aRand, 3));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);

  const uniforms = {
    uTime: { value: 0 },
    uSpread: { value: band.spread },
    uFocus: { value: band.focus },
    uIntensity: { value: band.intensity },
    uTwist: { value: band.twist },
    uP0: { value: new THREE.Vector3(...band.p[0]) },
    uP1: { value: new THREE.Vector3(...band.p[1]) },
    uP2: { value: new THREE.Vector3(...band.p[2]) },
    uP3: { value: new THREE.Vector3(...band.p[3]) },
    uColA: { value: new THREE.Color(band.colors[0]) },
    uColB: { value: new THREE.Color(band.colors[1]) },
    uColC: { value: new THREE.Color(band.colors[2]) },
  };
  // depthTest açık: şeritler kameranın 14 birim gerisinde durur, öndeki nesneler onları örter.
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  lines.renderOrder = -10;
  return { lines, uniforms, band };
}

export function createRibbons({ quality }) {
  const group = new THREE.Group();
  group.name = 'ribbons';
  const points = quality.low ? 96 : 150;
  const bands = BANDS.map((b) => buildBand(b, quality.low ? 0.55 : 1, points));
  bands.forEach((b) => group.add(b.lines));

  // Odak noktasında yumuşak bir pus (bloom olmayan cihazlarda parlamayı taklit eder).
  const hazeUniforms = { uColor: { value: new THREE.Color('#b8f03a') }, uIntensity: { value: 0.16 } };
  const haze = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShaderMaterial({
      uniforms: hazeUniforms,
      vertexShader: HAZE_VERT,
      fragmentShader: HAZE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  haze.renderOrder = -11;
  haze.frustumCulled = false;
  bezier(BANDS[0].p, BANDS[0].focus, haze.position);
  haze.position.z -= 2;
  group.add(haze);

  const wobble = new THREE.Vector3();
  return {
    group,
    // params: { x, y, rot, scale, spread, intensity }
    update(time, params, hazeBoost) {
      bands.forEach(({ uniforms, band }, i) => {
        uniforms.uTime.value = time * (1 + i * 0.15);
        uniforms.uSpread.value = band.spread * params.spread;
        uniforms.uIntensity.value = band.intensity * params.intensity;
        wobble.set(Math.sin(time * 0.21 + i) * 0.5, Math.cos(time * 0.17 + i * 2) * 0.45, 0);
        uniforms.uP1.value.set(band.p[1][0], band.p[1][1], band.p[1][2]).add(wobble);
        uniforms.uP2.value.set(band.p[2][0], band.p[2][1], band.p[2][2]).sub(wobble);
      });
      hazeUniforms.uIntensity.value = 0.01 * params.intensity * hazeBoost;
      group.position.x = params.x;
      group.position.y = params.y;
      group.rotation.z = params.rot;
      group.scale.setScalar(params.scale);
    },
  };
}

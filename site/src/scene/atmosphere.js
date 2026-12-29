import * as THREE from 'three';

// Kamera yolu boyunca dağılmış toz parçacıkları ve yavaşça dönen tel kafes "teknoloji" şekilleri.
// Kamera istasyonlar arasında uçarken derinlik (paralaks) hissini bunlar verir.

const DUST_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  attribute float aSize;
  attribute float aSeed;
  varying float vA;
  varying float vTint;
  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.2 + aSeed * 30.0) * 0.35;
    p.x += cos(uTime * 0.15 + aSeed * 20.0) * 0.35;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float dist = -mv.z;
    gl_PointSize = min(aSize * uPixel * (26.0 / max(dist, 0.5)), 22.0 * uPixel);
    vA = smoothstep(90.0, 12.0, dist) * smoothstep(0.4, 2.5, dist)
      * (0.35 + 0.65 * abs(sin(uTime * 0.7 + aSeed * 50.0)));
    vTint = fract(aSeed * 7.31);
  }
`;

const DUST_FRAG = /* glsl */ `
  varying float vA;
  varying float vTint;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    vec3 col = mix(vec3(0.86, 0.95, 0.72), vec3(0.8, 0.96, 0.25), step(0.7, vTint));
    gl_FragColor = vec4(col * a * vA * 0.6, 1.0);
    #include <colorspace_fragment>
  }
`;

export function createDust({ quality, zRange = [-270, 25] }) {
  const count = quality.low ? 650 : 1600;
  const pos = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 64;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 34;
    pos[i * 3 + 2] = zRange[0] + Math.random() * (zRange[1] - zRange[0]);
    size[i] = 0.6 + Math.pow(Math.random(), 3) * 2.6;
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const uniforms = { uTime: { value: 0 }, uPixel: { value: 1 } };
  const points = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: DUST_VERT,
      fragmentShader: DUST_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  points.frustumCulled = false;
  return {
    object: points,
    update(time, pixelRatio) {
      uniforms.uTime.value = time;
      uniforms.uPixel.value = pixelRatio;
    },
  };
}

export function createFloaters({ quality, zRange = [-260, 10] }) {
  const group = new THREE.Group();
  const geos = [
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.55, 0)),
    new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.5, 0)),
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.7, 0.7, 0.7)),
    new THREE.EdgesGeometry(new THREE.TetrahedronGeometry(0.55, 0)),
  ];
  const mat = new THREE.LineBasicMaterial({
    color: '#cbf53f',
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const items = [];
  const n = quality.low ? 16 : 26;
  for (let i = 0; i < n; i++) {
    const m = new THREE.LineSegments(geos[i % geos.length], mat);
    const side = i % 2 ? 1 : -1;
    m.position.set(
      side * (7 + Math.random() * 11),
      (Math.random() - 0.5) * 14,
      zRange[1] - (i / n) * (zRange[1] - zRange[0]) - Math.random() * 6,
    );
    const s = 0.6 + Math.random() * 1.4;
    m.scale.setScalar(s);
    m.userData.spin = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.5);
    m.userData.baseY = m.position.y;
    m.userData.phase = Math.random() * 10;
    group.add(m);
    items.push(m);
  }
  return {
    object: group,
    update(time) {
      for (const m of items) {
        m.rotation.set(time * m.userData.spin.x, time * m.userData.spin.y, time * m.userData.spin.z);
        m.position.y = m.userData.baseY + Math.sin(time * 0.4 + m.userData.phase) * 0.4;
      }
    },
  };
}

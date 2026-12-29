import {
  BufferGeometry, Color, Curve, Group, Line, LineBasicMaterial, Mesh,
  MeshBasicMaterial, SphereGeometry, TubeGeometry, Vector3,
} from 'three';

const TAU = Math.PI * 2;
const styles = {
  hero: { radius: 2.65, flatten: 0.61, tilt: 0.74, speed: 0.24 },
  lab: { radius: 1.93, flatten: 0.73, tilt: 1.15, speed: 0.43 },
  orb: { radius: 1.91, flatten: 0.89, tilt: 0.56, speed: 0.31 },
};
const palette = [0xd6fa86, 0x78d9cd, 0xbec9ff];

export function createOrbits({ kind, quality }) {
  const { radius, flatten, tilt, speed } = styles[kind];
  const group = new Group();
  group.name = `kampusai-orbits-${kind}`;
  const satelliteGeometry = new SphereGeometry(kind === 'lab' ? 0.067 : 0.045, 8, 6);
  const tracks = [];
  for (let i = 0; i < (quality.low ? 2 : 3); i++) {
    const ring = new Group();
    const curve = new Curve();
    const scale = 0.92 + 0.16 * i;
    const phase = i * 1.92;
    curve.getPoint = (t, result = new Vector3()) => {
      const angle = t * TAU + phase;
      return result.set(
        Math.cos(angle) * radius * scale,
        Math.sin(angle) * radius * flatten * scale,
        Math.sin(angle * 2) * 0.15,
      );
    };
    const color = new Color(palette[i]);
    const thin = new Line(
      new BufferGeometry().setFromPoints(curve.getPoints(quality.low ? 32 : 64)),
      new LineBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false }),
    );
    const arcCurve = new Curve();
    arcCurve.getPoint = (t, result) => curve.getPoint(t * 0.28, result);
    const arc = new Mesh(
      new TubeGeometry(arcCurve, quality.low ? 16 : 28, 0.014, 5, false),
      new MeshBasicMaterial({ color, transparent: true, opacity: 0.68, depthWrite: false }),
    );
    const satellite = new Mesh(satelliteGeometry, new MeshBasicMaterial({ color }));
    ring.add(thin, arc, satellite);
    group.add(ring);
    tracks.push({ ring, curve, satellite, phase });
  }
  const update = (time, progress = 0) => {
    tracks.forEach(({ ring, curve, satellite, phase }, i) => {
      ring.rotation.set(tilt + 0.22 * Math.sin(time * 0.34 + phase), 0.17 * Math.cos(time * 0.41 + phase), phase + time * speed * (i === 1 ? -1 : 1));
      if (kind === 'lab') ring.rotation.z += progress * 0.55;
      curve.getPoint((0.28 + time * speed * 0.18) % 1, satellite.position);
    });
  };
  update(0);
  return { group, update };
}

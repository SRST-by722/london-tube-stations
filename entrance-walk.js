import { Vector3 } from 'three';

// The route coordinates mark feet in the selected platform's metre frame.
export function entranceWalk(frame, route) {
  const eyeHeight = 1.59;
  const speed = 1.65;
  const points = route.map(([x,y,z]) => frame.localToWorld(new Vector3(x,y + eyeHeight,z)));
  const distances = [0];
  for (let i = 1; i < points.length; i++) {
    const step = points[i].distanceTo(points[i - 1]);
    if (step < 0.001) throw new Error('Repeated entrance route point');
    distances.push(distances[i - 1] + step);
  }
  const length = distances.at(-1);
  function sample(metres) {
    const d = Math.max(0, Math.min(metres, length));
    let i = 1;
    while (i < points.length - 1 && distances[i] < d) i++;
    return points[i - 1].clone().lerp(points[i], (d - distances[i - 1]) / (distances[i] - distances[i - 1]));
  }
  function at(metres) {
    const eye = sample(metres);
    const forward = sample(metres + 1.45).sub(sample(metres - 0.30)).normalize();
    const target = eye.clone().addScaledVector(forward, 1.65);
    target.y -= 0.10;
    return {eye, target};
  }
  return {length, speed, at};
}

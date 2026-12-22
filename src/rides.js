// Rides are fixed routes: a swing, a slide, or a climb that someone follows.
// The princess and her park friends share them. Nothing here touches the page.
import { add, distance, moveToward, v } from './geometry.js';

// Points along a smooth curve: [start, control, control, end, control, control, end, …].
export function curve(points, steps = 16) {
  const result = [points[0]];
  for (let i = 0; i + 3 < points.length; i += 3) {
    const [a, b, c, d] = points.slice(i, i + 4);
    for (let step = 1; step <= steps; step++) {
      const t = step / steps;
      const s = 1 - t;
      const at = (key) => s * s * s * a[key] + 3 * s * s * t * b[key] + 3 * s * t * t * c[key] + t * t * t * d[key];
      result.push(v(at('x'), at('y')));
    }
  }
  return result;
}

// legs: [{ points, speed, gain, pose }]. `safe` is the walkable spot used if the ride is cut short.
export function startRide(kind, legs, safe, end = safe) {
  return { kind, legs, leg: 0, next: 1, speed: legs[0].speed, pos: v(legs[0].points[0].x, legs[0].points[0].y), pose: legs[0].pose, safe, end, time: 0 };
}

// Moves the rider along. Returns true once the last leg is finished.
export function stepRide(ride, delta) {
  ride.time += delta;
  let leg = ride.legs[ride.leg];
  ride.speed += (leg.gain ?? 0) * delta;
  let step = ride.speed * delta;
  while (leg) {
    const target = leg.points[ride.next];
    if (target) {
      const length = distance(ride.pos, target);
      ride.pos = moveToward(ride.pos, target, step);
      if (length > step) return false;
      step -= length;
      ride.next += 1;
    } else {
      ride.leg += 1;
      leg = ride.legs[ride.leg];
      if (leg) {
        Object.assign(ride, { next: 1, speed: leg.speed, pose: leg.pose, pos: v(leg.points[0].x, leg.points[0].y) });
      }
    }
  }
  return true;
}

export const swingSway = (time) => {
  const sway = Math.sin(time * 2.4);
  return v(sway * 12, -Math.abs(sway) * 5);
};

/* ---------- Walking along a route by hand, like the tower stairs ---------- */

export const routeLength = (points) => points.slice(1).reduce((sum, point, i) => sum + distance(points[i], point), 0);

export function routePoint(points, along) {
  let left = along;
  for (let i = 1; i < points.length; i++) {
    const length = distance(points[i - 1], points[i]);
    if (left <= length || i === points.length - 1) {
      const t = length ? Math.min(1, Math.max(0, left / length)) : 0;
      const tangent = v((points[i].x - points[i - 1].x) / length, (points[i].y - points[i - 1].y) / length);
      return { pos: add(points[i - 1], v(tangent.x * length * t, tangent.y * length * t)), tangent };
    }
    left -= length;
  }
  return { pos: points[0], tangent: v(0, -1) };
}

import { Box2, Vector2 } from "three";
import type { Font } from "three/addons/loaders/FontLoader.js";

interface Edge {
  a: Vector2;
  b: Vector2;
}
const clearance = (point: Vector2, edges: Edge[]) => {
  let min = Number.POSITIVE_INFINITY;
  for (const { a, b } of edges) {
    const dx = b.x - a.x,
      dy = b.y - a.y;
    const t = Math.max(
      0,
      Math.min(
        1,
        ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy)
      )
    );
    min = Math.min(
      min,
      Math.hypot(point.x - a.x - t * dx, point.y - a.y - t * dy)
    );
  }
  return min;
};

// Intersect each scan line with the outline and its counters. Even/odd pairs
// are solid spans. Score their centers by distance to every outline edge.
const candidates = (edges: Edge[], bounds: Box2) => {
  const points = [];
  const height = bounds.max.y - bounds.min.y;
  for (let row = 0; row < 48; row += 1) {
    const fraction = (row + 0.5) / 48;
    const y = bounds.min.y + height * fraction;
    const xs = [];
    for (const { a, b } of edges) {
      if (a.y > y !== b.y > y) {
        xs.push(a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y));
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i += 2) {
      const point = new Vector2((xs[i - 1] + xs[i]) / 2, y);
      const radius = clearance(point, edges);
      points.push({ fraction, point, radius });
    }
  }
  return points;
};

const glyphMounts = (font: Font, char: string) => {
  const shapes = font.generateShapes(char, 1);
  const options = shapes.flatMap((shape) => {
    const { holes, shape: outer } = shape.extractPoints(16);
    const edges = [outer, ...holes].flatMap((loop) =>
      loop
        .map((a, i) => ({ a, b: loop[(i + 1) % loop.length] }))
        .filter(({ a, b }) => !a.equals(b))
    );
    return candidates(edges, new Box2().setFromPoints(outer));
  });
  return [0.2, 0.8].flatMap((target) => {
    const score = (p: (typeof options)[number]) =>
      Math.min(p.radius, 0.075) - Math.abs(p.fraction - target) * 0.13;
    const band = options.filter((p) => Math.abs(p.fraction - target) < 0.22);
    if (!band.length) {
      return [];
    }
    let [best] = band;
    for (const point of band) {
      if (score(point) > score(best)) {
        best = point;
      }
    }
    return [best];
  });
};

// Match FontLoader's horizontal advance before TextGeometry.center().
export const mountPoints = (font: Font, text: string, size: number) => {
  let advance = 0;
  return [...text].flatMap((char) => {
    const offset = advance;
    advance += font.data.glyphs[char].ha / font.data.resolution;
    return glyphMounts(font, char).map(({ point, radius }) => ({
      radius: Math.min(0.032, radius * size * 0.72),
      x: (point.x + offset) * size,
      y: point.y * size,
    }));
  });
};

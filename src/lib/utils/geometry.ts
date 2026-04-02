import type { Point, Quadrilateral } from '../../types/scan';

/** Euclidean distance between two points */
export function distance(a: Point, b: Point): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

/** Order 4 points as: topLeft, topRight, bottomRight, bottomLeft */
export function orderPoints(points: Point[]): Quadrilateral {
  // Sum of x+y: smallest = topLeft, largest = bottomRight
  // Diff of y-x: smallest = topRight, largest = bottomLeft
  const sorted = [...points];
  sorted.sort((a, b) => (a.x + a.y) - (b.x + b.y));
  const topLeft = sorted[0]!;
  const bottomRight = sorted[3]!;

  sorted.sort((a, b) => (a.y - a.x) - (b.y - b.x));
  const topRight = sorted[0]!;
  const bottomLeft = sorted[3]!;

  return { topLeft, topRight, bottomRight, bottomLeft };
}

/** Check if two quadrilaterals are within a pixel tolerance */
export function quadsAreClose(
  a: Quadrilateral,
  b: Quadrilateral,
  tolerance: number,
): boolean {
  const corners: (keyof Quadrilateral)[] = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'];
  return corners.every((key) => distance(a[key], b[key]) < tolerance);
}

/** Calculate the area of a quadrilateral using the shoelace formula */
export function quadArea(q: Quadrilateral): number {
  const pts = [q.topLeft, q.topRight, q.bottomRight, q.bottomLeft];
  let area = 0;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    area += pts[i]!.x * pts[j]!.y;
    area -= pts[j]!.x * pts[i]!.y;
  }
  return Math.abs(area) / 2;
}

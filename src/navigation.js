// Shortest paths on the 16-pixel walking grid of one room.
import { v } from './geometry.js';

const COLUMNS = 58;
const ROWS = 44;
const CELL = 16;
const DIAGONAL = Math.SQRT2;
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export const cellOf = (pos) => v(Math.floor(pos.x / CELL), Math.floor(pos.y / CELL));
export const cellCenter = (cell) => v(cell.x * CELL + CELL / 2, cell.y * CELL + CELL / 2);

export class WalkGrid {
  constructor(isOpen) {
    this.open = new Uint8Array(COLUMNS * ROWS);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLUMNS; x++) this.open[y * COLUMNS + x] = isOpen(cellCenter(v(x, y))) ? 1 : 0;
    }
  }

  isOpen(cell) {
    return cell.x >= 0 && cell.y >= 0 && cell.x < COLUMNS && cell.y < ROWS && this.open[cell.y * COLUMNS + cell.x] === 1;
  }

  nearestOpen(pos) {
    let closest = v(pos.x, pos.y);
    let best = Infinity;
    for (let x = 0; x < COLUMNS; x++) {
      for (let y = 0; y < ROWS; y++) {
        if (!this.open[y * COLUMNS + x]) continue;
        const point = cellCenter(v(x, y));
        const away = (pos.x - point.x) ** 2 + (pos.y - point.y) ** 2;
        if (away < best) {
          closest = point;
          best = away;
        }
      }
    }
    return closest;
  }

  // Cell centers from start to goal, including both, or [] when unreachable.
  path(start, goal) {
    if (!this.isOpen(start) || !this.isOpen(goal)) return [];
    const from = start.y * COLUMNS + start.x;
    const to = goal.y * COLUMNS + goal.x;
    const cost = new Float64Array(COLUMNS * ROWS).fill(Infinity);
    const parent = new Int32Array(COLUMNS * ROWS).fill(-1);
    const done = new Uint8Array(COLUMNS * ROWS);
    const queue = new MinQueue();
    const estimate = (x, y) => {
      const dx = Math.abs(goal.x - x);
      const dy = Math.abs(goal.y - y);
      return Math.max(dx, dy) + (DIAGONAL - 1) * Math.min(dx, dy);
    };
    cost[from] = 0;
    queue.push(from, estimate(start.x, start.y));
    while (queue.size) {
      const current = queue.pop();
      if (current === to) break;
      if (done[current]) continue;
      done[current] = 1;
      const x = current % COLUMNS;
      const y = Math.floor(current / COLUMNS);
      for (const [dx, dy] of STEPS) {
        if (!this.isOpen(v(x + dx, y + dy))) continue;
        // Never cut a corner between two blocked cells.
        if (dx && dy && (!this.isOpen(v(x + dx, y)) || !this.isOpen(v(x, y + dy)))) continue;
        const next = (y + dy) * COLUMNS + x + dx;
        const total = cost[current] + (dx && dy ? DIAGONAL : 1);
        if (total < cost[next]) {
          cost[next] = total;
          parent[next] = current;
          queue.push(next, total + estimate(x + dx, y + dy));
        }
      }
    }
    if (cost[to] === Infinity) return [];
    const points = [];
    for (let at = to; at !== -1; at = parent[at]) points.push(cellCenter(v(at % COLUMNS, Math.floor(at / COLUMNS))));
    return points.reverse();
  }
}

class MinQueue {
  constructor() {
    this.heap = [];
  }

  get size() {
    return this.heap.length;
  }

  push(value, priority) {
    const { heap } = this;
    let i = heap.length;
    heap.push({ value, priority });
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (heap[up].priority <= heap[i].priority) break;
      [heap[up], heap[i]] = [heap[i], heap[up]];
      i = up;
    }
  }

  pop() {
    const { heap } = this;
    const top = heap[0].value;
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        let least = i;
        for (const child of [i * 2 + 1, i * 2 + 2]) {
          if (child < heap.length && heap[child].priority < heap[least].priority) least = child;
        }
        if (least === i) break;
        [heap[least], heap[i]] = [heap[i], heap[least]];
        i = least;
      }
    }
    return top;
  }
}

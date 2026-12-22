import { Builder } from './shapes.js';

export function buildPrincess() {
  const b = new Builder();
  const skin = '#f6d5bb';
  const hair = '#65443b';
  const dress = '#d979a4';
  const feet = [-0.18, 0.18].map((x) => b.box(0.22, 0.18, 0.36, '#a2577c', [x, 0, 0.05]));
  b.cyl(0.2, 0.58, 0.95, dress, [0, 0.12, 0]);
  b.cyl(0.25, 0.25, 0.08, '#f4dab4', [0, 0.88, 0]);
  b.cyl(0.2, 0.24, 0.35, dress, [0, 0.95, 0]);
  for (const x of [-0.36, 0.36]) b.cyl(0.07, 0.07, 0.6, skin, [x, 0.66, 0], { rz: x });
  b.ball(0.36, skin, [0, 1.62, 0]);
  b.ball(0.4, hair, [0, 1.7, -0.1]);
  b.ball(0.34, hair, [0, 1.35, -0.22], { scale: [1.05, 1.4, 0.7] });
  b.ball(0.2, hair, [-0.12, 1.92, 0.16], { scale: [1.5, 0.6, 1] });
  for (const x of [-0.13, 0.13]) {
    b.ball(0.045, '#554254', [x, 1.64, 0.34]);
    b.ball(0.06, '#e9a8a2', [x * 1.7, 1.52, 0.29]);
  }
  b.flat('crown', 0.2, 0.12, '#f0c566', [0, 2.16, 0]);
  return { group: b.group, feet };
}

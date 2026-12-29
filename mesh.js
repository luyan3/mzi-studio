// Angles exposed by this module are degrees. A field is a [real, imaginary] pair.
// Classic script + CommonJS keeps the same engine usable via file:// and node:test.
const Mesh = (() => {
  "use strict";
  const size = 6;
  const radians = Math.PI / 180;
  const cells = [];
  const layers = Array.from({ length: size }, (_, layer) => {
    const row = [];
    for (let top = layer % 2; top + 1 < size; top += 2) {
      const cell = Object.freeze({ index: cells.length, layer, top });
      cells.push(cell);
      row.push(cell);
    }
    return Object.freeze(row);
  });
  Object.freeze(layers);
  Object.freeze(cells);

  const power = ([x, y]) => x * x + y * y;
  const phase = ([x, y]) => Math.atan2(y, x) / radians;
  const wrap = x => ((x % 360) + 360) % 360;

  function shift([x, y], angle) {
    const c = Math.cos(angle * radians);
    const s = Math.sin(angle * radians);
    return [x * c - y * s, x * s + y * c];
  }

  // Symmetric lossless coupler with a +i cross amplitude. k is cross POWER.
  function couple([a, b], [c, d], k) {
    const s = Math.sqrt(k);
    const t = Math.sqrt(1 - k);
    return [[t * a - s * d, t * b + s * c], [t * c - s * b, t * d + s * a]];
  }

  function mzi(u, v, { theta, phi }, k) {
    const [a, b] = couple(shift(u, phi), v, k);
    const arms = [shift(a, theta), b];
    return { arms, out: couple(arms[0], arms[1], k) };
  }

  function through(theta, k) {
    return 1 - 4 * k * (1 - k) * Math.cos(theta * radians / 2) ** 2;
  }

  function propagate({ phases, k, source }, input = source) {
    const fields = Array.from({ length: size }, (_, i) => [Number(i === input), 0]);
    const states = [fields.slice()];
    const arms = [];
    for (const layer of layers) {
      for (const { top, index } of layer) {
        const block = mzi(fields[top], fields[top + 1], phases[index], k);
        arms.push(block.arms);
        [fields[top], fields[top + 1]] = block.out;
      }
      states.push(fields.slice());
    }
    return { states, arms, out: fields };
  }

  function transfer(config) {
    const columns = Array.from({ length: size }, (_, i) => propagate(config, i).out);
    return columns.map((_, row) => columns.map(col => col[row]));
  }

  const clone = config => ({ ...config, phases: config.phases.map(p => ({ ...p })) });
  const efficiency = config => power(propagate(config).out[config.target]);

  // A path either traverses the chosen phase shifter once or bypasses it.
  // Thus z(x) = A exp(ix) + B. Two complex evaluations give A and B exactly.
  function response(config, index, key) {
    const copy = clone(config);
    copy.phases[index][key] = 0;
    const zero = propagate(copy).out;
    copy.phases[index][key] = 180;
    const pi = propagate(copy).out;
    return zero.map(([x, y], i) => {
      const [u, v] = pi[i];
      const a = [(x - u) / 2, (y - v) / 2];
      const b = [(x + u) / 2, (y + v) / 2];
      const mean = power(a) + power(b);
      const depth = 2 * Math.sqrt(power(a) * power(b));
      const peak = depth > 1e-14 ? wrap(phase(b) - phase(a)) : null;
      const at = angle => peak === null ? mean : mean + depth * Math.cos((angle - peak) * radians);
      return { mean, depth, peak, at };
    });
  }

  // A monotone walk needs at most N-1 adjacent swaps with one possible initial wait.
  // Bar is attainable at 180 deg for any k. Cross is exact only for k = 0.5.
  function pathRoute(config) {
    const copy = clone(config);
    let pos = copy.source;
    for (const layer of layers) {
      const cell = layer.find(c => c.top === pos || c.top + 1 === pos);
      if (!cell) continue;
      const step = cell.top === pos ? 1 : -1;
      const swap = Math.sign(copy.target - pos) === step;
      copy.phases[cell.index].theta = swap ? 0 : 180;
      if (swap) pos += step;
    }
    return copy;
  }

  function optimize(config) {
    let best = clone(config);
    let score = efficiency(best);
    const history = [score];
    let method = "held";
    const order = cells.map(c => c.index);
    // Start from both the current circuit and a geometric bar/cross route.
    // For imperfect splitters, interference can outperform the latter.
    for (const trial of [clone(config), pathRoute(config)]) {
      if (score >= 1 - 1e-11) break;
      let current = efficiency(trial);
      if (current > score + 1e-14) {
        best = clone(trial);
        method = "path";
        history.push(score = current);
      }
      for (let pass = 0; pass < 24 && current < 1 - 1e-11; pass++) {
        const before = current;
        for (const i of order.reverse()) {
          for (const key of ["phi", "theta"]) {
            const { peak } = response(trial, i, key)[config.target];
            if (peak !== null) trial.phases[i][key] = peak;
          }
        }
        current = efficiency(trial);
        if (current > score + 1e-14) {
          best = clone(trial);
          method = "sweep";
          history.push(score = current);
        }
        if (current - before < 1e-10) break;
      }
    }
    return { config: best, method, history };
  }

  function preset(name, random = Math.random) {
    const base = { source: 2, target: 4, k: 0.5 };
    if (name === "interference") {
      const theta = [66, 102, 125, 87, 90, 108, 76, 106, 54, 90, 98, 111, 78, 93, 129];
      const phi = [0, 0, 0, 0, 0, 0, 75, 0, 45, 305, 10, 210, 95, 20, 60];
      return { ...base, phases: cells.map((_, i) => ({ theta: theta[i], phi: phi[i] })) };
    }
    if (name === "random") {
      const draw = () => Math.floor(random() * 360);
      return { ...base, phases: cells.map(() => ({ theta: draw(), phi: draw() })) };
    }
    const angles = { cross: 0, balanced: 90, bar: 180 };
    if (!Object.hasOwn(angles, name)) throw new Error("Unknown preset");
    return { ...base, phases: cells.map(() => ({ theta: angles[name], phi: 0 })) };
  }

  function parse(text) {
    const data = JSON.parse(text);
    const port = x => Number.isInteger(x) && x >= 0 && x < size;
    const angle = x => Number.isFinite(x) && x >= 0 && x <= 360;
    if (data?.schema !== "mzi-studio/v1" ||
        !port(data.source) || !port(data.target) ||
        !Number.isFinite(data.k) || data.k < 0.35 || data.k > 0.65 ||
        !Array.isArray(data.phases) || data.phases.length !== cells.length ||
        !data.phases.every(p => angle(p?.theta) && angle(p?.phi))) {
      throw new Error("Invalid MZI Studio configuration");
    }
    return {
      source: data.source, target: data.target, k: data.k,
      phases: data.phases.map(({ theta, phi }) => ({ theta, phi }))
    };
  }

  const serialize = config => JSON.stringify({ schema: "mzi-studio/v1", ...config }, null, 2);
  return Object.freeze({ size, cells, layers, power, phase, mzi, through, propagate,
    transfer, response, efficiency, pathRoute, optimize, preset, parse, serialize, clone });
})();

if (typeof module !== "undefined" && module.exports) module.exports = Mesh;

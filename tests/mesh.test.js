"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../mesh.js");

function close(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(expected - actual) < tolerance, `${actual} vs ${expected}`);
}
function field(z, re, im) {
  close(z[0], re);
  close(z[1], im);
}
function randomCircuit(k) {
  let seed = 4321;
  const c = M.preset("random", () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  });
  c.k = k;
  return c;
}

test("six alternating layers pair adjacent waveguides exactly once per layer", () => {
  assert.deepEqual(M.layers.map(layer => layer.map(c => c.top)),
    [[0,2,4], [1,3], [0,2,4], [1,3], [0,2,4], [1,3]]);
  assert.deepEqual(M.cells.map(c => c.index), Array.from({length:15}, (_,i) => i));
});

test("MZI phase convention preserves the +i cross amplitude and input phase", () => {
  const first = [1,0], off = [0,0];
  const upper = (theta, phi) => M.mzi(first,off,{theta,phi},.5).out;
  const lower = (theta, phi) => M.mzi(off,first,{theta,phi},.5).out;
  field(upper(0,0)[0], 0,0);
  field(upper(0,0)[1], 0,1);
  field(upper(0,90)[1], -1,0);
  field(lower(0,90)[0], 0,1);
  field(upper(180,0)[0], -1,0);
  field(lower(180,0)[1], 1,0);
  field(upper(90,0)[0], -.5,.5);
  field(upper(90,0)[1], -.5,.5);
});

test("coherent inputs can cancel an output even at a 50/50 power split", () => {
  const light = [Math.SQRT1_2,0];
  const {out} = M.mzi(light,light,{theta:90,phi:180},.5);
  close(M.power(out[0]),0);
  close(M.power(out[1]),1);
});

test("single-cell through power follows analytic formula for unequal splitting", () => {
  for (const k of [.35,.47,.5,.65]) {
    for (const theta of [0,23,91,173,180,251,360]) {
      const { out } = M.mzi([1,0],[0,0],{theta,phi:41},k);
      close(M.power(out[0]),M.through(theta,k));
      close(M.power(out[1]),1 - M.through(theta,k));
    }
  }
  close(M.through(0,.65),.09);
});

test("mesh states conserve power at every layer and every individual cell", () => {
  for (const k of [.35,.5,.523,.65]) {
    for (let input=0; input<M.size; input++) {
      const {states, arms} = M.propagate(randomCircuit(k),input);
      const total = fields => fields.reduce((s,z) => s + M.power(z),0);
      for (const state of states) close(total(state),1);
      for (const {top,index,layer} of M.cells) {
        const pair = l => total(states[l].slice(top,top+2));
        close(pair(layer), pair(layer+1));
        close(pair(layer), total(arms[index]));
      }
    }
  }
});

test("the complex transfer matrix obeys U†U = I, including imperfect couplers", () => {
  for (const k of [.35,.5,.61,.65]) {
    const u = M.transfer(randomCircuit(k));
    for (let j=0; j<M.size; j++) for (let l=0; l<M.size; l++) {
      let re = 0, im = 0;
      for (const row of u) {
        const [a,b] = row[j], [c,d] = row[l];
        re += a*c + b*d;
        im += a*d - b*c;
      }
      close(re, Number(j===l));
      close(im,0);
    }
  }
});

test("all-bar preserves power ports and all-cross reverses their order", () => {
  for (const name of ["bar","cross"]) {
    M.transfer(M.preset(name)).forEach((row,i) => row.forEach((z,j) => {
      close(M.power(z), Number(i === (name === "bar" ? j : 5-j)));
    }));
  }
});

test("phase sweeps match full simulation for every MZI, both phases and every output", () => {
  const c = randomCircuit(.56);
  const before = M.clone(c);
  for (const {index} of M.cells) for (const key of ["theta","phi"]) {
    const responses = M.response(c,index,key);
    for (const angle of [0,47.3,90,180,201,325,360]) {
      const trial = M.clone(c);
      trial.phases[index][key] = angle;
      M.propagate(trial).out.forEach((z,i) => close(responses[i].at(angle),M.power(z)));
    }
    responses.forEach(({peak,mean,depth},i) => {
      if (peak === null) return close(depth,0);
      const trial = M.clone(c);
      trial.phases[index][key] = peak;
      close(M.power(M.propagate(trial).out[i]),mean+depth);
    });
  }
  assert.deepEqual(c,before);
});

test("switch routes and optimization reach all 36 ideal source-target pairs", () => {
  for (let source=0; source<M.size; source++) for (let target=0; target<M.size; target++) {
    const c = { ...randomCircuit(.5), source, target };
    close(M.efficiency(M.pathRoute(c)),1);
    close(M.efficiency(M.optimize(c).config),1,1e-9);
  }
});

test("on imbalanced devices the solver keeps the best result, even at a structural limit", () => {
  // From the first to the sixth guide only one path has time for five crossings.
  // Six effective layers offer no second coherent route for this pair.
  const c = { ...randomCircuit(.65), source:0, target:5 };
  const before = M.clone(c);
  const { config, history } = M.optimize(c);
  close(M.efficiency(config), (4 * .65 * .35) ** 5);
  close(history[0], M.efficiency(c));
  close(history.at(-1), M.efficiency(config));
  history.slice(1).forEach((value,i) => assert.ok(value > history[i]));
  assert.deepEqual(before,c);
  assert.equal(M.optimize(M.pathRoute(c)).method,"held");
});

test("JSON round trips keep complex fields and reject malformed or invalid settings", () => {
  const c = M.optimize(randomCircuit(.58)).config;
  const encoded = M.serialize(c);
  assert.deepEqual(M.parse(encoded),c);
  const obj = JSON.parse(encoded);
  const bad = changes => assert.throws(() => M.parse(JSON.stringify({...obj, ...changes})));
  for (const k of [.3,.68,"0.5",false,null]) bad({k});
  for (const source of [-1,1.5,6,null,"1"]) bad({source});
  bad({target:20});
  bad({schema:"mzi-studio/v2"});
  bad({phases:c.phases.slice(1)});
  for (const entry of [null,{}, {theta:-1,phi:0},{theta:0,phi:361},{theta:"0",phi:0}]) {
    bad({phases:[entry,...c.phases.slice(1)]});
  }
  assert.throws(() => M.parse("not json"));
});

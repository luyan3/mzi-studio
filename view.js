/* SVGs are derived from numeric state and local labels. File inputs never supply markup. */
const View = (() => {
  "use strict";
  const icons = {
    help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M9 9a3 3 0 1 1 5 2.2c-1.3 1-2 1.2-2 3 M12 17v.2",
    upload: "M4 15v5h16v-5 M12 16V3m-5 5 5-5 5 5",
    download: "M4 15v5h16v-5 M12 3v12m-5-5 5 5 5-5",
    layers: "M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5",
    shuffle: "M2 6h3c6 0 7 12 13 12h4l-3-3m3 3-3 3 M2 18h3c2 0 3.5-1.5 5-4 M14 9c1-2 2-3 4-3h4l-3-3m3 3-3 3",
    reset: "M4 10a8 8 0 1 1 2 8 M4 4v6h6",
    undo: "M9 5 3 11l6 6 M3 11h11a7 7 0 0 1 7 7v1",
    mesh: "M2 6h2c4 0 4 12 8 12s4-12 8-12h2 M2 18h2c4 0 4-12 8-12s4 12 8 12h2",
    matrix: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    wave: "M2 12h2c3 0 3-9 5-9s3 18 6 18 2-9 6-9h1",
    device: "M4 7h6m4 0h6M10 4h4v6h-4z M4 17h2m4 0h10 M6 14h4v6H6z",
    pause: "M7 5h2v14H7z M15 5h2v14h-2z",
    play: "M7 4l13 8-13 8z",
    prev: "M15 6l-6 6 6 6",
    next: "M9 6l6 6-6 6",
    cross: "M3 6h2c6 0 7 12 14 12h2 M3 18h2c6 0 7-12 14-12h2",
    split: "M3 6h18 M3 18h18 M4 6c8 0 8 12 16 12 M4 18c8 0 8-12 16-12",
    bar: "M3 6h18 M3 18h18",
    arrow: "M3 12h18l-6-6m6 6-6 6",
    route: "M7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0 M7 6h9a3 3 0 1 1 0 6H7a3 3 0 1 0 0 6h14l-3-3m3 3-3 3",
    target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M12 1v4m0 14v4M1 12h4m14 0h4",
    close: "M5 5l14 14 M5 19 19 5"
  };
  function icon(name) {
    return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="${icons[name]}"/></svg>`;
  }
  const id = i => "M" + String(i + 1).padStart(2, "0");
  const percent = (p, decimals = 2) => (100 * Math.min(1, Math.max(0, p))).toFixed(decimals) + "%";
  const argument = value => Mesh.power(value) < 1e-16 ? "—" : Mesh.phase(value).toFixed(1) + "°";
  const label = (x, y, str, cls = "", anchor = "middle") =>
    `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="middle">${str}</text>`;
  const interactive = (what, i, name, pressed = false) =>
    `<g tabindex="0" role="button" data-action="${what}" data-id="${i}" aria-label="${name}" aria-pressed="${pressed}"><title>${name}</title>`;

  function flow({ config, result, selected, motion, vertical, t }) {
    // In the narrow layout transpose all geometry. Text is placed separately
    // so the labels remain upright in both orientations.
    const width = 904, height = 428, start = 80, pitch = 124;
    const rail = i => 54 + 64 * i;
    const pt = (x, y) => vertical ? [y, x * .73] : [x, y];
    const txt = (x, y, ...args) => label(...pt(x, y), ...args);
    const rect = (x, y, w, h, attrs) => {
      const [a, b] = pt(x, y);
      const [c, d] = pt(w, h);
      return `<rect x="${a}" y="${b}" width="${c}" height="${d}" ${attrs}/>`;
    };
    let under = "", guides = "", marks = "", panel = "";
    function trace(d, field, offset) {
      const p = Mesh.power(field);
      guides += `<path class="trace" d="${d}" stroke="#334353" stroke-width="2.4"/>`;
      if (p < 1e-10) return;
      const intensity = p ** 0.32;
      const w = 1.6 + 2.6 * intensity;
      guides += `<path class="trace" d="${d}" stroke="#33eac4" stroke-width="${w + 4}" opacity="${0.09 + intensity * .16}" filter="url(#glow)"/>
        <path class="trace" d="${d}" stroke="#58ffe0" stroke-width="${w}" opacity="${0.21 + intensity * .79}"/>`;
      if (motion && p > .002) {
        guides += `<path class="trace pulse" d="${d}" stroke="#e1fff7" stroke-width="2" stroke-dasharray="3 69" opacity="${.1 + intensity * .85}" style="animation-delay:-${(offset % 72) * 1.9 / 72}s"/>`;
      }
    }
    const line = (x, y, length) => `M${pt(x,y)} l${pt(length,0)}`;
    for (let row = 0; row < Mesh.size; row++) {
      const y = rail(row);
      trace(line(47, y, start - 47), result.states[0][row], 0);
      trace(line(width - start, y, start - 47), result.out[row], 33 + 6 * 156);
      for (const key of ["source", "target"]) {
        const first = key === "source";
        const x = first ? 32 : width - 32;
        const chosen = row === config[key];
        const name = t(key) + " " + (row + 1) + (first ? "" : " · " + percent(Mesh.power(result.out[row])));
        panel += interactive(key, row, name, chosen);
        panel += rect(x - 23, y - 24, 46, 48, 'rx="10" class="hit" fill="transparent"');
        panel += rect(x - 16, y - 18, 32, 36, `rx="9" fill="${chosen ? "#60efd0" : "#17212d"}" stroke="${chosen ? "#96ffe9" : "#344250"}"`);
        panel += txt(x, y + (vertical ? 0 : 1), (first ? "I" : "O") + (row + 1), chosen ? "dark" : "bold") + "</g>";
      }
    }
    if (!vertical) {
      panel += label(32, 17, "IN", "heading") + label(width - 32, 17, "OUT", "heading");
    }
    Mesh.layers.forEach((layer, l) => {
      const x = start + l * pitch;
      if (!vertical) panel += label(x + pitch / 2, 17, "0" + (l + 1), "heading");
      if (l % 2) {
        for (const row of [0, 5]) trace(line(x, rail(row), pitch), result.states[l][row], 33 + 156 * l);
      }
      for (const { index, top } of layer) {
        const y = rail(top) + 32;
        const active = index === selected;
        const live = result.arms[index].some(z => Mesh.power(z) > 1e-10);
        const { theta, phi } = config.phases[index];
        if (active) under += rect(x + 4, y - 43, 116, 86, 'rx="14" fill="#33291f" fill-opacity=".62" stroke="#df9e59" stroke-width="1.4"');
        const p = (dx, dy) => pt(x + dx, y + dy);
        for (let lane = 0; lane < 2; lane++) {
          const sign = lane === 0 ? -1 : 1;
          const upper = 32 * sign, gap = 4 * sign, arm = 18 * sign;
          const input = result.states[l][top + lane];
          const output = result.states[l + 1][top + lane];
          const offset = 33 + 156 * l;
          trace(`M${p(0,upper)} C${p(16,upper)} ${p(10,gap)} ${p(26,gap)}`, input, offset);
          trace(`M${p(26,gap)} C${p(38,gap)} ${p(33,arm)} ${p(47,arm)}
            L${p(77,arm)} C${p(91,arm)} ${p(86,gap)} ${p(98,gap)}`, result.arms[index][lane], offset + 40);
          trace(`M${p(98,gap)} C${p(114,gap)} ${p(108,upper)} ${p(124,upper)}`, output, offset + 116);
        }
        for (const dx of [26,98]) {
          marks += rect(x + dx - 3, y - 8, 6, 16,
            `rx="2.5" fill="${live ? "#235e56" : "#27323e"}" stroke="${live ? "#81edd6" : "#536173"}"`);
        }
        // A thin gold strip marks the internal phase shifter in each MZI.
        marks += rect(x + 50, y - 25, 24, 3, `rx="1.5" fill="${active ? "#ffc278" : live ? "#947750" : "#4a4a47"}"`);
        const description = `${id(index)} · θ ${+theta.toFixed(2)}° · φ ${+phi.toFixed(2)}°`;
        panel += interactive("cell", index, description, active);
        panel += rect(x + 3, y - 43, 118, 86, 'rx="14" class="hit" fill="transparent"');
        panel += txt(x + 62, y + (vertical ? 0 : 1), vertical ? index + 1 : id(index), active ? "warm" : live ? "bold" : "") + "</g>";
      }
    });
    const svg = `<svg class="circuit" viewBox="0 0 ${pt(width,height).join(" ")}" aria-label="${t("flow")}">
      <defs><filter id="glow" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="4"/></filter></defs>
      ${under}${guides}${marks}${panel}</svg>`;
    const legend = `<span><i class="active"></i>${t("light")}</span><span><i></i>${t("dark")}</span>
      <span><i class="chosen"></i>${t("choice")}</span><span class="tail">${t("flowHint")}</span>`;
    return { svg, legend };
  }

  function matrix({ config, vertical, t }) {
    const u = Mesh.transfer(config);
    const dx = vertical ? 66 : 92, dy = vertical ? 66 : 59;
    let body = "";
    u.forEach((row, i) => {
      const y = 48 + dy * i, x = 52 + dx * i;
      body += label(x + dx/2, 24, "I" + (i + 1), config.source === i ? "bright" : "heading");
      body += label(25, y + dy/2, "O" + (i + 1), config.target === i ? "bright" : "heading");
      row.forEach((z, j) => {
        const edge = 52 + dx * j;
        const p = Mesh.power(z);
        const chosen = config.source === j && config.target === i;
        body += interactive("pair", i * Mesh.size + j, `I${j+1} → O${i+1} · ${percent(p)} · ${argument(z)}`, chosen);
        body += `<rect x="${edge}" y="${y}" width="${dx-4}" height="${dy-4}" rx="6" fill="#56eace" opacity="${.05+.95*Math.sqrt(p)}"/>
          <rect x="${edge}" y="${y}" width="${dx-4}" height="${dy-4}" rx="6" class="hit" fill="transparent" stroke="${chosen ? "#ffbe73" : "none"}" stroke-width="2.5"/>`;
        body += label(edge + dx/2 - 2, y + dy/2, percent(p,1), p > .22 ? "dark" : "bold") + "</g>";
      });
    });
    const z = u[config.target][config.source];
    const x = vertical ? 16 : 636, y = vertical ? 478 : 108;
    const path = `I${config.source+1} → O${config.target+1}`;
    body += label(x, y, path, "warm", "start");
    body += label(x, y+32, `U = ${z[0].toFixed(4)} ${z[1]<0?"−":"+"} ${Math.abs(z[1]).toFixed(4)}i`, "bold", "start");
    body += label(x, y+62, `∠U = ${argument(z)}`, "bold", "start");
    body += label(x, y+92, `|U|² = ${percent(Mesh.power(z),4)}`, "bright", "start");
    if (!vertical) body += label(x, y+148, t("pairHint"), "heading", "start");
    return {
      svg: `<svg viewBox="0 0 ${vertical ? "460 600" : "904 428"}" aria-label="${t("matrix")}">${body}</svg>`,
      legend: `<span>${t("matrixHint")}</span>`
    };
  }

  function scan({ config, selected, key, vertical, t }) {
    const responses = Mesh.response(config, selected, key);
    const { peak, mean, depth } = responses[config.target];
    const angle = config.phases[selected][key];
    const right = vertical ? 423 : 862;
    const bottom = vertical ? 440 : 368;
    const left = 63, top = 64;
    const x = a => left + a / 360 * (right-left);
    const full = Math.max(.1, Math.ceil(Math.max(...responses.map(r => r.mean + r.depth))*10-1e-9)/10);
    const y = p => bottom - p / full * (bottom-top);
    let body = label(12, 25, `${id(selected)} · ${key === "theta" ? "θ" : "φ"} = ${+angle.toFixed(2)}°`, "warm", "start");
    body += label(right, 25, `I${config.source+1} → O${config.target+1} · ${percent(responses[config.target].at(angle))}`, "bright", "end");
    for (let i = 0; i <= 5; i++) {
      const value = full * i / 5;
      body += label(left-12,y(value),percent(value,0),"","end");
      body += `<path stroke="#2b3641" d="M${left} ${y(value)} H${right}"/>`;
    }
    for (let a = 0; a <= 360; a += vertical ? 90 : 45) {
      body += label(x(a),bottom+23,a+"°");
      body += `<path stroke="#27323d" d="M${x(a)} ${top} V${bottom}"/>`;
    }
    const order = responses.map((_, i) => i).filter(i => i !== config.target).concat(config.target);
    for (const i of order) {
      const { at } = responses[i];
      const primary = config.target === i;
      const points = Array.from({length:181}, (_, j) => `${x(2*j)},${y(at(2*j))}`);
      body += `<polyline fill="none" stroke="${primary ? "#65efd2" : "#53667e"}" stroke-width="${primary ? 3 : 1.5}" points="${points.join(" ")}"/>`;
    }
    body += `<path stroke="#ffbe73" stroke-dasharray="4 4" d="M${x(angle)} ${top} V${bottom}"/>
      <circle cx="${x(angle)}" cy="${y(responses[config.target].at(angle))}" r="6" stroke="#0e171c" stroke-width="2" fill="#ffbe73"/>
      <rect data-scan="${left},${right}" x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" fill="transparent" style="cursor:crosshair"/>`;
    const tabs = ["theta","phi"].map((k,i) =>
      `<button data-key="${k}" aria-pressed="${key===k}" class="${key===k?"on":""}">${i?"φ":"θ"} · ${id(selected)}</button>`).join("");
    const hint = peak === null ? t("flat") : `${percent(mean+depth)} @ ${+peak.toFixed(1)}°`;
    return {
      svg: `<svg viewBox="0 0 ${vertical ? "456 485" : "904 428"}" aria-label="${t("scan")}">${body}</svg>`,
      legend: `<span>${tabs}</span><span>${hint}</span>`
    };
  }

  function meter(i, z, chosen) {
    const p = Mesh.power(z);
    const norm = Math.sqrt(p);
    const needle = p < 1e-16 ? "" : `<path stroke="#65efd2" stroke-linecap="round" stroke-width="1.8" d="M12 12l${8*z[0]/norm} ${-8*z[1]/norm}"/>`;
    const details = `O${i+1} · ${percent(p,4)} · ∠${argument(z)}`;
    return `<button class="reading" data-action="target" data-id="${i}" aria-label="${details}" title="${details}" aria-pressed="${chosen}">
      <span class="spread">O${i+1}<svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="none" stroke="#425463"/>
        <path stroke="#344353" d="M12 2v20M2 12h20"/>${needle}
      </svg></span>
      <strong>${percent(p)}</strong><span class="meter"><span style="width:${percent(p)}"></span></span></button>`;
  }
  return { icon, id, flow, matrix, scan, meter, percent };
})();

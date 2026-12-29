(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const labels = {
    tagline: ["Silicon photonics", "硅光子学"],
    guide: ["Quick guide", "使用指南"],
    load: ["Open", "打开"],
    save: ["Save", "保存"],
    title: ["Interferometer mesh", "干涉仪网络"],
    preset: ["Phase preset", "相位预设"],
    interference: ["Interference", "多路干涉"],
    balanced: ["All θ = 90°", "全部 θ = 90°"],
    barPreset: ["Straight through", "全部直通"],
    crossPreset: ["All θ = 0°", "全部 θ = 0°"],
    random: ["Random phases", "随机相位"],
    custom: ["Custom phases", "自定义相位"],
    shuffle: ["Randomize phases", "随机设置所有相位"],
    reset: ["Reset mesh and couplers", "重置网络与耦合器"],
    undo: ["Undo", "撤销"],
    flow: ["Light paths", "光路"],
    matrix: ["Matrix", "矩阵"],
    scan: ["Phase sweep", "相位扫描"],
    device: ["Directional couplers", "定向耦合器"],
    pause: ["Pause motion", "暂停流动效果"],
    play: ["Play motion", "开启流动效果"],
    prev: ["Previous MZI", "上一个干涉仪"],
    next: ["Next MZI", "下一个干涉仪"],
    phaseTitle: ["Phase shifters", "移相器"],
    theta: ["Internal phase", "臂内相位"],
    phi: ["Input phase", "输入相位"],
    cross: ["Cross", "交叉"],
    bar: ["Bar", "直通"],
    lane: ["Lane", "通道"],
    outputs: ["Output power", "输出功率"],
    csv: ["Export complex transfer matrix as CSV", "导出复数传输矩阵 CSV"],
    route: ["Auto-route", "自动寻路"],
    source: ["Input", "输入"],
    target: ["Output", "输出"],
    efficiency: ["Target power", "目标端口功率"],
    tune: ["Optimize route", "优化光路"],
    model: ["Lossless model · 15 MZIs · 1 mW input", "无损模型 · 15 个 MZI · 输入功率 1 mW"],
    hint: ["Select an output to change the routing target.", "点击输出端口可更改寻路目标"],
    deviceInfo: [
      "All 30 directional couplers share one cross-power ratio. Move away from 50% to see how splitter imbalance limits switching. The mesh stays lossless.",
      "30 个定向耦合器使用相同的交叉功率占比。调整至偏离 50% 可观察分光不均衡对开关性能的影响。整个网络仍然无损。"
    ],
    coupling: ["Cross power k", "交叉功率占比 k"],
    ideal: ["Restore 50/50", "恢复均分"],
    done: ["Done", "完成"],
    close: ["Close", "关闭"],
    light: ["Optical power", "光功率"],
    dark: ["Dark path", "暗光路"],
    choice: ["Selected MZI", "选中单元"],
    flowHint: ["Select a cell to tune it", "点击单元调节相位"],
    pairHint: ["Pick a route in the grid", "点击网格选择光路"],
    matrixHint: ["|U|² · Columns are inputs, rows are outputs", "|U|² · 每列为一个输入，每行为一个输出"],
    flat: ["Flat response", "响应恒定"],
    held: ["No improvement found", "未找到更高功率"],
    path: ["Bar/cross route", "直通与交叉路径"],
    sweep: ["Phase optimization", "相位优化"],
    invalid: ["Could not open this configuration. Check the JSON file.", "无法打开此配置，请检查 JSON 文件"],
    opened: ["Configuration loaded", "配置已载入"],
    shortcut: ["Set internal phase", "设置臂内相位"]
  };
  const help = [
    [
      ["Follow a beam", "Choose one input I1–I6. Brighter traces carry more power. Moving dots indicate direction only. The needles below show output phase relative to the input."],
      ["Change an interferometer", "Select a cell and adjust θ on its upper arm or φ before its first coupler. Bar and cross percentages describe one isolated cell with one illuminated input. Two incident fields can interfere."],
      ["Inspect a route", "Choose an output O1–O6 or select a matrix entry. Phase sweep plots all six outputs against one angle. The selected output is green. Click the graph to try an angle."],
      ["Optimize", "Optimize route changes the mesh to concentrate power at the chosen output. Undo restores the previous configuration. Try moving the couplers away from 50/50 to limit the attainable cross power."],
      ["Keep the circuit", "Save and Open use local JSON files. CSV exports all 36 complex matrix entries. The single-frequency model omits loss, dispersion, noise and heater crosstalk."]
    ],
    [
      ["跟踪光束", "选择 I1 至 I6 中的一个输入。波导越亮，光功率越大。移动光点仅表示传播方向。输出功率旁的指针显示输出相对于输入的相位。"],
      ["调节干涉仪", "点击单元，可调节上臂相位 θ 和第一个耦合器前的输入相位 φ。直通与交叉比例适用于单输入的独立单元。两个输入同时有光时还会产生相干干涉。"],
      ["观察光路", "选择 O1 至 O6 中的目标端口，也可在矩阵中直接选择输入和输出。相位扫描显示单个角度变化时各输出端的功率，绿色曲线表示目标端口。点击曲线图即可设置角度。"],
      ["优化光路", "使用优化光路功能可将功率尽量集中到目标端口。撤销可恢复原配置。试着将耦合器分光比调离 50/50，观察交叉功率上限如何变化。"],
      ["保存设置", "保存与打开操作使用本地 JSON 文件。CSV 文件包含 36 个复数矩阵元。此模型采用单频光，忽略损耗、色散、噪声与热串扰。"]
    ]
  ];
  const narrow = matchMedia("(max-width: 620px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let language = navigator.language.toLowerCase().startsWith("zh") ? 1 : 0;
  const t = key => labels[key][language];
  let config = Mesh.preset("interference");
  let preset = "interference", selected = 6, tab = "flow", key = "theta", motion = !reduced.matches;
  let undo = [], toastTimer;
  const tabs = ["flow", "matrix", "scan"];
  function describe(el, value) {
    el.setAttribute("aria-label", value);
    el.title = value;
  }
  function translate() {
    document.documentElement.lang = language ? "zh-CN" : "en";
    document.title = "MZI Studio · " + t("tagline");
    $("language").textContent = language ? "EN" : "中文";
    document.querySelectorAll("[data-i]").forEach(el => { el.textContent = t(el.dataset.i); });
    for (const id of ["guide","load","save","preset","shuffle","reset","undo","device","prev","next","csv","source","target"]) {
      describe($(id), t(id));
    }
    for (const prop of ["theta","phi"]) describe($(prop+"Num"), t(prop) + " (°)");
    for (const id of ["source", "target"]) {
      $(id).innerHTML = Array.from({length:Mesh.size},(_,i) => `<option value="${i}">${t(id)} ${i+1}</option>`).join("");
    }
    document.querySelectorAll("[data-close]").forEach(el => describe(el, t("close")));
    $("instructions").innerHTML = help[language].map(([h, p]) => `<p><strong>${h}</strong>${p}</p>`).join("");
  }
  function notify(message) {
    clearTimeout(toastTimer);
    $("feedback").textContent = message;
    $("feedback").classList.add("show");
    toastTimer = setTimeout(() => $("feedback").classList.remove("show"), 3000);
  }

  function snapshot() { return { config: Mesh.clone(config), preset, selected }; }
  function remember(state = snapshot()) {
    if (undo.length === 64) undo.shift();
    undo.push(state);
    $("feedback").classList.remove("show");
  }
  function restore() {
    if (!undo.length) return;
    ({config, preset, selected} = undo.pop());
    $("feedback").classList.remove("show");
    update();
  }

  function setRange(id, value) {
    const el = $(id);
    el.value = value;
    el.style.setProperty("--pos", ((value-el.min)/(el.max-el.min)*100) + "%");
  }
  function update() {
    const result = Mesh.propagate(config);
    const { theta } = config.phases[selected];
    const active = document.activeElement.dataset;
    const focus = active.action ? `#${document.activeElement.closest("#plot, #meters").id} [data-action="${active.action}"][data-id="${active.id}"]` :
      active.key ? `[data-key="${active.key}"]` : null;
    $("preset").value = preset;
    $("undo").disabled = undo.length === 0;
    $("selected").textContent = View.id(selected);
    for (const prop of ["theta", "phi"]) {
      const angle = config.phases[selected][prop];
      setRange(prop, angle);
      $(prop+"Num").value = +angle.toFixed(3);
    }
    const k = +(100 * config.k).toFixed(1);
    setRange("k", k);
    $("kValue").textContent = k + "%";
    $("ratio").textContent = +(100-k).toFixed(1) + "/" + k;
    const through = Mesh.through(theta, config.k);
    $("barPower").textContent = View.percent(through,1);
    $("crossPower").textContent = View.percent(1-through,1);
    $("fraction").style.width = View.percent(through);
    const { layer, top } = Mesh.cells[selected];
    $("lanes").innerHTML = [top,top+1].map(row => {
      const value = l => View.percent(Mesh.power(result.states[l][row]),1);
      return `<div><span>${t("lane")} ${row+1}</span><span>${value(layer)}</span>${View.icon("arrow")}<span>${value(layer+1)}</span></div>`;
    }).join("");
    for (const [id,angle] of Object.entries(shortcuts())) {
      $(id).setAttribute("aria-pressed", Math.abs(theta-angle)<1e-6);
      describe($(id), t("shortcut") + ` ${+angle.toFixed(3)}° · ${t("cross")} ${View.percent(1-Mesh.through(angle,config.k),1)}`);
    }
    $("source").value = config.source;
    $("target").value = config.target;
    $("score").textContent = View.percent(Mesh.power(result.out[config.target]));
    $("total").textContent = View.percent(result.out.reduce((acc,z)=>acc+Mesh.power(z),0));
    $("meters").innerHTML = result.out.map((z,i) => View.meter(i, z, config.target === i)).join("");
    tabs.forEach(id => $(id).setAttribute("aria-pressed", tab===id));
    $("motion").disabled = tab !== "flow";
    $("motion").innerHTML = View.icon(motion ? "pause" : "play");
    describe($("motion"), t(motion ? "pause" : "play"));
    const { svg, legend } = View[tab]({ config, result, selected, motion, key, t, vertical: narrow.matches });
    $("plot").innerHTML = svg;
    $("legend").innerHTML = legend;
    if (focus) document.querySelector(focus)?.focus({ preventScroll: true });
  }
  function shortcuts() {
    const angle = 360 / Math.PI * Math.acos(Math.sqrt(.5 / (4 * config.k * (1-config.k))));
    return { cross: 0, split: angle, bar: 180 };
  }
  function setControl(prop, value) {
    if (prop === "k") config.k = value / 100;
    else {
      config.phases[selected][prop] = value;
      preset = "custom";
      key = prop;
    }
    update();
  }
  function choose(action, i) {
    if (action === "cell") selected = i;
    else {
      const source = action === "source" ? i : action === "pair" ? Math.floor(i % Mesh.size) : config.source;
      const target = action === "target" ? i : action === "pair" ? Math.floor(i / Mesh.size) : config.target;
      if (source === config.source && target === config.target) return;
      remember();
      Object.assign(config, {source, target});
    }
    update();
  }
  function applyPreset(name) {
    remember();
    preset = name;
    config.phases = Mesh.preset(name).phases;
    update();
  }
  function download(text, filename, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  document.querySelectorAll("[data-icon]").forEach(el => el.insertAdjacentHTML("afterbegin", View.icon(el.dataset.icon)));
  document.querySelectorAll("[data-close]").forEach(el => {
    el.onclick = () => el.closest("dialog").close();
  });
  $("guide").onclick = () => $("help").showModal();
  $("device").onclick = () => $("settings").showModal();
  $("ideal").onclick = () => { remember(); setControl("k",50); };
  $("language").onclick = () => { language = 1-language; translate(); update(); };
  $("preset").onchange = e => applyPreset(e.target.value);
  $("shuffle").onclick = () => applyPreset("random");
  $("undo").onclick = restore;
  $("reset").onclick = () => {
    remember();
    config = Mesh.preset("interference");
    preset = "interference";
    selected = 6;
    key = "theta";
    update();
  };
  $("motion").onclick = () => { motion = !motion; update(); };
  narrow.addEventListener("change", update);
  reduced.addEventListener("change", () => { motion = !reduced.matches; update(); });
  tabs.forEach(id => { $(id).onclick = () => { tab = id; update(); }; });
  $("prev").onclick = () => choose("cell", (selected + Mesh.cells.length - 1) % Mesh.cells.length);
  $("next").onclick = () => choose("cell", (selected + 1) % Mesh.cells.length);
  for (const id of ["source","target"]) $(id).onchange = e => choose(id,+e.target.value);
  for (const prop of ["theta","phi","k"]) {
    const range = $(prop);
    let sliding = false;
    range.oninput = () => {
      if (!sliding) remember();
      sliding = true;
      setControl(prop,+range.value);
    };
    range.onchange = range.onblur = () => { sliding = false; };
    if (prop === "k") continue;
    const field = $(prop + "Num");
    field.onchange = () => {
      if (field.value === "" || !field.validity.valid) { update(); return; }
      remember();
      setControl(prop,+field.value);
    };
    field.onkeydown = e => {
      if (e.key === "Enter") field.blur();
      if (e.key === "Escape") { update(); field.blur(); }
    };
  }
  for (const id of Object.keys(shortcuts())) {
    $(id).onclick = () => { remember(); setControl("theta", shortcuts()[id]); };
  }
  $("tune").onclick = () => {
    const { config: optimized, method, history } = Mesh.optimize(config);
    if (method !== "held") {
      remember();
      config = optimized;
      preset = "custom";
      update();
    }
    notify(`${t(method)} · ${View.percent(history[0])} → ${View.percent(history.at(-1))}`);
  };
  document.addEventListener("click", e => {
    const item = e.target.closest("[data-action]");
    if (item) choose(item.dataset.action, +item.dataset.id);
    if (e.target.dataset.key) { key = e.target.dataset.key; update(); }
    if (e.target.dataset.scan) {
      const { left, width } = e.target.getBoundingClientRect();
      remember();
      setControl(key, Math.max(0, Math.min(360, Math.round((e.clientX-left) / width * 3600) / 10)));
    }
  });
  document.addEventListener("keydown", e => {
    if (e.target.matches('[role="button"]') && ["Enter"," "].includes(e.key)) {
      e.preventDefault();
      choose(e.target.dataset.action, +e.target.dataset.id);
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==="z" && !e.target.matches("input,select")) {
      e.preventDefault();
      restore();
    }
  });

  $("save").onclick = () => download(Mesh.serialize(config), "mzi-studio.json", "application/json");
  $("load").onclick = () => $("file").click();
  $("file").onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    try {
      if (file.size > 65536) throw new Error("File too large");
      const next = Mesh.parse(await file.text());
      remember();
      config = next;
      preset = "custom";
      update();
      notify(t("opened"));
    } catch { notify(t("invalid")); }
  };
  $("csv").onclick = () => {
    const lines = ["input,output,real,imaginary,power_fraction,phase_deg"];
    Mesh.transfer(config).forEach((row,i) => row.forEach((z,j) => {
      const p = Mesh.power(z);
      lines.push([j+1,i+1,...z,p,p < 1e-16 ? "" : Mesh.phase(z)].join(","));
    }));
    download(lines.join("\r\n") + "\r\n", "mzi-transfer.csv", "text/csv");
  };
  translate();
  update();
})();

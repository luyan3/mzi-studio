(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const labels = {
    tagline: ["Six-port interferometer", "六端口干涉仪"],
    guide: ["Guide", "用法"],
    load: ["Open", "打开"],
    save: ["Save", "保存"],
    lanes: ["Lane power", "两路功率"],
    total: ["Output sum", "总输出"],
    peak: ["Set peak", "调到峰值"],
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
    device: ["Couplers", "耦合器"],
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
    model: ["1 mW in, lossless model", "输入 1 mW，无损模型"],
    hint: ["Select an output to change the routing target.", "点击输出端口可更改寻路目标"],
    deviceInfo: [
      "All 30 couplers use the same cross-power fraction. Try 65%, then optimize I1 → O6. Five crossings limit O6 to 62.40% of the input.",
      "30 个定向耦合器共用一个分光比。试试把交叉功率设为 65%，再优化 I1 到 O6 的光路。这条路径必须经过五次交叉，O6 最多能收到输入功率的 62.40%。"
    ],
    coupling: ["Cross power k", "交叉功率占比 k"],
    ideal: ["Restore 50/50", "恢复均分"],
    done: ["Done", "完成"],
    close: ["Close", "关闭"],
    light: ["Optical power", "光功率"],
    dark: ["Dark path", "暗光路"],
    choice: ["Selected MZI", "选中单元"],
    flowHint: ["Drag a cell to tune θ. Hold Shift for φ.", "左右拖动单元调 θ，按住 Shift 拖动调 φ。"],
    flowMobile: ["Tap a cell to tune its phases.", "点选干涉仪，再调下方的两个相位。"],
    pairHint: ["Pick a route in the grid", "点击网格选择光路"],
    matrixHint: ["|U|² by input (column) and output (row)", "功率 |U|²，列为输入，行为输出。"],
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
      ["Light enters I3", "The six outputs share 1 mW. Wider, brighter paths carry more power. At each output the needle shows phase relative to the input, counterclockwise from the right. Play adds direction markers."],
      ["Try M07", "Keep θ at 76°. Change φ from 75° to 180°. O5 falls from 42.01% to 9.77%. The same cell still sends 37.9% straight through when lit on just one input. In this mesh both inputs carry light."],
      ["Set the phase", "Drag a cell horizontally for the upper-arm phase θ. Hold Shift to adjust the upper input φ. You can also drag either dial vertically, use the sliders or enter degrees. The two rows show power before and after the selected cell."],
      ["Choose a route", "Select an input and an output, or choose one entry in Matrix. In Phase sweep, click a point or use Set peak to tune the selected angle. Optimize route can change every phase. Undo restores the previous circuit."],
      ["Keep your settings", "Open and Save use local JSON files. CSV exports all 36 complex transfer coefficients. The model uses one frequency and ignores loss, dispersion, noise and heater crosstalk."]
    ],
    [
      ["光从 I3 进入", "输入功率为 1 mW。波导越亮、线条越宽，通过的光功率就越大。输出端的指针表示相对于输入光的相位，从水平向右开始逆时针计角。播放时的小光点只表示传播方向。"],
      ["试试调 M07", "保持 θ 为 76°，把 φ 从 75° 改到 180°。O5 的读数会从 42.01% 降到 9.77%。单独从一端照亮 M07 时，它的直通比例仍是 37.9%。在当前网络里，M07 的两个输入都有光，改变相对相位就会改变干涉结果。"],
      ["改一个相位", "左右拖动单元调上臂相位 θ，按住 Shift 拖动调输入相位 φ。也可以上下拖动旋钮、移动滑块，或直接输入角度。“两路功率”列出光通过选中单元前后的功率占比。"],
      ["把光送到指定端口", "点选输入和输出，也可以在矩阵里选一个格子。相位扫描图中，点曲线图可试一个角度，点“调到峰值”只改变当前相位。“优化光路”可以改动整个网络，点撤销可回到上一步。"],
      ["保存电路", "保存和打开使用本地 JSON 文件。CSV 包含 36 个复数传输系数。模型采用单频光，忽略损耗、色散、噪声和热串扰。"]
    ]
  ];
  const narrow = matchMedia("(max-width: 730px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const requested = new URLSearchParams(location.search).get("lang");
  let language = /^zh/i.test(requested || navigator.language) ? 1 : 0;
  const t = key => labels[key][language];
  let config = Mesh.preset("interference");
  let preset = "interference", selected = 6, tab = "flow", key = "theta", motion = false;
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
      active.key ? `[data-key="${active.key}"]` : active.peak ? "[data-peak]" : null;
    $("preset").value = preset;
    $("undo").disabled = undo.length === 0;
    $("selected").textContent = View.id(selected);
    for (const prop of ["theta", "phi"]) {
      const angle = config.phases[selected][prop];
      setRange(prop, angle);
      $(prop+"Dial").innerHTML = View.dial(angle);
      const field=$(prop+"Num");
      field.value = +angle.toFixed(3);
      field.parentElement.classList.toggle("precise",field.value.length>5);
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
    $("motion").setAttribute("aria-pressed",String(motion));
    $("motion").innerHTML = View.icon(motion ? "pause" : "play");
    describe($("motion"), t(motion ? "pause" : "play"));
    $("figureName").textContent = t(tab) + ", I" + (1+config.source) + " → O" +
      (1+config.target) + " " + $("score").textContent + ", " + t("outputs") + " " + $("total").textContent;
    const W = $("plot").clientWidth, H = $("plot").clientHeight;
    const { svg, legend } = View[tab]({ config, result, selected, motion, key, t, vertical: narrow.matches, W, H });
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
  reduced.addEventListener("change", () => { if (reduced.matches) motion = false; update(); });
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
    if (e.target.dataset.peak) {
      remember();
      setControl(key,+e.target.dataset.peak);
    }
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
  // Capture on the stable surface. The optical drawing is replaced after every edit.
  function drag(handle, cell) {
    let start;
    handle.onpointerdown = e => {
      if (e.button!==0 || !e.isPrimary) return;
      const node = e.target.closest('[data-action="cell"]');
      if (cell && !node) return;
      const index = cell ? +node.dataset.id : selected;
      const prop = cell ? (e.shiftKey ? "phi" : "theta") : handle.id.slice(0,-4);
      start = {id:e.pointerId,x:e.clientX,y:e.clientY,index,prop,
        value:config.phases[index][prop],changed:false};
      if (cell) node.focus({preventScroll:true});
      else $(prop).focus({preventScroll:true});
      handle.setPointerCapture(e.pointerId);
    };
    handle.onpointermove = e => {
      if (start?.id!==e.pointerId) return;
      const delta = cell ? e.clientX-start.x : start.y-e.clientY;
      if (!start.changed && Math.abs(delta)<3) return;
      if (!start.changed) {
        start.changed=true;
        remember();
        selected=start.index;
      }
      const value=start.value+delta*(cell?1.5:2);
      setControl(start.prop,Math.max(0,Math.min(360,Math.round(value*10)/10)));
    };
    handle.onpointerup = e => {
      if (start?.id!==e.pointerId) return;
      if (cell && !start.changed) choose("cell",start.index);
      start=null;
    };
    handle.onlostpointercapture = handle.onpointercancel = () => { start=null; };
  }
  drag($("plot"),true);
  drag($("thetaDial"),false);
  drag($("phiDial"),false);
  translate();
  update();
  let size = "";
  new ResizeObserver(([entry]) => {
    const dim = entry.contentRect.width+"x"+entry.contentRect.height;
    if (size !== dim) {
      size=dim;
      const active = document.activeElement;
      const editing = active.matches('input[type=number]') ? active.value : null;
      update();
      if (editing !== null) active.value = editing;
    }
  }).observe($("plot"));
})();

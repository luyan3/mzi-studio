"use strict";

const $ = selector => document.querySelector(selector);
const url = new URL(location.href);
const requested = url.searchParams.get("lang");
const zh = ["en", "zh"].includes(requested) ? requested === "zh" : /^zh/i.test(navigator.language);
const lang = zh ? "zh" : "en";
const text = (en, cn) => zh ? cn : en;
const host = "https://luyan3.github.io/";
const examples = {
  "wavecut": ["blob/main/examples/coupler.js", "Coupler sweep", "耦合器扫描脚本"],
  "mzi-studio": ["tree/main/examples/simphony", "Simphony replay", "Simphony 反向传播"],
  "fringe-lab": ["tree/main/examples/cvxpy", "CVXPY bounds", "CVXPY 光谱范围"],
  "etchback": ["tree/main/examples/meep", "Meep filter check", "Meep 滤波对照"],
  "picoupon": ["blob/main/examples/siepic_labels.py", "SiEPIC labels", "SiEPIC 标签示例"],
  "ringtrace": ["tree/main/examples/femwell", "FEMwell mode sweep", "FEMwell 模式扫描"],
  "roundtrip-lle": ["blob/main/examples/sweep.js", "Detuning sweep", "失谐扫描脚本"],
  "pairfold": ["tree/main/examples/qutip", "QuTiP purity check", "QuTiP 纯度复核"]
};
const experiments = [
  {
    id: "wavecut", title: "Wavecut", image: "docs/field.png",
    path: "M0 9H16M0 23H16M20 4Q27 9 20 14M20 18Q27 23 20 28M25 1Q36 9 25 17M25 15Q36 23 25 31M33 1Q48 16 33 31",
    label: text("Move a dark fringe", "移动干涉暗纹"),
    task: text(
      "Open Two apertures at 1550 nm and select Envelope. Raise the upper arm’s index offset Δn from 0 to 0.20. Follow a dark fringe across the slab as the phase difference changes.",
      "在「双孔径」里保留 1550 nm 波长，选择「包络」。把上臂的折射率变化量 Δn 从 0 调到 0.20，看看右侧平板波导里的暗纹移到了哪里。")
  },
  {
    id: "mzi-studio", title: "MZI Studio", image: "docs/studio.png",
    path: "M0 16H7C15 16 11 6 21 6H28C38 6 34 16 42 16H48M7 16C15 16 11 26 21 26H28C38 26 34 16 42 16M19 2H30",
    label: text("Route light between ports", "把光引向另一个端口"),
    task: text(
      "Start with light entering I3. Drag M07 sideways and watch the power at O5. The other output ports share the power that leaves O5 as you turn the phase shifter.",
      "从输入端 I3 沿波导找到输出端 O5。左右拖动干涉仪 M07，观察 O5 的功率变化，再看其他输出端如何分走这部分光。")
  },
  {
    id: "fringe-lab", title: "FringeLab", image: "docs/preview.png",
    path: "M1 28H8C14 28 13 4 17 4S20 24 24 24S27 10 31 10S34 28 39 28H47",
    label: text("Resolve a spectral doublet", "分辨相邻的双峰"),
    task: text(
      "Select Doublet and 64 channels. With the default seed of 17, switch Use calibrated matrix off and back on. The same detector readings give spectral errors of 22.89% and 2.46%.",
      "选择「双峰」和 64 个通道，保留默认种子 17。先关闭再开启「使用校准矩阵」。探测器的读数没变，光谱重建相对误差从 22.89% 降到 2.46%。")
  },
  {
    id: "etchback", title: "Etchback", image: "docs/atlas.png",
    path: "M1 13H18L34 3H47M1 19H18L34 29H47M47 9H36L25 16L36 23H47M18 3V8M18 24V29",
    label: text("Flip a splitter pixel", "翻转分束器像素"),
    task: text(
      "Try Sign reversal in the pixel editor. Removing a pair of mirrored core pixels changes transmission by −0.0286 percentage points. The local gradient predicted a gain of 0.0391 points.",
      "打开「改一个像素」，选「预测反向」。移除两个互为镜像的芯层像素，梯度预测透射率会上升 0.0391 个百分点，完整翻转的模拟结果却下降了 0.0286 个百分点。")
  },
  {
    id: "picoupon", title: "picoupon", image: "inspector.png",
    path: "M13 13a11 11 0 1 0 22 0a11 11 0 1 0 -22 0M17 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M0 28H48",
    label: text("Read a ring’s coupling gap", "核对微环耦合间隙"),
    task: text(
      "Pick R10000G180 in the port map. Read the 10 µm centerline radius and the 180 nm gap between the two polygon edges. Match the same device ID to its port coordinates in the CSV.",
      "在端口图中选择 R10000G180。微环中心线半径为 10 µm，放大图里两条多边形边缘相距 180 nm。用同一编号在 CSV 中找到两个端口的坐标。")
  },
  {
    id: "ringtrace", title: "RingTrace", image: "viewer.png",
    path: "M0 5H8C16 5 10 27 15 27S14 5 22 5H25C30 5 29 27 34 27S38 5 44 5H48",
    label: text("Compare resonance linewidths", "比较谐振线宽与 Q 值"),
    task: text(
      "Select the first and last dips in the simulated scan. The linewidth grows from 26.85 to 38.29 pm while loaded Q falls from 57,051 to 40,970. Inspect the fit residuals for each line.",
      "依次点选模拟光谱的第一个和最后一个谐振谷。线宽从 26.85 pm 增至 38.29 pm，加载 Q 值从 57,051 降至 40,970。下方可以逐点检查拟合残差。")
  },
  {
    id: "roundtrip-lle", title: "Roundtrip", image: "docs/instrument.png",
    path: "M4 28V24M9 28V20M14 28V15M19 28V10M24 28V2M29 28V10M34 28V15M39 28V20M44 28V24",
    label: text("Cancel alternate comb lines", "让微梳隔齿相消"),
    task: text(
      "Switch from Single pulse to Pulse pair. Two identical pulses sit half a ring apart, cancelling the odd comb lines. The drive, detuning and dispersion stay fixed.",
      "从「单孤子」切到「双孤子」。两个等强脉冲沿环相隔半圈，奇数阶梳齿相消。两次模拟的泵浦、失谐和色散都相同。")
  },
  {
    id: "pairfold", title: "Pairfold", image: "docs/pairfold.png",
    path: "M0 5C15 5 14 29 24 29S33 5 48 5M0 5C15 5 14 17 24 17S33 5 48 5",
    label: text("Interfere two photons", "观察双光子干涉"),
    task: text(
      "Choose Intensity and toggle the added phase. The joint spectral intensity stays fixed, but the two-source coincidence at zero delay drops from 21.27% to 8.48% when you remove the phase.",
      "选择「强度」，点击「去掉附加相位」。联合谱强度图保持不变，双光源在零延迟处的符合概率却从 21.27% 降到 8.48%。重新添加相位，比较两条干涉曲线。")
  }
];

document.documentElement.lang = zh ? "zh-CN" : "en";
document.title = $("h1").textContent = text("Silicon photonics lab book", "硅光实验手册");
$("#index h2").textContent = text("Choose an experiment", "选择实验");
$("#language").textContent = text("中文", "English");
$("#language").lang = zh ? "en" : "zh";
$("footer span").textContent = text(
  "Eight teaching experiments and three tools. Check private designs locally.",
  "八项教学实验与三个检查工具。涉及私有设计时，请在本机离线检查。");
$("#source").textContent = text("Source on GitHub", "GitHub 源码");

const mobile = matchMedia("(max-width: 880px)");
const panel = $("#experiment");
let current = experiments.findIndex(item => item.id === url.hash.slice(1));
if (current < 0) current = 0;

function placePanel() {
  if (mobile.matches) buttons[current].after(panel);
  else $("main").append(panel);
}

function select(i, userAction = true) {
  current = i;
  const item = experiments[i];
  buttons.forEach((button, j) => button.setAttribute("aria-expanded", i === j));
  $(".description h2").textContent = item.title;
  $(".description p").textContent = item.task;
  $("#go").textContent = text("Open " + item.title, "打开 " + item.title);
  $("#go").href = $("#preview").href = host + item.id + "/?lang=" + lang;
  $("#source").href = "https://github.com/luyan3/" + item.id;
  const [path, en, cn] = examples[item.id];
  $("#example").href = $("#source").href + "/" + path;
  $("#example").textContent = text(en, cn);
  $("#preview path").setAttribute("d", item.path);
  const image = $("img");
  image.hidden = true;
  image.alt = item.title;
  image.onload = () => { image.hidden = false; };
  image.src = host + item.id + "/" + item.image;
  $("#language").href = "?lang=" + (zh ? "en" : "zh") + "#" + item.id;
  placePanel();
  if (userAction) history.replaceState(null, "", "#" + item.id);
  if (mobile.matches && (userAction || (url.hash && url.hash !== "#checks"))) buttons[i].scrollIntoView({block: "start"});
}

const buttons = experiments.map((item, i) => {
  const button = document.createElement("button");
  button.setAttribute("aria-controls", "experiment");
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 48 32"><path d="' + item.path +
    '"/></svg><span><strong>' + item.label + '</strong><small>' + item.title + '</small></span>';
  button.onclick = () => select(i);
  button.onkeydown = event => {
    const n = experiments.length;
    const j = {ArrowUp: (i+n-1)%n, ArrowDown: (i+1)%n, Home: 0, End: n-1}[event.key];
    if (j !== undefined) {
      event.preventDefault();
      buttons[j].focus();
      select(j);
    }
  };
  $("#choices").append(button);
  return button;
});

mobile.addEventListener("change", placePanel);
select(current, false);

$("#checks h2").textContent = text("Layout and simulation checks", "版图与仿真检查工具");
for (const [title, en, cn] of [
  ["CellClash", "Before merging two layouts, see which shared cell names hide a changed label or a 40 nm shift in a waveguide.",
   "合并版图前检查同名单元。看一条波导移动 40 nm 后的差异，也能查到图形重合但端口标签不同的单元。"],
  ["CMLCheck", "Find missing compact model names in a SiEPIC ring modulator. Review each DevRec label and export the mapping as CSV.",
   "用 SiEPIC 环形调制器示例找出缺失的紧凑模型名，逐项确认 DevRec 标签并导出映射表。"],
  ["FluxPair", "Compare two Meep flux monitors. Lower the reference threshold to see how weak input at the band edges affects the transmission ratio.",
   "比较 Meep 两次运行的透射监测面。调低参考通量阈值，观察波段边缘的弱信号怎样影响透射率。"]
]) {
  const id = title.toLowerCase();
  const block = document.createElement("div");
  const heading = document.createElement("h3");
  const demo = document.createElement("a");
  demo.href = host + id + "/" + (id === "cellclash" ? "" : "?lang=" + lang);
  demo.textContent = title + " ↗";
  heading.append(demo);
  const task = document.createElement("p");
  task.textContent = text(en, cn);
  const source = document.createElement("a");
  source.href = "https://github.com/luyan3/" + id;
  source.textContent = text("Source and CLI", "源码与命令行用法");
  block.append(heading, task, source);
  $("#checks>div").append(block);
}

# MZI Studio

**[Launch the mesh · 在线调控光路](https://luyan3.github.io/mzi-studio/)**

Steer a coherent beam through a **6 × 6 mesh of Mach–Zehnder interferometers**. Tune one phase, watch both arms of each cell, and see how the complex field at any output changes.

一个可以离线运行的硅光干涉仪实验台。调节 15 个 MZI 的相位，观察相干干涉、端口功率和分光误差对光路的影响。[中文上手指南](#中文上手指南)

![MZI Studio showing light entering I3 and spreading through a six-layer mesh, with M07 selected and 42.01% of the input power reaching O5](docs/studio.png)

## Open locally

Download the repository as a ZIP, extract it, and open [index.html](index.html) in a modern browser. Keep the HTML, CSS, JS and SVG files together. All calculations and file operations run in the browser. No build, package installation, account or network connection is needed to use the app.

Use **中文** or **EN** to switch languages. On a phone, light travels from top to bottom. On a larger screen, it travels from left to right.

## Two experiments

### Change the output while holding the splitter ratio fixed

1. Reset with the circular arrow. Input **I3** illuminates the mesh and **O5** receives **42.01%** of the launched power.
2. Keep M07 at θ = 76°. Change φ from 75° to 180° using the number box.
3. O5 now receives **9.77%**. The isolated MZI's bar fraction stays at **37.9%**. Both input lanes of M07 carry light, so their relative phase changes the interference at the outputs.
4. Open **Phase sweep**, pick φ and click the plot to explore other angles. The green curve follows the target output. The gray curves show the other outputs.

### Find a route that splitter imbalance cannot fully recover

1. In **Matrix**, click the bottom-left square to select I1 → O6. Press **Optimize route** with balanced directional couplers. The model can route 100% of the input power to O6.
2. Click the **50/50** device control above the plot. Set the cross-power ratio to 65%, close the dialog and optimize again.
3. The maximum is now **62.40%**. I1 → O6 has just one path in six layers. It needs five consecutive crossings, each transmitting at most $4(0.65)(0.35)=0.91$ of its incident power. The resulting bound is $0.91^5$. Check the output sum to see where the rest of the light went.

## Reading the display

| Control | Interpretation |
| --- | --- |
| Light paths | Trace brightness and width increase with power on a nonlinear scale. The moving dots mark direction only. Pause them with the playback button. |
| Phase shifters | θ acts on the upper internal arm. φ acts on the upper input. A lane readout shows actual power before and after the selected MZI, relative to the launched power. |
| Cross, 50/50, Bar | Set θ for maximum cross power, equal power or full bar power for a single illuminated input. The 50/50 shortcut adjusts to the current coupler ratio. |
| Matrix | Each column launches a different input. Each row measures one output. Select an entry to inspect the complex amplitude, argument and power. |
| Phase sweep | Vary one angle while holding all other settings fixed. A flat response means the chosen phase has no measurable effect on target power in this configuration. |
| Output power | Each needle shows the phase relative to the source, positive counterclockwise from the right. A missing needle indicates power below $10^{-16}$ of the input. |
| Optimize route | Optimize the chosen source and target. Use **Undo** or Ctrl/Cmd+Z to return to the previous circuit. |

## Model

Six alternating layers contain 3, 2, 3, 2, 3 and 2 cells. The first layer connects waveguide pairs (1, 2), (3, 4) and (5, 6). The second connects (2, 3) and (4, 5). This repeats three times, following the rectangular arrangement in [Clements et al., Fig. 1](https://arxiv.org/abs/1603.08788).

A cell acts on a column of two complex field amplitudes. For cross-power fraction $k$ the symmetric directional coupler and upper-arm phase shifter are

$$
C(k)=\begin{pmatrix}
\sqrt{1-k} & i\sqrt{k}\\
i\sqrt{k} & \sqrt{1-k}
\end{pmatrix},
\qquad D(x)=\operatorname{diag}(e^{ix},1).
$$

The transfer is $T=C(k)D(\theta)C(k)D(\phi)$, applied right to left. This uses the two-coupler convention of [Hamerly, Bandyopadhyay and Englund, Supplement Eq. S10](https://arxiv.org/pdf/2109.05367#page=17) with equal coupler errors. The UI, API and files use degrees. The exponentials take radians. Cell-wide phase factors are retained because different routes can recombine.

For a single illuminated input the cross power is $4k(1-k)\cos^2(\theta/2)$ and the bar power is its complement. All 30 directional couplers share $k$, adjustable from 0.35 to 0.65. The full matrix is unitary. The simulator launches a single monochromatic input of 1 mW and reports fractions of that power.

### How the optimizer works

With one phase $x$ free, the complex output amplitude has the form $z(x)=A e^{ix}+B$. Every path either passes through that phase shifter once or bypasses it. Two evaluations, at 0° and 180°, recover $A$ and $B$ from the half-difference and half-sum. Aligning their phases maximizes that coordinate exactly when both components are nonzero.

The solver sweeps through the phase shifters in alternating directions, keeping the best configuration. It can also start from a path of bar and cross settings. Each start is limited to 24 sweeps. Balanced couplers allow a direct path for every input-output pair. Under imbalance the numerical result is a candidate local optimum with no general guarantee of global optimality.

### Scope

The model assumes lossless couplers, one polarization, zero interconnect phase and independent phase shifters. It omits wavelength dependence, propagation loss, heater dynamics, fabrication variability between cells, crosstalk and measurement noise. There is no final diagonal bank of output phase shifters. The optimizer targets one power matrix entry. It does not synthesize arbitrary complex unitaries or predict a fabricated chip's performance.

## Files and tests

**Save** writes a JSON configuration with schema `mzi-studio/v1`, zero-based `source` and `target`, the coupler fraction `k`, and 15 `{theta, phi}` pairs in layer order from M01 to M15. **Open** validates these settings and accepts files up to 64 KiB. The **CSV** button exports all 36 entries of the complex matrix with one-based ports, real and imaginary parts, power fraction and phase in degrees. Undefined phase is left blank.

The numerical engine in [mesh.js](mesh.js) also runs under Node.js. With Node 20 or newer installed, run the built-in tests from the repository root.

```sh
node --test
```

The tests cover the phase convention, destructive interference, power conservation, matrix unitarity, analytic phase scans, all 36 ideal routes, the imbalanced corner-to-corner bound and configuration validation.

```js
const mesh = require("./mesh.js");
const circuit = mesh.preset("interference");
circuit.source = 0;
circuit.target = 5;
circuit.k = 0.65;
const result = mesh.optimize(circuit);
console.log(mesh.efficiency(result.config)); // ≈ 0.6240321451
```

## 中文上手指南

下载并解压仓库，保留文件夹结构，双击 `index.html` 即可离线使用。右上角可切换中英文。手机上光从上向下传播，电脑上从左向右传播。

- **看干涉**　复位后选择 M07，保持 θ = 76°，将 φ 从 75° 调到 180°。单个器件的直通比例保持 37.9%，而整个网络 O5 的输出从 42.01% 降到 9.77%。原因是 M07 的两路输入发生相干叠加。
- **扫相位**　选择目标输出，进入相位扫描。绿色曲线对应目标端口，灰线表示其余五个端口。点击图内任意位置即可设置角度。输出端的小指针表示相对于光源的相位。
- **试分光误差**　在矩阵中选择左下角的 I1 → O6，点击优化光路。理想分光时可达到 100%。点击图上方的 50/50，将定向耦合器交叉功率设为 65%。再次优化，此时五次交叉决定的功率上限为 62.40%。
- **保存结果**　保存、打开使用本地 JSON 文件，CSV 导出含实部、虚部、功率占比及相位的完整传输矩阵。

模型假设单频、单偏振、无损耗，全部定向耦合器使用同一分光比。结果仅用于理解电路级干涉与寻路，未计入色散、热串扰或工艺波动。

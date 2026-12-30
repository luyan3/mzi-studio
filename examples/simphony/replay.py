"""Send a 6-output field back through the mesh with and without phase conjugation."""

import csv
import sys
from pathlib import Path

import jax
import numpy as np
import sax
from simphony.classical import ClassicalSim

jax.config.update("jax_enable_x64", True)
LEFT = [f"I{i}" for i in range(1, 7)]
RIGHT = [f"O{i}" for i in range(1, 7)]


def read_transfer(path):
    t = np.full((6, 6), np.nan, dtype=complex)
    with path.open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            i, j = int(row["output"]) - 1, int(row["input"]) - 1
            if not (0 <= i < 6 and 0 <= j < 6 and np.isnan(t[i, j])):
                raise ValueError("Invalid or duplicate port pair")
            z = complex(float(row["real"]), float(row["imaginary"]))
            if not np.isfinite(z) or not np.isclose(
                abs(z) ** 2, float(row["power_fraction"]), atol=1e-12, rtol=0
            ):
                raise ValueError("Invalid amplitude or inconsistent power")
            t[i, j] = z
    if not np.isfinite(t).all():
        raise ValueError("Expected all 36 entries of the transfer matrix")
    np.testing.assert_allclose(t.conj().T @ t, np.eye(6), atol=1e-12, rtol=0)
    return t


def run(ckt, inputs, outputs, field):
    sim = ClassicalSim(ckt=ckt, wl=np.array([1.55]))
    for port, z in zip(inputs, field, strict=True):
        sim.add_laser(ports=[port], power=abs(z) ** 2, phase=np.angle(z))
    sim.add_detector(ports=outputs)
    result = sim.run()
    amplitudes = np.array([result.sdict[p][0] for p in outputs])
    power = np.array([result.detectors[p].power[0] for p in outputs])
    np.testing.assert_allclose(power.sum(), 1.0, atol=1e-12, rtol=0)
    return amplitudes, power


def main(t):
    def mesh(wl):
        # SAX keys are (output, input). Reciprocity copies each complex value.
        return sax.reciprocal({
            (out, src): np.full_like(wl, t[i, j], dtype=complex)
            for i, out in enumerate(RIGHT)
            for j, src in enumerate(LEFT)
        })

    print("Source    Same phases    Negated phases")
    for j, port in enumerate(LEFT):
        unit = np.eye(6)[j]
        y, _ = run(mesh, LEFT, RIGHT, unit)
        same, p = run(mesh, RIGHT, LEFT, y)
        flipped, q = run(mesh, RIGHT, LEFT, y.conj())
        np.testing.assert_allclose(y, t[:, j], atol=1e-12, rtol=0)
        np.testing.assert_allclose(same, t.T @ y, atol=1e-12, rtol=0)
        np.testing.assert_allclose(flipped, unit, atol=1e-12, rtol=0)
        print(f"{port:6} {p[j]:14.6%} {q[j]:17.6%}")


if __name__ == "__main__":
    default = Path(__file__).with_name("mzi-transfer.csv")
    main(read_transfer(Path(sys.argv[1]) if len(sys.argv) > 1 else default))

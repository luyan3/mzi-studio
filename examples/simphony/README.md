# Sending six fields back through an MZI mesh

Launch 1 mW at I5. Take the six complex output amplitudes and use them to
drive six phase-locked sources in reverse. With the original phases, **6.676676%**
of the power returns to I5. Negate all six phases and **100%** returns.
The power at each source stays the same.

These are simulated values for the [default CSV](mzi-transfer.csv). To try
another mesh, change a phase in [MZI Studio](https://luyan3.github.io/mzi-studio/),
click **CSV** and pass the downloaded path to the script.

## Run

From this directory in a Python 3.12 environment, run

```sh
python -m pip install simphony==0.7.3 sax==0.14.7 jax==0.12.2
python replay.py
python replay.py /path/to/another-export.csv
```

## Where the conjugation goes

The CSV stores a forward matrix $T$ with outputs in rows and inputs in
columns. We assume a reflectionless, reciprocal 12-port device with equally
normalized ports. [SAX](https://github.com/gdsfactory/sax) supplies the
reverse block $T^\mathsf{T}$ through `sax.reciprocal`.

For launch port $j$, the forward field is $y = T e_j$. Replaying $y$ gives
$T^\mathsf{T} y$. Replaying its complex conjugate gives
$T^\mathsf{T} \overline{T} e_j = e_j$ because the mesh is unitary.
The conjugation happens at the sources. Replacing the reverse block with
$T^\dagger$ would incorrectly refocus the original phases for any unitary mesh.

[Simphony](https://github.com/BYUCamachoLab/simphony) runs all three launches
for each input. The script checks complex output fields and the 1 mW detector
sum to an absolute tolerance of $10^{-12}$ in normalized units.
The 1.55 µm wavelength is a label for a single frequency-independent matrix.
The CSV contains no reverse measurements, loss or dispersion.

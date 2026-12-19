# Spotting an added tone in a noisy signal

[Open the interactive examples](https://husain-alfadhli.hkfaaf.chatgpt.site/#projects) · [Source](signals.js) · [Tests](signals.test.js)

I contributed to a university team project that simulated motor vibration in MATLAB. This separate, AI-assisted JavaScript demonstration reproduces the calculations on my public portfolio using synthetic data. The added tone is a controlled input. These results cannot diagnose a physical fault.

## Run offline

From this directory, use Node.js 18 or newer. No packages are required.

```sh
node signals.js
node --test signals.test.js
```

## What changes at 310 Hz?

A one-second record sampled at 1 kHz gives the fast Fourier transform 1 Hz spacing. The two runs use the same seeded noise at level 0.35. Only the second run adds a 310 Hz sine wave with amplitude 0.25.

| Frequency | Baseline amplitude | With added tone |
| --- | ---: | ---: |
| 50 Hz | 0.993 | 0.993 |
| 120 Hz | 0.598 | 0.598 |
| 200 Hz | 0.308 | 0.308 |
| 310 Hz | 0.036 | 0.244 |

Noise already contributes at 310 Hz. Its phase affects the combined amplitude, so subtracting the two magnitudes gives a different value from the injected amplitude. A separate noise-free test recovers exactly 0.25 within numerical tolerance.

## RC low-pass filter

The second example computes the voltage across a 100 nF capacitor in series with a 4.7 kΩ resistor. The cutoff is **338.6 Hz**. A sinusoid with a 1 V amplitude at 500 Hz produces an output amplitude of **0.561 V** and **55.9°** of phase lag.

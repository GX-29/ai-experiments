# Keeping a local assistant in sync with a changing context window

**DeepSeek Harness · Unsloth Studio · REA · 10–18 December 2026**

[Run the example](check.py) · [Inspect the tests](test_harness.py)

With Studio set to Auto, the number of tokens available to the assistant can change between sessions. I asked for the assistant to use the active window, then requested functional checks of the registered tools and a day of monitoring. The integration read the current window dynamically and ran the bridge outside Studio’s managed Python environment to avoid locking its files.

## What the checks established

A 10 December note recorded a blocked tool round trip. By 17 December, calls with explicit arguments had confirmed **137 of 308 registered tools** across two providers.

| Provider | Positive functional checks | Registered tools | Coverage |
| --- | ---: | ---: | ---: |
| REA | 120 | 285 | 42.1% |
| Studio | 17 | 23 | 73.9% |
| Combined | 137 | 308 | 44.5% |

The remaining 171 registrations included 157 without a positive test, 13 unavailable for the sample and one with input validation only. Rejecting invalid input can establish that a validator works while leaving the requested operation untested. The combined percentage measures confirmed coverage across registrations. Autonomous tool selection remains unverified.

## Monitoring gaps

Seven online observations matched Studio’s active context at one of three capacities, **139,008**, **127,744** or **170,240** tokens. Studio was offline for the other 138 observations. The 18 December monitoring summary leaves uninterrupted availability unresolved. A future run should keep Studio online for the full interval and log any mismatch separately from connectivity interruptions.

## Try the failure case

From this directory, with Python 3.10 or newer, run

```sh
python check.py
python -m unittest discover -v
```

The first section reconciles the historical counts. The second simulates a fresh sequence of provider responses. Its field names and ordering are illustrative. No services, credentials or packages are required.

| Mock input | Expected adapter result |
| --- | --- |
| Active capacity changes from 139,008 to 127,744 | Return the new value immediately |
| Connection drops | Report offline with no capacity |
| Configured maximum exists but the active value is missing | Report invalid data with no capacity |
| Provider reconnects at 170,240 | Read and return the new value |

A cached answer would silently retain a stale limit. The tests also reject boolean values, zero, negative counts and text where an integer is required.

## Contribution and evidence

I specified Auto mode, clarified which context value should govern and requested the checks. Codex implemented the original adapter and bridge changes, built fixtures and ran the historical tests against third-party software. The public Python example is an AI-assisted reconstruction of the decision logic. It uses aggregate counts from a local tool inventory and monitoring report. Running it checks the arithmetic and mock behavior without accessing a live installation.

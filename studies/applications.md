# Testing local AI inside applications

[Experiment index](../README.md) · August–December 2026

Did a completed request produce a usable result? I checked the model response, the state reported by the application and, where possible, what I could see or hear. These examples draw on session notes and saved test reports.

## 30 August–2 September · From a request to a 3D build

In Kevin, a Minecraft building assistant, I checked whether a local model could retain a request across a clarification, respect terrain constraints and pass a plan to a staged builder.

| Trial | Observed result |
| --- | --- |
| Continue a conversation | The assistant retained the original laboratory request and produced a 20 × 30 × 15 plan. |
| Select an area | Two marked positions and a height of 10 produced a 16 × 9 × 10 server selection and a visible boundary. |
| Resolve a steep site | The assistant asked for clarification. A split-level design with raised supports produced a 24 × 18 × 8 plan and retained the design choice. |
| Execute a four-storey plan | A 40 × 40 × 18 build finished six stages with 11,621 recorded operations. Visual inspection found no stairs to the roof. |

The selected area, terrain plan and four-storey build were separate trials. The final inspection covered one design. The automated roof detector still needed an independent check.

[Read the Kevin case study](kevin.md) for the missing roof access and a separate run where all four model responses parsed as JSON but failed the application schema.

## 18–30 October · Arabic game dialogue and GPU memory

An early request to LM Studio returned a reasoning block alongside the JSON that a game client expected. Once the connection worked, I still found problems with recall and repeated replies. I asked for a comparison of memory use and response speed while retaining Arabic speech recognition. AI assistants implemented the changes and benchmark scripts.

The local speech pipeline shared GPU memory across recognition, dialogue and synthesis. The revised configuration moved unused vision processing off the GPU and released idle caches.

| Synthetic comparison | Before | After | Change |
| --- | ---: | ---: | ---: |
| Peak GPU memory | 18.188 GiB | 16.789 GiB | −1.399 GiB |
| Decoding speed | 77.295 tokens/s | 76.555 tokens/s | −0.96% |

All six recognition samples produced the same transcripts and word error rates across configurations. A broader sample would be needed to assess recognition quality.

In a separate microphone trial, all 23 turns reached playback. A review of 20 first attempts found two clear context failures and left one audio sample pending. Counting completed playbacks alone would have missed the incorrect replies.

[Recalculate the memory and speed changes](../examples/speech-gpu/) from the recorded values.

## December · VENTO V12 motion study

I specified how an AI-assisted engine animation should show the assembly, expose moving parts and illustrate a four-stroke cycle. I also reported browser errors during development. The original VENTO prototype used Three.js and WebGL 2 for a 54-second automatic sequence.

[Explore the interactive cutaway](https://husain-alfadhli.hkfaaf.chatgpt.site/v12.html) · [Linkage, tests and code](../examples/vento-v12/)

The crank-angle schedule places 12 firing events 60° apart over 720°, or two crankshaft revolutions. The display illustrates kinematics. Estimating combustion pressures or torque would require a physical model and validation against measurements.

## 10–18 December · Connecting DeepSeek Harness to local tools

I required the assistant to follow the context size chosen automatically by Unsloth Studio. I also requested functional checks for registered tools and a full day of observation. Codex implemented the adapter, moved the bridge into a separate Python environment and ran the checks.

The initial configuration review on 10 December left tool execution unresolved. The 17–18 December records show which calls later worked with explicit arguments.

| Tool provider | Registered | Positive functional check |
| --- | ---: | ---: |
| REA | 285 | 120 |
| Unsloth Studio | 23 | 17 |
| **Total** | **308** | **137 (44.5%)** |

Of the remaining 171 registrations, 157 had no positive test, 13 were unavailable for the sample and one had input validation only. The table measures coverage. It gives no estimate of how reliably a model selects tools on its own.

In seven online observations, the reported context matched Studio’s chosen setting. The other 138 observations recorded Studio offline. This leaves continuous availability unverified.

[Inspect the coverage calculations and try a mock adapter](../examples/harness/).

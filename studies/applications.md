# Testing local AI inside applications

[Experiment index](../README.md) · August–December 2026

A model may produce a plausible plan while its host application fails to apply a constraint. I reviewed both the model response and the state the application reported. These examples come from local session notes. They have different levels of verification.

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

## 18 October · Structured output in a game client

I tested a local LM Studio endpoint with a game client. A direct request returned a reasoning block alongside the expected JSON object. The initial client preset was incompatible. After the integration connected, the user-facing interaction still struggled with English and Arabic input. These were qualitative observations without a scored language test.

## 9–11 December · Reviewing a generated Three.js engine model

I examined an AI-generated V12 animation report and a separate HTML prototype. The report described calculations for piston motion, firing order and valve timing. The prototype defined a four-stroke sequence and a speed curve. A code review can identify the intended behavior, but browser playback and mechanical fidelity still require independent checks. I excluded the provisional review score from the measurements.

## 10 December · Checking an assistant configuration change

An AI-assisted maintenance run backed up 13 configuration files, repaired configuration errors and restarted the local application. The restart was verified. Connection to a second model, coordinated agents and automated context compaction remained untested.

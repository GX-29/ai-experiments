# Documentary Studio · Reviewing a local video workflow

[Back to the experiment index](../README.md)

**September–November 2026 · AI Forge and Documentary Studio**

I set the acceptance criteria for a local workflow that produced English and Gulf Arabic educational videos. I asked for checks on facts, duration and captions, and required three independent videos to pass before allowing unattended production. Codex and other AI assistants implemented the workflow and ran tests.

**Release decision · 0 of 3 videos qualified for unattended production.** The workflow recovered completed scenes, but a script could still exceed its word limit.

## 16 September · A failed fact check

A local writing model passed its draft to a verifier, then attempted repairs. After two passes, the verifier still blocked a technical claim because the evidence lacked a supporting quotation. Logging the model transitions helped separate a content failure from a runtime failure.

## 24 September · Recovering missing scenes

ComfyUI generated three missing clips for a 19-scene project. The completed preproduction set contained **19 images, 19 video clips and 19 narration tracks**. After the workflow resumed, all 57 file hashes matched their previous values. The check confirmed that resuming preserved the completed assets.

The 16:9 timeline ran for 190.117 seconds. Final export remained manual. The accompanying software suite recorded 489 passes and four skips. Those tests covered software behavior, leaving visual continuity for editorial review.

[Try the file comparison](asset-check.md) on a synthetic 19-scene folder. The example introduces three changes while keeping the total number of files constant.

## 2 October · Timing captions to narration

An English tutorial draft used local Qwen3-TTS narration. Automatic speech recognition (ASR) supplied word timestamps for captions, followed by a review of technical spellings. Timing remained an estimate. A listener would still need to check synchronization and reading pace.

## 10 October · Reusing a research checkpoint

In a separate educational workflow, the extraction step returned five candidate facts. Reloading its checkpoint avoided another model call. Review stopped before those facts could be approved.

## 7 November · Checking speech and repairing audio

Local faster-whisper large-v3 transcribed 15 Gulf Arabic recordings on CPU. Comparing the transcripts with the scripts flagged technical names, units and numbers. In one scene, the script specified **72** and the transcript returned **70**. Listening to the recording was necessary to distinguish a pronunciation issue from a recognition error.

| Review material | Check | Result |
| --- | --- | --- |
| Three English cuts | Replace background music, retain narration and compare encoded video streams | All three picture hashes matched their originals. All three files decoded fully. |
| 41.667-second Gulf Arabic short with English captions | Export existing OmniVoice narration and matched visuals on CPU, then correct the mix | Loudness moved from −21.28 to −16.20 LUFS. The picture hash stayed unchanged. Frame count and caption timing checks passed. |

A separate voice candidate passed 28 software and audio-level checks. Its corrected sample measured −17.8 LUFS with a true peak of −2.0 dBTP. I still rejected the voice for this project after listening for the requested Gulf Arabic accent.

## 25 November · Reviewing the four cuts

Both recent English exports used Qwen3-TTS Aiden. The 38.23-second short included a FLUX.2 Klein 4B illustration and a silent LTX-2.5 image-to-video shot. The longer English cut reached 78.20 seconds against a 180-second target.

All four SRT and WebVTT caption pairs matched cue for cue. Speech accuracy, sustained motion quality and unattended batch completion remained open questions. The Arabic short reused existing recordings, and the long Arabic version remained unfinished.

## Late November · Why the release stayed on hold

One rewrite contained 40 entries. Some contained more than one word, bringing the total to 51 against a limit of 35 to 40 words. A separate GPS pilot reached 154.8 seconds, but the workflow still lacked three independently completed videos that passed all checks.

The next test would submit a script containing several multiword entries and verify that the workflow flags the excess before narration begins.

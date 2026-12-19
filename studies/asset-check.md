# Checking a resumed video project

[Media experiments](media.md) · [Python tool](../tools/asset_check.py) · [Tests](../tests/test_asset_check.py)

In the [September trial](media.md#24-september--recovering-missing-scenes), all 57 files matched after the workflow resumed. Could a file count alone have caught a missing clip, a revised narration track and an extra draft?

This new example uses three small text files per scene to represent image, video and narration assets. It illustrates the check with synthetic inputs. The original media and production code remain private.

## Try the example

Run this from the repository root with Python 3.10 or later. It uses the standard library and cleans up its temporary files on exit.

```sh
python tools/asset_check.py demo
```

```text
Synthetic resume
57/57 matched  |  0 missing  |  0 changed  |  0 extra
Injected changes
55/57 matched  |  1 missing  |  1 changed  |  1 extra
  missing scene-03/video.txt
  changed scene-07/narration.txt
  extra   scene-12/draft.txt
```

**Both scans count 57 files.** The extra draft offsets the missing clip in the count. Of the 57 original paths, 56 remain and 55 still hold the same bytes. A separate listening or viewing check would be needed to judge the quality of the revised take.

## Check a local folder

Pause writes to the folder. Save an inventory before resuming work, then check against the same inventory once the workflow finishes.

```sh
python tools/asset_check.py save scenes baseline.json
python tools/asset_check.py check scenes baseline.json
```

- The inventory stores relative file names and SHA-256 digests. Keep it outside the asset folder and private if the names contain sensitive information.
- The tool scans nested folders and reads files in 1 MiB blocks. It rejects symbolic links inside the folder, empty baselines and attempts to overwrite a saved inventory.
- A rename appears as one missing path and one extra path. Timestamps and empty directories do not affect the result.
- The check exits with `0` for a match, `1` for any differences and `2` for invalid input or a file error.

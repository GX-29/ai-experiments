# Verifying a recovery across three Windows snapshots

[Project index](../README.md) · [Reproducible file comparison](asset-check.md)

**December 2026** · Windows recovery and file integrity

I used Codex to help recover project files from three Windows shadow copies. Several versions of a file could share a name. Keeping each snapshot separate let me preserve the different versions for later review.


The recovery report recorded **6,729 files totalling 19.86 GB** across all three snapshots. A file present in three snapshots contributes three entries to this count. SHA-256 comparisons matched the source and destination for each copied file. That check establishes that the copied bytes matched the selected snapshots. It cannot tell us whether those snapshots contained every lost file or whether a given version was the best one to keep.

## What I would check before selecting a version

1. Compare each timestamped copy with its own source inventory.
2. Group matching relative paths across snapshots and flag content differences for review.
3. Open the candidate project and check its dependencies before choosing a working copy.

The linked Python example demonstrates inventory comparison using synthetic files. It was created for this portfolio. The recovery report, filenames and recovered content remain private.

# What the Windows recovery records verified

[Project index](../README.md) · [Try the file comparison](asset-check.md)

**15 December 2026 · Windows shadow copies**

I asked for three snapshots to be preserved separately so that restoring an older project would leave newer work intact. I set the recovery priorities and requested a list of unresolved paths. Codex performed the copying, integrity checks and Windows folder repairs.

## Reconciling the counts

The same file could appear in several snapshots. I treated each snapshot comparison and each restore operation as separate records.

| Record | Result | What it measures |
| --- | ---: | --- |
| Three snapshot inventories | 2,236 + 2,236 + 2,256 = 6,728 | Pairs of matching SHA-256 values in the individual inventories |
| Combined inventory | 6,729 | Matching pairs, including one additional record |
| Distinct SHA-256 values | 2,179 | Different file contents represented in the combined inventory |
| Restore log | 2,346 | File copies recorded during restoration, totalling 6,653,040,329 bytes |

The follow-up review compared recorded checksums. It did not reread every file. Fifteen known-folder paths matched their defaults, and all three shell checks passed. **Thirty-seven historical paths remained unlocated.** The records cannot establish when those paths disappeared or whether every lost file was recovered.

## Choosing a working copy

When a relative path appears more than once, compare the file contents before selecting a version. Keep conflicting versions separate until the project opens and its dependencies work. A verified copy also needs independent backup storage.

The [Python demonstration](asset-check.md) uses synthetic files to show how one missing file and one extra file can leave the count unchanged. The original inventories and file contents remain private.

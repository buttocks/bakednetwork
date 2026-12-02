# Actual editor verification — 2026-12-02

Evidence: GitHub Actions run 46950022739. Read-only; zero writes.

| Channel | Visible CSS bytes | Visible JS bytes | External CSS | External JS | Asset gate |
|---|---:|---:|---|---|---|
| roh | 0 | 0 | canonical | canonical | PASS |
| wrestling2 | 0 | 5982 | canonical | not canonical | FAIL |
| wrestling3 | 0 | 5982 | canonical | not canonical | FAIL |
| Wrestling4 | 0 | 7765 | canonical | not canonical | FAIL |
| wrestling5 | 0 | 5982 | canonical | not canonical | FAIL |

ROH's visible editor result agrees with the runtime state in this run. Numbered WrestleTube variants are blocked pending reviewed exact JS sources; equal lengths do not prove identical contents. No source export, settings or queue writes. This is the asset gate only, not full tube acceptance.

Next batch: RDH, ddt, DG, indies, joshi. Verify actual editor fields before deciding migration work. Keep numbered variants blocked rather than clearing unknown code.

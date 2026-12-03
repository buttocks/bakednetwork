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

## Batch 4 — run 46951029190

| Channel | Visible CSS bytes | Visible JS bytes | Asset gate |
|---|---:|---:|---|
| RDH | 0 | 0 | PASS, both canonical live assets |
| ddt | 18201 | 6643 | FAIL, both external URLs empty |
| DG | 7075 | 6569 | FAIL, both external URLs empty |
| indies | 6502 | 6619 | FAIL, both external URLs empty |
| joshi | unknown | unknown | BLOCKED, visible settings trigger unavailable |

Repository review: DDT, DragonGate, Indies and Joshi directories contain header fragments and deployment scripts, not reviewed complete matching CSS/JS asset pairs. Do not replace the full skins with header-only files. Full migration is blocked pending reviewed matching sources. Next five checks: joshi (retry visible settings trigger), Noah, rizin, WCW, WWF-WWE. WCW and WWF-WWE have existing skin assets to evaluate against the results. No live writes.

## Batch 5 — run 46952416009

| Channel | Visible CSS bytes | Visible JS bytes | Asset gate |
|---|---:|---:|---|
| joshi | unknown | unknown | BLOCKED, visible settings trigger unavailable |
| Noah | unknown | unknown | BLOCKED, visible settings trigger unavailable |
| rizin | 19934 | 6511 | FAIL, both external URLs empty |
| WCW | 3576 | 1053 | FAIL, both external URLs noncanonical |
| WWF-WWE | 4684 | 1505 | FAIL, both external URLs noncanonical |

WCW and WWF-WWE have repository inline-rules helpers and skin files. Exact source match is not yet established. The next comparison checks only known repository inline-rules files against the visible owner editors and identifies commit-pinned public repository URLs. No source export. Next five: WCW and WWF-WWE source comparison, RetroWrestling, NJPW, boxing. No live writes.

## Batch 6 — run 46954113496

| Channel | Visible CSS bytes | Visible JS bytes | Asset gate |
|---|---:|---:|---|
| WCW | 3576 | 1053 | FAIL; known inline JS matched, CSS not matched |
| WWF-WWE | 4684 | 1505 | FAIL; known inline JS matched, CSS not matched |
| RetroWrestling | 5001 | 1466 | FAIL; pinned external repository sources identified |
| NJPW | 11313 | 6511 | FAIL; external URLs empty |
| boxing | 7548 | 6566 | FAIL; external URLs empty |

WCW and WWF-WWE inline rules JS matches normalized repository source; pinned external CSS at 72a28c8b075659e26dcd91d26f379b3ee460ff1b and cleaned JS at 969cb185f134f7f5a059cf856a5e6b25245ea135. CSS differences cannot be assumed to be whitespace or header patches. Preserve existing code until full reviewed source is available. RetroWrestling uses the same pinned revisions for its respective assets; its repository inline helper is a candidate for comparison, not yet verified. Next five: RetroWrestling source comparison, AJPW, DGalt, LuchaTube, puro. No live writes.

## Batch 7 — run 46956754909

| Channel | Visible CSS bytes | Visible JS bytes | Asset gate |
|---|---:|---:|---|
| RetroWrestling | 5001 | 1466 | FAIL; known inline JS matched, CSS not matched |
| ajpw | unknown | unknown | BLOCKED, visible settings trigger unavailable |
| DGalt | 6889 | 6568 | FAIL, external URLs empty |
| luchatube | 16887 | 6660 | FAIL, external URLs empty |
| puro | 12236 | 6579 | FAIL, external URLs empty |

Next five: Gallios_Lair, grindhouse, joshi2, sumo, Trek. Grindhouse lacks verified backup and is read-only; no migration authorized without that gate. No live writes.

## Batch 8 — run 46959311560
Grindhouse: 16099 CSS / 955 JS bytes; backup unverified; read-only. Joshi2: visible settings trigger unavailable. Sumo: 14572 CSS / 6510 JS bytes, external URLs empty. Owner has removed Gallios_Lair and Trek from the modernization scope. Both were inspected in the previous read-only run before this instruction; zero writes. No future checks or changes on either.

## Batch 9 scope
Independently confirm visible editor fields on the five previously migrated first-batch channels: beavisnbutthead, MTV, shoot, NJPWALT, NWA-TNA. Prior runtime checks are not substitutes for the new editor gate. Gallios_Lair and Trek excluded. The repeat of the three remaining batch 8 channels was triggered by the exclusion commit; no writes.

## Batch 9 — run 46960448841
MTV, Shoot, NJPWALT, NWA-TNA: both visible editors zero bytes and canonical external CSS/JS URLs confirmed. Beavis & Butt-Head: visible settings trigger unavailable; prior runtime result remains provisional. Total directly verified: 6 of 35. Next five: ScaryTube, WID, WIDALT, WID2, WID3. No live writes; owner exclusions remain in force.

## Batch 10 — run 46997818026
ScaryTube, WID, WIDALT, WID2, WID3: both actual visible editor fields empty, canonical external CSS and JS URLs confirmed. 11 of 35 directly verified. No live writes. Next five: Wrestling main, beavisnbutthead, ajpw, joshi and Noah; use visible settings controls at additional viewport widths, no hidden control invocation or permission bypass. Joshi2 remains pending. Owner exclusions unchanged.

## Batch 11 — run 46998574869
Wrestling main: actual visible CSS and JS editors both zero bytes and canonical external URLs confirmed. Beavis & Butt-Head, AJPW, Joshi, NOAH: settings trigger unavailable at all tested widths. Total 12 of 35 directly verified. No further identical access retries. Gallios_Lair and Trek excluded.

## Source candidate staging
WCW, WWF-WWE and RetroWrestling: staged JS-only candidates from exact already-public pinned repository assets, previously matched normalized inline rules helpers and shared Embiggen 1.0.3. Candidate execution order and functionality require preview. CSS remains unmatched and no live deployment is authorized by this staging. No new private source copied. See candidate manifest.

## Classic JS preview and rollout readiness
Run 47000676858 (commit cada778): all three candidates executed with legacy loader removed; one Embiggen, three expanded and one normal cycle, native audio 15 controls, unchanged sampled layouts and no new browser errors. Inherited legacy panel remains; 390px overflow remains; WCW/WWF had four existing page errors. Existing inline helpers were still present in preview. Stage identical canonical JS files and run automatic read-only preflight. Manual apply is separate, rechecks exact pinned and candidate blobs, visible owner JS editor and reviewed source match, preserves CSS/MOTD fingerprints, verifies after each write and restores exact prior matching JS/URL on failure. No CSS or queue writes. No complete acceptance claim.

Preflight run 47001613213 passed WCW (1053 inline JS bytes), WWF-WWE (1505), RetroWrestling (1466), zero writes. Owner continuation approved JS-only rollout. Automatic apply is limited to the first push run immediately following the verified preflight commit 8f76bfff5fc5e6575e702b8c0e37e8c2812807bd; reruns and later pushes are preflight-only unless explicitly dispatched with apply. Existing source checks and rollback remain mandatory. No CSS migration or full acceptance implied.

## Classic JS rollout — run 47006323445
All three canonical JS migrations passed live verification with two writes each, zero visible inline JS bytes, one native Embiggen, 15 native audio controls, no legacy loader, unchanged CSS/MOTD fingerprints. No rollback. This is JS-only acceptance.

## CSS source reconciliation
Historical RetroWrestling spacing deployment run 45921683229 logged its generated selected rule; reconstructed the known fallback, spacing and inline rules blocks in deployment order. This is a partial source candidate, not an exact complete backup. WCW and WWF-WWE inline rules source remains incomplete. Prior visible editor byte counts vs reconstructed repository bytes:

| Tube | Live bytes | Known reconstruction bytes |
|---|---:|---:|
| WCW | 3576 | 3192 |
| WWF-WWE | 4684 | 4300 |
| RetroWrestling | 5001 | 4714 |

Byte counts are diagnostic only; normalization and separators may affect lengths. Exact full source equality has not been established. Obtain owner-supplied full CSS for these three tubes, with sensitive material reviewed before publishing. Do not clear or alter inline CSS using partial sources. No new live command was issued for this reconciliation.

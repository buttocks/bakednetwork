# Baked.live tubes — central project

This directory is the source of truth for **all Baked.live tube administration**. Do not add new tube-management scripts or skins to the separate SlamVision/player repository.

## Organization

- `bridge/`: Shared Baked.live admin bridge, GitHub Actions request transport, read-only skin / playlist / emote audits and documented restoration process.
- `luchatube/`: Lucha Tube-specific skin. Preserve its original art and independent channel JavaScript.
- `NJPW/`: NJPW Tube configuration and future skin changes. Preserve NJPW's own art and JavaScript.
- Add other channels as sibling folders when granted permission.

## Safety and workflow

1. Confirm the channel is registered and verify per-tube admin permissions, then record live state. If Baked.live displays **Unregistered channel** or **This channel is not registered to a CyTube account**, skip immediately. Temporary channels can grant admin rank but settings are forgotten on reload. Never register a channel automatically. Do not modify CSS, JS, MOTD, playlist or other settings in an unregistered channel; resume only after confirmed registration. Use `buttman-gpt` for read-only checks and `buttocks` for authorized writes and rollback.
2. Create and verify a **private** complete backup: CSS, JS, MOTD, chat filters, macros/emote JSON, playlist and artwork references. Keep the downloaded ZIP out of public Git.
3. Identify confirmed broken assets/emotes and only delete after preserving a restore list. Imgur `removed.png` redirects, confirmed 404/410, owner-confirmed Lensdump and known retired hosts may qualify. Treat rate limits and Postimages false failures as uncertain.
4. Preserve current-playing playlist media and channel-specific features. Only refresh available iframe entries after reliable, repeated checks.
5. Use WrestleTube's JavaScript as a **reference baseline**; preserve each tube's feature-specific changes.
6. Use the permanent external CSS/JS deployment policy below for all channel development, regardless of editor size. Migrate existing channels once, with authorization and backup.
7. Validate and verify each live change. Keep the previous version for rollback.

## Permanent external deployment policy (all Baked tubes)

**Grindhouse exception:** Grindhouse is inventory/read-only. Do not deploy, migrate, repair, clean up, or otherwise modify its live configuration, assets, playlist, or channel content unless the user explicitly authorizes a Grindhouse-specific change. General network-wide deployment authorization does not include Grindhouse.

- Each channel has two stable, channel-specific production entry points under its canonical folder in `tubes/`: a permanent JavaScript URL and a permanent CSS URL, normally `<channel>-live.js` and `<channel>-live.css`.
- Use GitHub Pages URLs on `https://buttocks.github.io/bakednetwork/` for those entry points, not immutable commit-pinned or version-numbered URLs. Existing verified stable URLs may be retained instead of renamed.
- After a one-time authorized migration, update the contents of the same live files for every routine release. Do not require channel owners to change URLs again. Keep local JS and CSS editors empty where possible; preserve unrelated inline functionality until it has been safely migrated.
- Put version numbers in source metadata and Git history. Preserve previous working commits for rollback. Validate syntax, scope and compatibility before updating the live files; verify published bytes and browser behavior after deployment. Report publication/cache delays and unverified runtime behavior explicitly.
- Keep each channel isolated. Changes to shared modules must account for all dependent channels. Never copy one channel's settings, artwork, credentials or features into another without authorization.
- Do not commit passwords, private API secrets or sensitive channel backups. Public browser configuration must be explicitly suitable for public delivery.
- Do not migrate another channel's live settings without confirming access, recording the current URLs and creating a private backup. Keep legacy paths compatible while they remain in use.

## Header and MOTD dropdown standard (all managed classic tubes)

- House Rules and other expandable header/MOTD menus must open as floating overlays, never expand the header, push the advertisement/player/chat/playlist downward, or resize the page layout. Keep each channel's existing button position, text, artwork, rules and color scheme.
- Anchor panels beneath the trigger/header, above ordinary page content but below site modals. Use bounded, scrollable panels, viewport-safe widths on mobile, and opaque/readable panel backgrounds. Preserve native details/summary keyboard behavior and toggle-to-close; Escape/outside-click closing should be supported where the existing implementation permits it.
- Apply to existing header/MOTD dropdowns during each channel's rollout or next skin update. Do not add rules to channels without them or replace channel-specific rules. No blanket unverified live changes.
- Verify on desktop and mobile: header height, player/chat/playlist positions stay unchanged when menus open and close; panel is not clipped, fits viewport and remains interactive. WrestleTube's header-overlay.css and ScaryTube's floating House Rules are reference implementations; adapt selectors to each channel.

### RDH permanent entry points

- JS: https://buttocks.github.io/bakednetwork/tubes/RDH/rdh-live.js
- CSS: https://buttocks.github.io/bakednetwork/tubes/RDH/rdh-live.css

These are the production targets for future RDH updates, not the archived versioned builds.

## Separate upstream video players

Existing SlamVision players are currently published by `buttocks/suplex-baked-player`. These are **media-source dependencies**, not the permanent home for Baked.live tube-management code. Do not break existing playlist URLs merely to relocate administrative scripts.

## Access

The GitHub Actions bridge in this repository requires the **repo-scoped** GitHub Actions secret `BAKED_LIVE_PASSWORD` before it can log in. Secrets and sensitive snapshots must never be committed. The request file in `bridge/request.json` triggers a single scoped operation, and results are attached as GitHub Actions artifacts (7-day retention). Do not publish complete channel backups in the public repo.

## Consolidated tube asset library

The following are the **canonical paths for new development**:

- [RDH](./RDH/) — RDH styles, emote support and JavaScript variants.
- [WrestleTube](./WrestleTube/) — original snapshots, dated backups, filter add-ons and the red theme.
- [WID](./WID/) — WID v2/v3 styles, scripts and MOTD.
- [RetroWrestling](./RetroWrestling/) — retro wrestling theme and merged WrestleTube script.
- [WCW](./WCW/) — channel styles, filters and emote definitions.
- [WWE-WWF](./WWE-WWF/) — WWF/WWE releases, theme, filters and JS.
- [Horror](./Horror/) — horror skin, filters and effects.
- [ScaryTube](./ScaryTube/) — ScaryTube skin, filters and emote assets.
- [Shared modules](./shared/modules/) — reusable playlist tools.
- [NJPW](./NJPW/) and [Lucha Tube](./luchatube/) — actively managed tube folders.
- [Shared admin bridge](./bridge/) — authenticated management and backups.

**Legacy URL compatibility:** The old root paths are retained unchanged for now.
Some existing channel settings or jsDelivr links might still load those paths.
Do not remove legacy copies until each affected live tube has been audited,
its external URLs migrated and playback/features verified. Change new code in
the canonical `tubes/` paths, with compatibility copies maintained as needed.
No live channel configuration was changed by this organization commit.

Original snapshots are archival. Do not interpret a copied backup as current
live channel settings or deploy it without a fresh private backup.

## Project navigation

Android app documentation and release downloads are in [android/README.md](../android/README.md). Android application created by keatingfish. Tube and Android automation remain separate under `.github/workflows/`.

## Temporary native Embiggen lifecycle workaround

The verified classic workaround is maintained in `shared/modules/embiggen-lifecycle-fix.js` (v1.0.3). The permanent external JS files for RDH, MTV, Shoot, NJPWALT, NWA-TNA, Beavis and ScaryTube embed the exact shared source inside a marked removable block. This avoids an extra network request or consent prompt. All future native-only classic migrations should use the same block after verification. The workaround intercepts only the known inherited one-shot removal handler; if the upstream native handler changes, it stands aside. Verify three expanded opens (X, Escape, backdrop), normal Macros, and a single surviving button. Remove the temporary blocks after the upstream fix has been verified; do not reintroduce legacy modules. No modern viewer changes.

## Full migration completion gate

A header-only import or external-JS-only repair is interim, not a completed migration. For every registered authorized channel, the target is **both permanent channel-specific GitHub Pages assets, empty local CSS and JS, no redundant legacy module loader, preserved channel-specific features, and successful live runtime verification**. Capture exact original inline and external sources before clearing either editor. Fold overlay rules and the temporary Embiggen repair into the permanent assets. Do not count a partial repair as migrated, or add new inline imports merely to bypass a migration blocker. Preserve existing unrelated settings. Inventory timeouts and unregistered channels are not completed migrations.

### Native controls completion gate (all managed tubes)

One native Audio notifications section in Channel Control; no legacy Audio Notifications Settings section or staged legacy AudioNoticeControls, and no duplicate notification handlers from legacy modules. Keep one native Embiggen and one Macros button. Do not hide duplicates with CSS or remove the native controls. Include already migrated channels in the read-only audit; a blocked or unverified channel is not a pass. Apply the shared native-control gate before accepting any permanent migration, and preserve channel-specific functions independently of the legacy loader.

### WID main independent asset switch

The exact WID main candidate passed its external-only browser preview, including native current-item scrolling, three Embiggen cycles, normal Macros and House Rules geometry at 1440/900/390 px (run 46791697964). The remaining inherited audio panel is independent of the channel asset migration. The scoped WID main transaction may persist the reviewed external assets and clear the backed-up local editors, provided all channel-specific runtime checks pass and the native audio panel is intact with no increase in legacy panels. Any regression rolls back the four settings. A successful asset switch with inherited audio still present is explicitly reported `external-assets-verified-audio-blocked`, not a completed migration. The general completion gate remains unchanged for all other tubes.

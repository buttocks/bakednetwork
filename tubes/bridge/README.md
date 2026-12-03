# Baked.live tube management bridge

The Baked.live administration bridge now belongs to **buttocks/bakednetwork**.

## Channel layout

- `../NJPW/` — NJPW Tube settings and assets.
- `../luchatube/` — Lucha Tube skin, artwork links and adjustments.
- `bridge.mjs` — scoped Baked.live socket/Playwright operations.
- `skin-backup.mjs` — full private backups with MOTD, CSS/JS, macros/emotes JSON, filters, playlists and selected referenced assets.
- `emote-cleanup.mjs` — URL audit; conservative removal of confirmed dead emotes.
- `playlist-audit.mjs` — read-only availability checks, preserving custom iframe/live channel entries.
- `request.json` — the one-time action request; updating this file triggers the GitHub Actions bridge.

## One-time credential in THIS repo

Add `BAKED_LIVE_PASSWORD` as an **Actions repository secret** at:

https://github.com/buttocks/bakednetwork/settings/secrets/actions

The secret from the previous `suplex-baked-player` repository cannot be copied by the GitHub content API. Do not put passwords in commits, workflow logs or chat messages.

The bot uses the existing account `buttman-gpt`. The account has verified global administrator rank 10. The registered scope is defined in `../channels.json`; global permissions do not authorize arbitrary channel changes. Bridge artifacts have a 30-day retention setting. Treat configuration backups as sensitive, and review artifact access before sharing them.

## Session reuse (December 2026)

The main bridge and monthly synchronization share one authenticated browser context per run, with a fresh page per operation. The Firefox acceptance check imports the already authenticated context state instead of submitting a second password login. Failed or ambiguous authentication never triggers repeated password submissions within the same run.

To enable reuse between hosted runners, add a **separate, randomly generated 32-byte key**, expressed as 64 hex characters, to the repository Actions secrets under the name `BAKED_SESSION_KEY`. For example, with an authenticated GitHub CLI on a trusted computer:

```sh
openssl rand -hex 32 | gh secret set BAKED_SESSION_KEY --repo buttocks/bakednetwork
````

The bridge stores only AES-256-GCM ciphertext in a runner-temp cache file. Only verified Baked.live cookie and origin state is included; no raw cookies, session files or encryption keys are committed, printed or uploaded as artifacts. Both workflows share their existing concurrency group and restore the newest encrypted session cache. Cache eviction or confirmed session expiry can require one new login. An unreadable or incorrectly keyed cache fails closed. If rotating the key, delete the existing `baked-session-v1-` caches before using the new key. Do not reuse the password as the encryption key.

Until the secret is configured, these workflows still use at most one password login per run. This does not change standalone legacy maintenance scripts; do not run them in bulk until their authentication paths have been reviewed. Server-side invalidation/cleanup of old sessions is a separate task for the site operator.

## Example read-only request

```json
{
  "schema": 1,
  "request_id": "njpw_audit_sample_01",
  "channel": "NJPW",
  "action": "audit"
}
```

The deployment workflow has no write-token privilege for the repository; the user or authorized connected editor commits each reviewed command. Keep a rollback ZIP before any destructive operation.

## Source organization

All new tube-management code, css/JS and administrative configuration belongs to `tubes/`. Existing SlamVision video **player URLs** remain separate until an explicitly tested player migration.

For JavaScript, use WrestleTube as reference baseline **without overwriting** tube-specific features.

## WrestleTube chat configuration synchronization

Master: `/Wrestling`. Monthly mirrors: `/wrestling2`, `/wrestling3`, `/Wrestling4`, `/wrestling5`, `/WWF-WWE`, `/NWA-TNA`, `/RetroWrestling`, `/shoot`, `/indies`, `/roh`. No other tube participates.

- Configuration: `../shared/wrestling-chat-sync.json`.
- Read-only inventory: `chat-sync-inventory.mjs`.
- Guarded native import pilot: `chat-sync-pilot.mjs`.
- The master is read-only; destination lists are backed up before import.
- Preserve ordered filters and all macro definitions, including duplicate names.
- Verify exact returned lists after import; attempt rollback only when the observed live state can safely be attributed to the import.
- Do not change skins, playlists, or permissions.
- Automatic writes are enabled for these ten mirrors only. The scheduled workflow runs monthly on the first day at 09:13 UTC, subject to GitHub Actions scheduling delays. It skips exact matches and stops on the first failed destination. Set `automaticWrites` to `false` in the shared configuration to disable scheduled writes.

### Verified baseline — 2026-11-25

| Channel | Filters | Macro definitions |
| --- | ---: | ---: |
| Wrestling | 206 | 7973 |
| wrestling2 | 148 | 8990 |
| wrestling3 | 121 | 9180 |
| Wrestling4 | 121 | 9151 |
| wrestling5 | 121 | 7158 |

Each list contains one conflicting duplicate macro name. Inventory preserves those entries rather than choosing a winner. Native import controls were verified in [run 45700407481](https://github.com/buttocks/bakednetwork/actions/runs/45700407481). Wrestling 2 pilot passed in [run 45700731231](https://github.com/buttocks/bakednetwork/actions/runs/45700731231). All four mirrors were verified exact in [run 45701361511](https://github.com/buttocks/bakednetwork/actions/runs/45701361511), with 206 filters and 7973 macro definitions per channel. Monthly synchronization is configured; manual workflow dispatch remains available.


### Expanded monthly scope — 2026-12-02

Nine destinations were verified exact against 193 filters and 7969 macro definitions in [run 46935360416](https://github.com/buttocks/bakednetwork/actions/runs/46935360416). Wrestling5 was confirmed up to date by the owner after a connection timeout. The monthly job now includes all ten explicitly authorized destinations and retains the existing schedule and fail-closed behavior. Counts are read from the fresh master on every run; they are not fixed targets.

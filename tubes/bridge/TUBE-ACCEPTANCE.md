# Mandatory per-tube acceptance gate

Do not mark a tube complete based on static checks, an asset migration, a successful workflow exit, or one visible button. Finish the whole tube before moving on. Use the registered channel identity and verified owner permissions, preserve exact settings and rollback, and report remaining exceptions explicitly.

## Required checks on each tube
- Header: branding, logo, readable text, all menus open/close without moving player, chat or queue; no clipping at 1440, 900 and 390 px; menus remain usable and do not cover other open menus.
- Emotes/macros: exactly one intended Embiggen control; open and close expanded picker via close button, Escape and backdrop, repeat; original button remains; normal picker restores its original dimensions, pagination and behavior. Test actual interactions, not only DOM counts.
- Native controls: audio settings, settings triggers, playlist/playback controls, chat controls, macros; do not remove legacy controls until native equivalence is proven. Inherited duplicate audio remains an explicit blocker, not a pass.
- Skin: header, chat, player, queue, readable contrast and existing channel identity; no broken artwork or unexpected effects.
- Programming: preserve queue entries and permissions; verify managed stream identity, actual playback and TV Guide where applicable; do not add, delete or reorder queue entries during acceptance.
- Assets: both internal CSS and JS editors must contain literally zero bytes; verify independent reconnect, both actual visible editor fields via Channel Settings → Edit → CSS/Javascript (runtime state alone is not sufficient), exact permanent GitHub-hosted external assets, consent flow, dependency availability and no unintended duplicates. Migrate only reviewed source; never publish private backups or embedded credentials.
- Preserve existing MOTD content, filters, emotes, moderation, account settings and channel-specific features unless an explicitly approved change requires otherwise.
- Check desktop and mobile, reload independently after writes, re-run all affected checks and roll back on regression. Never use a timeout or skipped check as a pass.

## Completion states
Record every required check as PASS, FAIL, BLOCKED, or N/A with reason and evidence. Only all applicable PASS qualifies as complete. A rollback is not a fix. For failures, continue with the same tube before advancing, unless owner directs otherwise or an external blocker makes further progress impossible; keep that blocker visible.

Initial priority: ROH (reported Embiggen recurrence after verified header repair), then outstanding network header audit cases. Seasonal effects work is deferred.

## Owner-approved batch operation
Process five tubes sequentially per batch as buttocks. Allow scripts to initialize, wait five seconds before settings commands, wait ten seconds after acknowledgment, reconnect and verify persistence before the next command. Retry connection failures with increasing delays; never blindly resend an unconfirmed mutation. Report once per batch. External blockers remain explicit and do not authorize destructive workarounds.

## Owner exclusions (2026-12-02)
Gallios_Lair and Trek are out of scope for this modernization project. Leave both alone: no audits, logins, previews, settings writes, asset changes, cleanup, or playlist changes. Exclude them from all future modernization batch target lists, including general network-wide operations. Active modernization scope: 35 of 37 registered tubes. Do not unregister them or alter unrelated services.

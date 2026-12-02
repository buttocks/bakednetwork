# Baked Network seasonal effects (v0.1.0)

Development only. No live channel loads this manager yet. The default is OFF.

The independent browser module `seasonal-manager.js` provides lightweight Halloween, Christmas, and celebration overlays. It makes no network requests, changes no channel settings, and owns only its own DOM nodes. Effects honor reduced motion, have no pointer interaction, and expire automatically at the configured UTC end time. No effects are active on load.

To use in a future approved channel integration, load the script, then call:

```js
BakedSeasonal.start({
  enabled: true,
  channels: [{
    channel: "wrestling4",
    enabled: true,
    preset: "halloween",
    start: "2027-10-31T00:00:00Z",
    end: "2027-11-01T00:00:00Z"
  }]
});
```

Dates above are illustrative, not an approved schedule. The manager rejects invalid dates, duplicate channel entries, unknown presets, and channel mismatches. Each channel must be explicitly enabled; all other channels stay off. Use `BakedSeasonal.stop()` for immediate local cleanup or start again with updated settings. A future centrally hosted configuration and authorized admin UI can provide network-wide scheduling and immediate remote disabling. This version does not include those components, and no channel is modified.

## Archive provenance

The original Wrestling4 legacy loader was disabled by changing its active flag only. Its original configuration is preserved in `archive/wrestling4-spider-original.txt`. The recovered upstream module was captured in GitHub Actions run 46822139864, with SHA-256 e402938ebd45be08484563cabd51a5df95f7e95f8a507118b62fc0e74cc3c652. Historical source is retained as inert text, not executed by the new manager. Upstream licensing and compatibility must be reviewed before reusing that code. The new effects implementation is independent of it.

## Safety and verification

- No writes to MOTD, CSS, JS editors, chat, playlist, or account settings.
- No auto-activation or third-party dependencies.
- Fixed isolated overlay, no layout changes or input interception.
- Tests cover default off, channel isolation, time windows, invalid config, reduced motion, stop and reconfiguration.

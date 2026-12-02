# Baked Network seasonal effects (v0.3.0)

Publishing infrastructure is staged; no live channel loads the runtime yet. The published default is OFF.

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

Dates above are illustrative, not an approved schedule. The manager rejects invalid dates, duplicate channel entries, unknown presets, and channel mismatches. Each channel must be explicitly enabled; all other channels stay off. Use `BakedSeasonal.stop()` for immediate local cleanup or start again with updated settings. The authenticated publisher and polling runtime are now available; no channel has been modified or opted in.

## Authorized publishing

1. Open the [control panel](https://buttocks.github.io/bakednetwork/tubes/shared/seasonal/control-panel.html), prepare a draft and copy the JSON.
2. Open the [GitHub publishing workflow](https://github.com/buttocks/bakednetwork/actions/workflows/seasonal-publish.yml) as an authorized repository writer. Select Run workflow on main, choose publish, paste the reviewed JSON and type PUBLISH.
3. For global disable, select disable-all and type DISABLE. The existing schedules are retained, with the global flag switched off.

The workflow validates the registered channel names, unique schedules, UTC dates and supported effects, uses a blob SHA concurrency guard, and reads back the committed configuration. It does not modify channel editors. The public panel does not store or request credentials. The runtime reads the published JSON directly from the repository, polling every 60 seconds with an 8-second fetch timeout; failed fetches clear effects. Propagation can also depend on upstream caching. A global disable is not instantaneous. Individual local cleanup is immediate.

A future approved installation must load seasonal-manager.js followed by runtime.js on the selected channel. Test the installation with the published configuration disabled first. No schedules have been activated.

## Archive provenance

The original Wrestling4 legacy loader was disabled by changing its active flag only. Its original configuration is preserved in `archive/wrestling4-spider-original.txt`. The recovered upstream module was captured in GitHub Actions run 46822139864, with SHA-256 e402938ebd45be08484563cabd51a5df95f7e95f8a507118b62fc0e74cc3c652. Historical source is retained as inert text, not executed by the new manager. Upstream licensing and compatibility must be reviewed before reusing that code. The new effects implementation is independent of it.

## Safety and verification

- No writes to MOTD, CSS, JS editors, chat, playlist, or account settings.
- No auto-activation or third-party dependencies.
- Fixed isolated overlay, no layout changes or input interception.
- Tests cover default off, channel isolation, time windows, invalid config, reduced motion, stop and reconfiguration.

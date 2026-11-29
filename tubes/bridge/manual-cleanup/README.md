# Manual native-feature loader updates

For each listed channel, replace the channel's **External JavaScript** URL with the pinned URL below.

The channel's inline JavaScript was inspected and the prepared cleanup output is byte-for-byte identical to its current contents for all seven channels. Leave the inline JavaScript field unchanged so channel-specific customizations stay in place.

The source files are in [cleaned-loaders](../cleaned-loaders/). The URLs below pin the reviewed loader files to commit `4424280a63a9b44f02b994ca81bf440fcf4de1e0`.

| Channel | Loader file | External JavaScript URL |
| --- | --- | --- |
| Wrestling | [wrestletube.js](../cleaned-loaders/wrestletube.js) | `https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@4424280a63a9b44f02b994ca81bf440fcf4de1e0/tubes/bridge/cleaned-loaders/wrestletube.js` |
| RetroWrestling | [retrowrestling.js](../cleaned-loaders/retrowrestling.js) | `https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@4424280a63a9b44f02b994ca81bf440fcf4de1e0/tubes/bridge/cleaned-loaders/retrowrestling.js` |
| WWF-WWE | [wwf-wwe.js](../cleaned-loaders/wwf-wwe.js) | `https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@4424280a63a9b44f02b994ca81bf440fcf4de1e0/tubes/bridge/cleaned-loaders/wwf-wwe.js` |
| ScaryTube | [scarytube.js](../cleaned-loaders/scarytube.js) | `https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@4424280a63a9b44f02b994ca81bf440fcf4de1e0/tubes/bridge/cleaned-loaders/scarytube.js` |
| WID | [wid.js](../cleaned-loaders/wid.js) | `https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@4424280a63a9b44f02b994ca81bf440fcf4de1e0/tubes/bridge/cleaned-loaders/wid.js` |
| WCW | [wcw.js](../cleaned-loaders/wcw.js) | `https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@4424280a63a9b44f02b994ca81bf440fcf4de1e0/tubes/bridge/cleaned-loaders/wcw.js` |
| NWA-TNA | [nwa-tna.js](../cleaned-loaders/nwa-tna.js) | `https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@4424280a63a9b44f02b994ca81bf440fcf4de1e0/tubes/bridge/cleaned-loaders/nwa-tna.js` |

The loaders remove the disabled legacy PM registration, duplicate queue settings, and legacy user-list auto-hide option. They preserve the working playlist tools, roster renderer, channel-specific scripts, and saved user choices for audio notices.

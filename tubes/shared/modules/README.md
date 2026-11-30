# Shared optional modules

## GIPHY search

The optional `GiphySearch.js` module adds the `$giphy <search terms>` chat command to a Baked.live channel. It uses that channel's API key and is inert unless the channel enables it.

In a channel's internal JavaScript, set the channel configuration after creating the channel object:

```js
window[CHANNEL.name].giphy = {
    enabled: true,
    apiKey: "YOUR_GIPHY_API_KEY"
};
```

Then load the module independently of the sequenced core-module list:

```js
if (window[CHANNEL.name].giphy && window[CHANNEL.name].giphy.enabled) {
    $.getScript("https://buttocks.github.io/bakednetwork/tubes/shared/modules/GiphySearch.js")
        .fail(function (xhr, status, error) {
            console.error("[Baked GIPHY module load]", status, error);
        });
}
```

To make GIPHY optional in another channel, copy both snippets into that channel's JavaScript and set `enabled: false` or remove the loader snippet to disable it. Keep each channel's API key in its own config rather than hard-coding one channel's key into this shared file.

Commands:

- `$giphy taco` — search and post a GIF.
- `$giphy` — show the usage hint.

The module reports HTTP status or a network/CORS error in chat if a request fails.


### Required chat filters and permissions

The client posts a selected GIPHY image URL followed by `.pic`. The channel must have an active image-embedding chat filter that recognizes that suffix and permits matching links. Without it, the search can succeed but chat will display a URL instead of an embedded GIF.

The reference filter definitions are saved in [GiphySearch.chatfilters.json](GiphySearch.chatfilters.json), extracted from the November 22, 2026 Baked.live filter backup:

- **Image Embed: pic** — required with the default embed code; flags `gi`, active, filterlinks enabled; limits the thumbnail to 160 x 160 pixels.
- **Advanced Color RegEx #4** — optional for colored errors (default prefix `ssc:red `); flags `gi`, active, filterlinks disabled.

Keep the existing channel's other filters and their order. Merge these entries only when absent; do not replace a complete chat-filter list with this two-entry reference. The JSON is a reference for the individual filter fields, not a verified full-channel import package. The historical image replacement uses HTTP; browsers may upgrade it or block mixed content. If needed, use HTTPS in both replacement URLs and retest embedding. This HTTPS change has not been tested on the live channel. The live Beavis and Butt-Head filter export was not independently retrieved; these definitions come from the saved filter backup.

The viewer must click **Allow** on Baked.live's channel special-features permission prompt. The module requires the channel object, CLIENT, socket, jQuery, a valid GIPHY API key, and network access to the GIPHY API and returned GIF host. The browser-side API key is visible to clients; never use a private server credential or include an actual key in a portable package.

### Known-good integration

- Configure GIPHY before loading it, and use one independent loader call as above. Do not also add it to the sequenced loader. The legacy loader can stall when unrelated add-ons fail (e.g. whispers).
- Retain existing chat color and media-embedding features. The chat-color module is supported, not required; it can wrap commands in HTML before the GIPHY listener receives them.
- On November 30, 2026 the Beavis and Butt-Head channel returned embedded GIFs for `$giphy wwe`, `$giphy taco`, and `$giphy wrestling` after the HTML-normalization fix (commit a762821654bba91378d7b3b718df355aafc6b590).
- The observed failing payload was `<span class="baked-chat-color" style="color:#d3d3d3">$giphy wwe</span>`. The earlier anchored command regex silently ignored it. The fixed module extracts text from HTML using an inert template before matching, without inserting HTML into the page or disabling chat colors. Preserve this behavior in all future versions.
- Commands are case-insensitive, limited to 50 search characters, and processed only for the local user's own chat events. Search selects a random result from up to 25 results, rating `r`. A duplicate-load guard prevents multiple handlers.

### Test checklist and troubleshooting

1. Enable special features, configure the key, load the module, and hard-refresh.
2. Test `$giphy taco`, `$giphy wwe`, and `$giphy wrestling` with chat colors enabled. Verify embedded GIFs, not raw links.
3. Test without chat colors and test bare `$giphy` for the usage hint. These are regression checks, not all independently confirmed in the final live test.
4. In Firefox DevTools > Network, select All or XHR, filter for giphy, and issue a fresh command. A missing request points to loading or command parsing; HTTP 429 indicates rate limiting; HTTP 200 without an embed points to returned media, chat posting, or chat filters.
5. In Console, check module and configuration without displaying the key:

```js
({
  loaded: !!window.CLIENT?.giphySearchModuleLoaded,
  configured: !!window[window.CHANNEL?.name]?.giphy,
  enabled: window[window.CHANNEL?.name]?.giphy?.enabled,
  hasAPIKey: !!window[window.CHANNEL?.name]?.giphy?.apiKey
})
```

6. If loaded but no API request, temporarily inspect incoming chat events:

```js
socket.on("chatMsg", d => console.log("GIPHY DEBUG", d.msg, d.username, CLIENT.name, d.username === CLIENT.name));
```

Refresh to remove this temporary listener. Avoid a second login with the same account in the same channel during testing; a duplicate-login kick can interrupt a search.

The existing module reports HTTP or network/CORS failures but has no explicit request timeout. No runtime code changes were made as part of documenting this package.

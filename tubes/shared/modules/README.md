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

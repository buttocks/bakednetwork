# Shared optional modules

## GIPHY search

The optional `GiphySearch.js` module adds the `$giphy <search terms>` chat command to a Baked.live channel. It uses that channel's API key and stays inactive unless both its loader entry and channel configuration are enabled.

In a channel's internal JavaScript, add the configuration after the channel object is created:

```js
window[CHANNEL.name].giphy = {
    enabled: true,
    apiKey: "YOUR_GIPHY_API_KEY"
};
```

Add this entry inside the existing sequenced loader's `modules` object:

```js
giphySearch: {
    active: 1,
    rank: -1,
    url: "https://buttocks.github.io/bakednetwork/tubes/shared/modules/GiphySearch.js",
    done: true
},
```

Use `active: 0` to leave the module installed but off. Set `enabled: false` to disable it from the channel configuration. The GIPHY key stays in each channel's own configuration, so the shared module can be reused without hard-coding one channel's key into the module file.

Commands:

- `$giphy taco` — search and post a GIF.
- `$giphy` — show the usage hint.

The module reports HTTP status or a network/CORS error in chat if a request fails.

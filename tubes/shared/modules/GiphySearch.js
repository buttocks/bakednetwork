/*!
 * Baked.live shared optional module: GIPHY search command
 *
 * In a channel's internal JavaScript, configure:
 *   window[CHANNEL.name].giphy = { enabled: true, apiKey: "YOUR_GIPHY_API_KEY" };
 *
 * Load independently of the sequenced core-module loader (one call only):
 *   if (window[CHANNEL.name].giphy.enabled) {
 *       $.getScript("https://buttocks.github.io/bakednetwork/tubes/shared/modules/GiphySearch.js");
 *   }
 *
 * Disable for a channel with enabled:false or omit the loader.
 * See README.md and GiphySearch.chatfilters.json for required .pic embedding,
 * optional ssc:red coloring, special-features permission and integration tests.
 * Chat command: $giphy search terms
 */
(function (w) {
    if (!w.CHANNEL || !w.CLIENT || !w.socket || !w.$) { return; }

    var channel = w[w.CHANNEL.name];
    var config = channel && channel.giphy;
    if (!config || config.enabled === false || !config.apiKey) { return; }
    if (w.CLIENT.giphySearchModuleLoaded) { return; }

    var apiKey = String(config.apiKey);
    var embedCode = config.embedCode || ".pic";
    var errorCode = config.errorCode || "ssc:red ";

    function reply(message) {
        w.socket.emit("chatMsg", { msg: message, meta: {} });
    }

    function search(query) {
        w.$.getJSON("https://api.giphy.com/v1/gifs/search", {
            api_key: apiKey,
            q: query,
            limit: 25,
            rating: "r"
        })
        .done(function (data) {
            var results = data && Array.isArray(data.data) ? data.data : [];
            if (!results.length) {
                reply(errorCode + " No GIF found for " + query);
                return;
            }

            var result = results[Math.floor(Math.random() * results.length)];
            var image = result && result.images && result.images.original && result.images.original.url;
            if (!image) {
                reply(errorCode + " No usable GIF found for " + query);
                return;
            }

            reply(image + embedCode);
        })
        .fail(function (xhr, status, error) {
            var httpStatus = Number(xhr && xhr.status) || 0;
            var apiMessage = xhr && xhr.responseJSON && xhr.responseJSON.meta && xhr.responseJSON.meta.msg;
            var reason = httpStatus ? "HTTP " + httpStatus : "network/CORS error";
            if (apiMessage) { reason += " (" + apiMessage + ")"; }
            console.error("[Baked GIPHY]", reason, status, error);
            reply(errorCode + " Giphy search failed: " + reason + ".");
        });
    }

    w.CLIENT.giphySearchModuleLoaded = true;
    w.socket.on("chatMsg", function (data) {
        if (!data || w.CLIENT.name !== data.username) { return; }

        // Chat color and other formatting add HTML around chat commands.
        // Parse in an inert template; never insert received HTML into the page.
        var message = String(data.msg || "").trim();
        if (message.charAt(0) === "<") {
            var template = w.document.createElement("template");
            template.innerHTML = message;
            message = template.content.textContent.trim();
        }
        var command = message.match(/^\$giphy(?:\s+([\s\S]*))?$/i);
        if (!command) { return; }

        var query = (command[1] || "").trim();
        if (!query) {
            reply(errorCode + " Usage: $giphy search terms");
            return;
        }

        if (query.length > 50) {
            reply(errorCode + " Search terms must be 50 characters or fewer.");
            return;
        }

        search(query);
    });
})(window);

/* TrekTube Ghost Reset - Command: /rd */
(function() {
    const handleReset = function() {
        // 1. Get the current number from your h1 tag
        const countText = document.getElementById('drinkcount') ? document.getElementById('drinkcount').innerText : "0";
        const total = parseInt(countText.match(/(\d+)/)) || 0;

        if (total > 0) {
            // 2. Find the socket and send the secret /d-# command
            const s = window.socket || (window[CHANNEL.name] && window[CHANNEL.name].socket) || CLIENT.socket;
            if (s) {
                s.emit("chatMsg", { msg: "/d-" + total });
            }
        }
    };

    // Listen for the 'Enter' key before any other script can hear it
    window.addEventListener('keydown', function(e) {
        const input = document.getElementById('chatline');
        // Only trigger if we are typing in the chatbox and hit Enter
        if (e.target === input && e.which === 13) {
            const val = input.value.trim();

            if (val === '/rd' || val === '/resetdrinks') {
                // STOP the message from appearing in chat or going to server
                e.preventDefault();
                e.stopImmediatePropagation();
                e.stopPropagation();

                handleReset();

                // Clear the box immediately
                input.value = '';
                return false;
            }
        }
    }, true); // The "true" here makes this higher priority than the main script
})();

/*!
 **|  Baked.live Channel: TrekTube Internal Script
 **|

 **|  Copyright 2014-2016 All Rights Reserved
 **|
 **@preserve
 */
if (!this[CHANNEL.name]) {
    this[CHANNEL.name] = {}
}
if (!this[CHANNEL.name].branding) {
    this[CHANNEL.name].branding = $(".navbar-brand").html("").css({
        "background-image": 'url("https://i.imgur.com/H5I7Kqu.png")',
        "background-size": "95%",
        "min-width": "50px",
        "background-repeat": "no-repeat",
        "background-position": "center center"
    })
}
if (!this[CHANNEL.name].favicon) {
    this[CHANNEL.name].favicon = $("<link/>").prop("id", "favicon").attr("rel", "shortcut icon").attr("type", "image/png").attr("sizes", "64x64").attr("href", "https://i.imgur.com/H5I7Kqu.png").appendTo("head")
}


({options:{designator:{prefix:"geek-",delay:90*1e3},playlist:{collapse:false,inlineBlame:false,moveReporting:true,quickQuality:false,recentMedia:false,simpleLeader:true,syncCheck:true,thumbnails:false,timeEstimates:false,volumeControl:false},userlist:{autoHider:false},various:{notepad:true},whispers:{joins:false,parts:false}},modules:{settings:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_settings.min.js",done:true},audio:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_audiolib.js",done:true},privmsg:{active:1,rank:1,url:"https://resources.pink.horse/js/module_privmsg.min.js",done:true},whispers:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_whispers.min.js",done:true,cache:false},userlist:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_userlist.min.js",done:true},md5hash:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_md5.min.js",done:true},designator:{active:0,rank:-1,url:"https://resources.pink.horse/js/module_designator.min.js",done:true},playlist:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_playlist.min.js",done:true},notifier:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_alerts.min.js",done:true},hotkeys:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_hotkeys.min.js",done:true},various:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_various.min.js",done:true},embedmedia:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_embedmedia.min.js",done:true},chaticons:{active:0,rank:-1,url:"https://resources.pink.horse/js/module_chaticons.min.js",done:true},ci_library:{active:0,rank:-1,url:"https://resources.pink.horse/js/library_chaticons.min.js",done:true,cache:false},AvtrClient:{active:0,rank:-1,url:"https://resources.pink.horse/js/AvatarClient.min.js",done:true},fancysheet:{active:0,rank:-1,url:"https://resources.pink.horse/js/custom_fancysheet.min.js",done:true},customcode:{active:0,rank:-1,url:"https://resources.pink.horse/js/custom_mlpa.min.js",done:true,cache:false},time:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_time.min.js",done:true},search:{active:0,rank:-1,url:"https://resources.pink.horse/js/module_search.min.js",done:true},snow:{active:0,rank:1,url:"https://resources.pink.horse/js/module_snow.js",done:true},spider:{active:0,rank:1,url:"https://resources.pink.horse/js/module_spider.js",done:true}},getScript:function(url,success,cache=true){return jQuery.ajax({url:url,cache:cache,success:success,type:"GET",dataType:"script"})},initialize:function(){if(CLIENT.modules){return}else{CLIENT.modules=this}window[CHANNEL.name].modulesOptions=this.options;console.info("[Baked modules]","Begin Loading.");this.index=Object.keys(this.modules);this.sequencerLoader();this.cache=false},sequencerLoader:function(){if(this.state.prev){setTimeout(this.modules[this.state.prev].done,0);this.state.prev=""}if(this.state.pos>=this.index.length){return console.info("[Baked modules]","Loading Complete.")}var currKey=this.index[this.state.pos];if(this.state.pos<this.index.length){if(this.modules[currKey].active){if(this.modules[currKey].rank<=CLIENT.rank){console.info("[Baked modules]","Loading:",currKey);this.state.prev=currKey;this.state.pos++;let cache=typeof this.modules[currKey].cache=="undefined"?this.cache:this.modules[currKey].cache;this.getScript(this.modules[currKey].url,this.sequencerLoader.bind(this),cache)}else{if(this.modules[currKey].rank===0&&CLIENT.rank===-1){(function(module){socket.once("login",data=>{if(data.success){this.getScript(module.url,false,this.cache)}})})(this.modules[currKey])}this.state.pos++;this.sequencerLoader()}}else{this.state.pos++;this.sequencerLoader()}}},state:{prev:"",pos:0}}).initialize();

/*
 ** Navbar Autohider
 */
$("#navbar-autohide").remove();
(function() {

    if ($("#navbar-autohide").length)
        return

    $("<style>")
        .prop("id", "navbar-autohide")
        .attr("type", "text/css")
        .appendTo("head")
        .text("\
\
@media screen and (min-width: 1024px){\
    nav.navbar:not(:hover) { opacity: 0.15; transition: opacity .5s ease-out;}\
    nav.navbar:hover { opacity: 1.00; transition: opacity .3s ease-out;}\
}\
\
");

})();

/*
**  Client-side Giphy Search Bot Command Emulation

*/

({
    embedCode: '.pic',
    errorCode: 'ssc:red ',
    giphyKey: 'dc6zaTOxFJmzC',
    setupListener: function(){
        socket.on("chatMsg", this.handleChatMsg.bind(this)); 
    },
    handleChatMsg: function(data){
        if (CLIENT.name === data.username && data.msg.trim().indexOf('$giphy') > -1){
            var search = data.msg.trim().split('$giphy').pop();
            this.giphySearch(search);
        }
    },
    giphySearch: function(query){
        $.getJSON(`https://api.giphy.com/v1/gifs/search?api_key=${this.giphyKey}&q=${encodeURIComponent(query)}`)
            .done((data)=>{
                if(data.data.length > 0){ 
                    var index = Math.floor(Math.random()*data.data.length); 
                    var image = data.data[index].images.original.url; 
                    //console.log(image); 
                    socket.emit("chatMsg", { msg: image + this.embedCode, meta: {} });
                    }
                else {
                    //console.log("No gif found for " + search); 
                    socket.emit("chatMsg", { msg: this.errorCode + " No gif found for " + search }); 
                    }     
            })
            .error(function(data) { 
                console.error("Giphy error: " + data);
            })
            ;
    },
    start: function(){
        if(CLIENT.giphy){ return }else{ CLIENT.giphy = this }
        this.setupListener();
    },
}).start();



setInterval(function(){
    USEROPTS.sort_rank = 1;
    USEROPTS.sort_afk = 1;

},1000);
USEROPTS.qbtn_hide = "true";

$("#showchansettings").text("Mod Menu");
$(".server-msg-reconnect").text("Welcome aboard!");
$(".server-msg-disconnect").text("Your connection is experiencing subspae interference!");
$("#showsearch").text("Search");
$("#showmediaurl").text("Add");
$("#clearplaylist").text("Clear");
$("#mediarefresh").text("Refresh Media");
$("#emotelistbtn").text("Macros");

/* ** TrekTube Robust Reset Filter
** This version looks deeper for the socket and logs progress to the console (F12)
*/
(function() {
    $('#chatline').on('keydown', function(e) {
        if (e.which === 13) {
            var input = $(this);
            var msg = input.val().trim();

            if (msg === '/resetdrinks' && CLIENT.rank >= 2) {
                e.preventDefault();
                e.stopImmediatePropagation();

                // 1. Get total
                var currentTotal = parseInt($('#drinkcount').text()) || 0;
                console.log("[DrinkReset] Detected total:", currentTotal);

                if (currentTotal > 0) {
                    // 2. Find the active socket (checking 3 different common locations)
                    var s = window.socket || 
                            (window[CHANNEL.name] && window[CHANNEL.name].socket) || 
                            (window.CLIENT && CLIENT.socket);
                    
                    if (s && s.connected !== false) {
                        var cmd = "/d-" + currentTotal;
                        console.log("[DrinkReset] Sending command:", cmd);
                        s.emit("chatMsg", { msg: cmd });
                    } else {
                        console.error("[DrinkReset] Socket not found or not connected!");
                        // Fallback: If the socket is hidden, try the standard chat function
                        if (typeof window.uiHandleSendMessage === "function") {
                             window.uiHandleSendMessage("/d-" + currentTotal);
                        }
                    }
                }

                input.val('');
            }
        }
    });
})();
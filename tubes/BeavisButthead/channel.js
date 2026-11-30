/*!
**|  baked.live Channel: Beavis and Butt-Head Internal Script
**|
**|  All code written by Xaekai except where otherwise noted.
**|  Copyright 2014-2016 All Rights Reserved
**|
**@preserve
*/
if(!this[CHANNEL.name]){this[CHANNEL.name]={}}
if(!this[CHANNEL.name].branding){this[CHANNEL.name].branding=$(".navbar-brand").html("").css({"background-image":'url("https://www.abajournal.com/images/main_images/673px-MTV-Logo.svg_.png")',"background-size":"100%","min-width":"60px","background-repeat":"no-repeat","background-position":"center center"})}
/*!
**|   Xaekai's Sequenced Module Loader
**|
**@preserve
*/
({options:{designator:{prefix:"Daria-",delay:90*1e3},
playlist:{collapse:true,
hidePlaylist:true,
inlineBlame:true,
moveReporting:true,
quickQuality:false,
recentMedia:true,
simpleLeader:true,
syncCheck:true,
thumbnails:true,
timeEstimates:true,
volumeControl:false},
chatext:{persistIgnore:true,
smartScroll:true,
maxMessages:120},
userlist:{autoHider:true},
various:{notepad:true,emoteToggle:true}},
modules:
{settings:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_settings.min.js",done:true},audio:{active:1,rank:-1,url:"https://resources.pink.horse/oldjs/external_audiolib.js",done:true},privmsg:{active:1,rank:1,url:"https://resources.pink.horse/js/module_privmsg.min.js",done:true},whispers:{active:1,rank:-1,url:"https://baked.live/js/mw.js",done:true},userlist:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_userlist.min.js",done:true},md5hash:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_md5.min.js",done:true},designator:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_designator.min.js",done:true},playlist:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_playlist.min.js",done:true},notifier:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_alerts.min.js",done:true},chatline:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_chatline.min.js",done:true},chatext:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_chatext.min.js",done:true},chatcolor:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_chatcolor.min.js",done:true},colormap:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_colormap.min.js",done:true},unimoji:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_unimoji.min.js",done:true},dectalk:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_tts.min.js",done:true},hotkeys:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_hotkeys.min.js",done:true},layout:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_layout.min.js",done:true},various:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_various.min.js",done:true},embedmedia:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_embedmedia.min.js",done:true},chaticons:{active:0,rank:-1,url:"https://resources.pink.horse/js/module_chaticons.min.js",done:true},ci_library:{active:1,rank:-1,url:"https://resources.pink.horse/js/library_chaticons.min.js",done:true},AvtrClient:{active:0,rank:-1,url:"https://resources.pink.horse/js/AvatarClient.min.js",done:true},fancysheet:{active:0,rank:-1,url:"https://resources.pink.horse/js/custom_fancysheet.min.js",done:true},customcode:{active:0,rank:-1,url:"https://resources.pink.horse/js/custom_mlpa.min.js",done:true},time:{active:1,rank:-1,url:"https://resources.pink.horse/js/module_time.min.js",done:true},search:{active:0,rank:-1,url:"https://resources.pink.horse/js/module_search.min.js",done:true},snow:{active:0,rank:-1,url:"https://resources.pink.horse/oldjs/snowstorm_loader.js",done:true}},initialize:function(){if(CLIENT.modules){return}else{CLIENT.modules=this}window[CHANNEL.name].modulesOptions=this.options;console.info("[XaeModule]","Begin Loading.");this.index=Object.keys(this.modules);this.sequencerLoader()},sequencerLoader:function(){if(this.state.prev){setTimeout(this.modules[this.state.prev].done,0);this.state.prev=""}if(this.state.pos>=this.index.length){return console.info("[XaeModule]","Loading Complete.")}var currKey=this.index[this.state.pos];if(this.state.pos<this.index.length){if(this.modules[currKey].active){if(this.modules[currKey].rank<=CLIENT.rank){console.info("[XaeModule]","Loading:",currKey);this.state.prev=currKey;this.state.pos++;$.getScript(this.modules[currKey].url,this.sequencerLoader.bind(this))}else{if(this.modules[currKey].rank===0&&CLIENT.rank===-1){(function(module){socket.once("login",(data=>{if(data.success){$.getScript(module.url)}}))})(this.modules[currKey])}this.state.pos++;this.sequencerLoader()}}else{this.state.pos++;this.sequencerLoader()}}},state:{prev:"",pos:0}}).initialize();

/*
**  Client-side Giphy Search Bot Command Emulation
**    Written by Xaekai
*/

({
    embedCode: '.pic',
    errorCode: 'ssc:red ',
    apiKey: '5ewwIYsSLXGPZjsponJ7C9KioJWRoVaC',
    setupListener: function(){
        socket.on("chatMsg", this.handleChatMsg.bind(this));
    },
    handleChatMsg: function(data){
        if (!data || CLIENT.name !== data.username){ return; }

        var message = String(data.msg || '').trim();
        var command = message.match(/^\$giphy(?:\s+([\s\S]*))?$/i);
        if (!command){ return; }

        var query = (command[1] || '').trim();
        if (!query){
            socket.emit("chatMsg", { msg: this.errorCode + " Usage: $giphy search terms", meta: {} });
            return;
        }

        if (query.length > 50){
            socket.emit("chatMsg", { msg: this.errorCode + " Search terms must be 50 characters or fewer.", meta: {} });
            return;
        }

        this.giphySearch(query);
    },
    giphySearch: function(query){
        $.getJSON("https://api.giphy.com/v1/gifs/search", {
            api_key: this.apiKey,
            q: query,
            limit: 25,
            rating: "r"
        })
            .done((data)=>{
                var results = data && Array.isArray(data.data) ? data.data : [];
                if(!results.length){
                    socket.emit("chatMsg", { msg: this.errorCode + " No GIF found for " + query, meta: {} });
                    return;
                }

                var result = results[Math.floor(Math.random() * results.length)];
                var image = result && result.images && result.images.original && result.images.original.url;
                if(!image){
                    socket.emit("chatMsg", { msg: this.errorCode + " No usable GIF found for " + query, meta: {} });
                    return;
                }

                socket.emit("chatMsg", { msg: image + this.embedCode, meta: {} });
            })
            .fail((xhr, status, error)=>{
                var httpStatus = Number(xhr && xhr.status) || 0;
                var apiMessage = xhr && xhr.responseJSON && xhr.responseJSON.meta && xhr.responseJSON.meta.msg;
                var reason = httpStatus ? "HTTP " + httpStatus : "network/CORS error";
                if(apiMessage){ reason += " (" + apiMessage + ")"; }
                console.error("[Beavis & Butt-Head Giphy]", reason, status, error);
                socket.emit("chatMsg", { msg: this.errorCode + " Giphy search failed: " + reason + ".", meta: {} });
            });
    },
    start: function(){
        if(CLIENT.giphy){ return }else{ CLIENT.giphy = this }
        this.setupListener();
    },
}).start();

$("a#showchansettings").text("Mod Stuff");
$(".server-msg-reconnect").text("Welcome to Beavis and Butt-Head 24/7!");
$(".server-msg-disconnect").text("Your Connection Is Bad!");
$("#showmediaurl").text("Add");
$("#hidePlaylist").text("Hide Playlist");
$("#mediarefresh").text("Refresh");
$("#unimojiDropLabel").text("");
$("#emotelistbtn").text("Macros");

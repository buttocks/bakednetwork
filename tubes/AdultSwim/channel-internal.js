(function(){
if(window.__BakedAdultSwimBaseLoaded)return;
/*!
 **|  Baked.live Channel: Adult Swim Base Script
 **|
 **@preserve
 */
if (!this[CHANNEL.name]) {
    this[CHANNEL.name] = {}
}
var branding = {name:"Adult Swim 24/7"};


/* Keep legacy audio notices off until the user enables them; preserve saved choices. */
(function(){
    try {
        if (!window.localStorage) return;
        ["Squee","Poll","Priv","Video","Marked"].forEach(function(type){
            var key = CHANNEL.name + "_AudioNotice" + type + "Toggle";
            if (window.localStorage.getItem(key) === null) {
                window.localStorage.setItem(key, "0");
            }
        });
    } catch (e) {}
})();
({options:{designator:{prefix:"geek-",delay:90*1e3},playlist:{collapse:false,inlineBlame:false,moveReporting:true,quickQuality:false,simpleLeader:true,syncCheck:true,volumeControl:false},various:{notepad:true},whispers:{joins:false,parts:false}},modules:{settings:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_settings.min.js",done:true},audio:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_audiolib.js",done:true},whispers:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_whispers.min.js",done:true,cache:false},userlist:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_userlist.min.js",done:true},md5hash:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_md5.min.js",done:true},designator:{active:0,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_designator.min.js",done:true},playlist:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_playlist.min.js",done:true},notifier:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_alerts.min.js",done:true},hotkeys:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_hotkeys.min.js",done:true},various:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_various.min.js",done:true},embedmedia:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_embedmedia.min.js",done:true},chaticons:{active:0,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_chaticons.min.js",done:true},ci_library:{active:0,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/library_chaticons.min.js",done:true,cache:false},AvtrClient:{active:0,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/AvatarClient.min.js",done:true},fancysheet:{active:0,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/custom_fancysheet.min.js",done:true},time:{active:1,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_time.min.js",done:true},search:{active:0,rank:-1,url:"https://cdn.jsdelivr.net/gh/buttocks/bakednetwork@wrestletube-selfhost-v1-20261115/wrestletube/versions/selfhost-v1/js/module_search.min.js",done:true},playlistTools:{active:1,rank:2,url:"https://buttocks.github.io/bakednetwork/tubes/shared/modules/PlaylistTools-Standalone.js",done:true}},getScript:function(url,success,cache=true){return jQuery.ajax({url:url,cache:cache,success:success,type:"GET",dataType:"script",timeout:20000})},initialize:function(){if(CLIENT.modules){return}else{CLIENT.modules=this}window[CHANNEL.name].modulesOptions=this.options;console.info("[Baked modules]","Begin Loading.");this.index=Object.keys(this.modules);this.sequencerLoader();this.cache=false},sequencerLoader:function(){if(this.state.prev){var done=this.modules[this.state.prev].done;if(typeof done==="function")setTimeout(done,0);this.state.prev=""}if(this.state.pos>=this.index.length){return console.info("[Baked modules]","Loading Complete.")}var currKey=this.index[this.state.pos];if(this.state.pos<this.index.length){if(this.modules[currKey].active){if(this.modules[currKey].rank<=CLIENT.rank){console.info("[Baked modules]","Loading:",currKey);this.state.prev=currKey;this.state.pos++;let cache=typeof this.modules[currKey].cache=="undefined"?this.cache:this.modules[currKey].cache;this.getScript(this.modules[currKey].url,this.sequencerLoader.bind(this),cache).fail((xhr,status)=>{console.warn("[Baked modules]","Module failed:",currKey,status);this.state.prev="";this.sequencerLoader()})}else{if(this.modules[currKey].rank===0&&CLIENT.rank===-1){(function(module){socket.once("login",data=>{if(data.success){this.getScript(module.url,false,this.cache)}})})(this.modules[currKey])}this.state.pos++;this.sequencerLoader()}}else{this.state.pos++;this.sequencerLoader()}}},state:{prev:"",pos:0}}).initialize();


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


setInterval(function(){
    USEROPTS.sort_rank = 1;
    USEROPTS.sort_afk = 1;

},1000);
USEROPTS.qbtn_hide = "true";

$("#showchansettings").text("Mod Menu");
$(".server-msg-reconnect").text("Welcome to Adult Swim 24/7! Please add related videos to the playlist!");
$(".server-msg-disconnect").text("Your Connection Is Bad!");
$("#showsearch").text("Search");
$("#showmediaurl").text("Add");
$("#clearplaylist").text("Clear");
$("#mediarefresh").text("Refresh Media");
$("#emotelistbtn").text("Macros");

/* click .channel-emote and append to chat input line */ 


/* click .username and append to chat input line with a colon */ 

/* Keep exactly one site-provided Emoticon List control if legacy and native UI both add it. */
(function(){
    var host = document.getElementById("leftcontrols");
    if (!host) return;
    function removeDuplicates() {
        var buttons = host.querySelectorAll("button#ugh");
        for (var i = 1; i < buttons.length; i++) buttons[i].remove();
    }
    removeDuplicates();
    var observer = new MutationObserver(removeDuplicates);
    observer.observe(host, {childList:true});
})();
/* Adult Swim's existing client-side $giphy command, retained from the channel script. */
({
    embedCode: '.pic',
    errorCode: 'ssc:red ',
    giphyKey: 'dc6zaTOxFJmzC',
    setupListener: function(){
        socket.on("chatMsg", this.handleChatMsg.bind(this));
    },
    handleChatMsg: function(data){
        if (CLIENT.name === data.username && data.msg.trim().indexOf('$giphy') > -1) {
            this.giphySearch(data.msg.trim().split('$giphy').pop());
        }
    },
    giphySearch: function(query){
        $.getJSON('https://api.giphy.com/v1/gifs/search?api_key='+this.giphyKey+'&q='+encodeURIComponent(query))
            .done(function(data){
                if (data.data.length > 0) {
                    var image = data.data[Math.floor(Math.random()*data.data.length)].images.original.url;
                    socket.emit("chatMsg", {msg:image + this.embedCode, meta:{}});
                } else {
                    socket.emit("chatMsg", {msg:this.errorCode + " No gif found for " + query, meta:{}});
                }
            }.bind(this))
            .fail(function(data){
                console.error("Giphy error: " + data);
            });
    },
    start: function(){
        if (CLIENT.giphy) return;
        CLIENT.giphy = this;
        this.setupListener();
    }
}).start();

window.__BakedAdultSwimBaseLoaded=true;
})();

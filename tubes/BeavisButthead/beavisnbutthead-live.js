/*!
**|  baked.live Channel: Beavis and Butt-Head Internal Script
**|
**|  All code written by Xaekai except where otherwise noted.
**|  Copyright 2014-2016 All Rights Reserved
**|
**@preserve
*/
if(!this[CHANNEL.name]){this[CHANNEL.name]={}}
this[CHANNEL.name].giphy={enabled:true,apiKey:"5ewwIYsSLXGPZjsponJ7C9KioJWRoVaC"};
if(!this[CHANNEL.name].branding){this[CHANNEL.name].branding=$(".navbar-brand").html("").css({"background-image":'url("https://www.abajournal.com/images/main_images/673px-MTV-Logo.svg_.png")',"background-size":"100%","min-width":"60px","background-repeat":"no-repeat","background-position":"center center"})}


if(window[CHANNEL.name].giphy && window[CHANNEL.name].giphy.enabled){
    $.getScript("https://buttocks.github.io/bakednetwork/tubes/shared/modules/GiphySearch.js")
        .fail(function(xhr,status,error){ console.error("[Baked GIPHY module load]",status,error); });
}

$("a#showchansettings").text("Mod Stuff");
$(".server-msg-reconnect").text("Welcome to Beavis and Butt-Head 24/7!");
$(".server-msg-disconnect").text("Your Connection Is Bad!");
$("#showmediaurl").text("Add");
$("#hidePlaylist").text("Hide Playlist");
$("#mediarefresh").text("Refresh");
$("#unimojiDropLabel").text("");
$("#emotelistbtn").text("Macros");

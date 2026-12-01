from pathlib import Path
from PIL import Image, ImageOps
import urllib.request, io, json, colorsys
# Exact photo ID and photographer confirmed by the published image filename.
urls=[
 "https://unsplash.com/photos/rydQVdwcgUQ/download?force=true",
 "https://images.squarespace-cdn.com/content/v1/5956b911be6594360273ddb0/1618103483383-0TFK4OKIIOCADIIW8QSW/simon-berger-rydQVdwcgUQ-unsplash.jpg?format=2500w",
 "https://images.squarespace-cdn.com/content/v1/5956b911be6594360273ddb0/1618103483383-0TFK4OKIIOCADIIW8QSW/simon-berger-rydQVdwcgUQ-unsplash.jpg"
]
raw=None
for url in urls:
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0","Accept":"image/*"})
        with urllib.request.urlopen(req,timeout=45) as r:
            data=r.read(35*1024*1024+1)
            if len(data)>35*1024*1024: raise ValueError("Photo exceeds review limit")
            if not r.headers.get("Content-Type","").startswith("image/"): raise ValueError("Endpoint did not return an image")
        with Image.open(io.BytesIO(data)) as candidate:
            candidate.verify()
        raw=data
        print("SCARY_PHOTO_SOURCE "+url)
        break
    except Exception as e:
        print("Photo source unavailable: "+type(e).__name__)
if raw is None: raise RuntimeError("Exact photo unavailable; no substitute used")
im=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert("RGB")
if min(im.size)<400: raise ValueError("Photo resolution too small")
im.thumbnail((2560,2560),Image.Resampling.LANCZOS)
d=Path("tubes/ScaryTube/assets");d.mkdir(parents=True,exist_ok=True)
im.save(d/"rydQVdwcgUQ.webp","WEBP",quality=88,method=6)
sample=im.copy();sample.thumbnail((160,160))
q=sample.quantize(colors=10)
pal=q.getpalette()
swatches=[(n,tuple(pal[3*i:3*i+3])) for n,i in sorted(q.getcolors(),reverse=True)]
def rgb(c):return "#"+"".join(f"{x:02x}" for x in c)
def blend(a,b,t):return tuple(round(x*(1-t)+y*t) for x,y in zip(a,b))
# Use the actual dominant photographic hues, with dark surfaces and readable text.
base=swatches[0][1]
accent=max(swatches,key=lambda nc:colorsys.rgb_to_hsv(*(x/255 for x in nc[1]))[1]*min(nc[0],2500))[1]
panel=blend(base,(12,13,16),.82)
surface=blend(base,(16,17,20),.7)
border=blend(base,(124,119,119),.62)
ink=blend(base,(245,242,236),.94)
highlight=blend(accent,(223,116,111),.86)
print("SCARY_PHOTO "+json.dumps({"width":im.width,"height":im.height,"palette":[rgb(c) for _,c in swatches],"surface":rgb(surface),"accent":rgb(highlight)}))
css=r'''
/* BEGIN SCARYTUBE PHOTOGRAPHIC SKIN */
body:has(#horror-banner):not(.cinemachat){
 --sc-photo-ink:INK;--sc-photo-panel:PANEL;--sc-photo-surface:SURFACE;
 --sc-photo-edge:EDGE;--sc-photo-accent:ACCENT;
 background-color:PANEL!important;
 background-image:linear-gradient(180deg,rgba(10,10,14,.06),rgba(10,10,14,.18)),url("https://buttocks.github.io/bakednetwork/tubes/ScaryTube/assets/rydQVdwcgUQ.webp")!important;
 background-size:cover!important;background-position:center center!important;
 background-repeat:no-repeat!important;background-attachment:fixed!important;
}
body:has(#horror-banner):not(.cinemachat) :is(#wrap,#mainpage,#footer){background:transparent!important}
body:has(#horror-banner):not(.cinemachat) :is(#leftpane,#rightpane,#chatwrap,#playlistwrap){background:transparent!important}
body:has(#horror-banner):not(.cinemachat) #horror-banner{
 background:linear-gradient(110deg,PANELCC,SURFACED9,PANELB3)!important;
 border-color:EDGE!important;border-top-color:ACCENT!important;
 box-shadow:0 4px 20px #0008!important;
}
body:has(#horror-banner):not(.cinemachat) #horror-banner .horror-banner-identity strong{color:INK!important;text-shadow:0 3px 6px #000}
body:has(#horror-banner):not(.cinemachat) #horror-banner .horror-banner-identity em{color:ACCENT!important}
body:has(#horror-banner):not(.cinemachat) :is(#messagebuffer,#userlist,#queue){background:PANELE8!important;border-color:EDGE!important;color:INK}
body:has(#horror-banner):not(.cinemachat) :is(#chatheader,#chatinput,#videowrap-header,#currenttitle){background:SURFACEF2!important;border-color:EDGE!important;color:INK!important}
body:has(#horror-banner):not(.cinemachat) #videowrap{background:#08090c!important;border-color:EDGE!important;box-shadow:0 4px 20px #0009}
body:has(#horror-banner):not(.cinemachat) #queue .queue_entry{background:SURFACEEB!important;border-color:EDGE!important}
body:has(#horror-banner):not(.cinemachat) #queue .queue_entry.queue_active{background:#4b272bf2!important;border-color:ACCENT!important;box-shadow:inset 3px 0 ACCENT}
body:has(#horror-banner):not(.cinemachat) #queue .qe_title{color:INK!important}
body:has(#horror-banner):not(.cinemachat) :is(#chatwrap,#leftpane,#rightpane,#horror-banner) .btn-default,
body:has(#horror-banner):not(.cinemachat) :is(#horror-effects-toggle,#scary-inline-rules summary){
 background:SURFACE!important;border-color:EDGE!important;color:INK!important;
}
body:has(#horror-banner):not(.cinemachat) :is(#horror-effects-toggle,#scary-inline-rules summary):hover{
 border-color:ACCENT!important;color:ACCENT!important;
}
body:has(#horror-banner):not(.cinemachat) :is(#horror-effects-dropdown,#scary-inline-rules ol){
 background:PANELFA!important;border-color:EDGE!important;color:INK!important;
}
@media(max-width:780px){body:has(#horror-banner):not(.cinemachat){background-attachment:scroll!important}}
/* END SCARYTUBE PHOTOGRAPHIC SKIN */
'''
for k,c in {"INK":ink,"PANEL":panel,"SURFACE":surface,"EDGE":border,"ACCENT":highlight}.items():
    css=css.replace(k,rgb(c))
Path("tubes/ScaryTube/photo-skin-candidate.css").write_text(css.strip()+"\n")
Path("tubes/ScaryTube/assets/PHOTO-SOURCE.md").write_text("Photograph by Simon Berger: https://unsplash.com/photos/rydQVdwcgUQ\n\nOwner-selected photo, resized and encoded as WebP. Retrieved from: "+url+"\n")

// The shell is specified in mm. The display uses the panel's pixel aspect,
// independent of the size and orientation of the store artwork.
function deviceGeometry(dev,land,bare){
 const [mmW,mmH,panel,radius]=bodies[dev]
 const ratio=bare?panel:mmH/mmW
 const a=426,b=land?a/ratio:a*ratio
 const t=bare?0:(panel*Math.min(a,b)-Math.max(a,b))/(2*(panel-1))
 return {a,b,ratio,t,r:bare?0:radius/(land?ratio:1)}
}
function imagePlacement(iw,ih,w,h,contain){
 const scale=(contain?Math.min:Math.max)(w/iw,h/ih)
 const width=iw*scale,height=ih*scale
 return {x:(w-width)/2,y:(h-height)/2,width,height}
}
// Canvas fillText(maxWidth) condenses glyphs. Keep the original typeface.
function naturalText(c,str,x,y,limit){
 const scale=Math.min(1,limit/Math.max(1,c.measureText(str).width))
 c.save();c.translate(x,y);c.scale(scale,scale);c.fillText(str,0,0);c.restore()
}

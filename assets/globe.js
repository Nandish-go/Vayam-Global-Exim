'use strict';
(()=>{
// Approximate city centres for the illustration, never a shipping or port lookup.
const origin=['Bengaluru',77.59,12.97];
const cities=[
 ['Hamburg, Germany',9.99,53.55],['Jebel Ali, UAE',55.04,25],['Singapore',103.82,1.35],['Sydney, Australia',151.21,-33.87],
 ['Rotterdam, Netherlands',4.48,51.92],['London, UK',-.12,51.5],['Tokyo, Japan',139.69,35.68],['New York, USA',-74,40.71],
 ['Dubai, UAE',55.27,25.2],['Mombasa, Kenya',39.67,-4.04],['Cape Town, South Africa',18.42,-33.92],['Toronto, Canada',-79.38,43.65],
 ['Colombo, Sri Lanka',79.86,6.93],['Muscat, Oman',58.4,23.59],['Doha, Qatar',51.53,25.29],['Melbourne, Australia',144.96,-37.81]
];
const canvas=$('#earth'),ctx=canvas.getContext('2d'),cache=document.createElement('canvas'),pen=cache.getContext('2d');
const port=$('#port'),shortcuts=$('.shortcuts'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
$('#ports').innerHTML=cities.map(([t])=>`<option value="${t}"></option>`).join('');
shortcuts.innerHTML=cities.slice(0,4).map(([t],i)=>`<button data-city="${i}">${t.split(',')[0]}</button>`).join('');
const rad=Math.PI/180, {cos,sin,atan2,asin,hypot}=Math;
const vec=(x,y)=>[cos(y*rad)*cos(x*rad),cos(y*rad)*sin(x*rad),sin(y*rad)];
const start=vec(...origin.slice(1)),land=window.landPoints.map(p=>vec(...p));
const grid=[];
for(let lat=-75;lat<=75;lat+=15)grid.push(Array.from({length:181},(_,j)=>vec(j*2,lat)));
for(let lon=0;lon<360;lon+=15)grid.push(Array.from({length:91},(_,j)=>vec(lon,j*2-90)));
let lng=66,lat=21,cl,sl,ca,sa,cx,cy,R,w,h,scale,sceneDirty=true,visible=false,raf=0,flight=null,selected=null,drag=null,leg=null;
function project([x,y,z]){
 const front=x*cl+y*sl;
 return [cx+R*(y*cl-x*sl),cy-R*(z*ca-front*sa),front*ca+z*sa]
}
function disc(g,x,y,r,col){
 g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
}
function repaint(){
 cl=cos(lng*rad);sl=sin(lng*rad);ca=cos(lat*rad);sa=sin(lat*rad);
 pen.clearRect(0,0,w,h);
 const ocean=pen.createRadialGradient(cx-R*.3,cy-R*.4,0,cx,cy,R);
 ocean.addColorStop(0,'#1d646c');ocean.addColorStop(.72,'#12414e');ocean.addColorStop(.96,'#0b3241');ocean.addColorStop(1,'#297478');
 pen.shadowColor='#69d9d13b';pen.shadowBlur=30*scale;
 disc(pen,cx,cy,R,ocean);pen.shadowBlur=0;pen.strokeStyle='#78d1c979';pen.lineWidth=1;pen.stroke();
 pen.strokeStyle='#a5efe727';pen.lineWidth=.7;
 for(const line of grid){
  pen.beginPath();let fresh=true;
  for(const vector of line){const [x,y,z]=project(vector);if(z<=0){fresh=true;continue}
   if(fresh)pen.moveTo(x,y);else pen.lineTo(x,y);fresh=false}
  pen.stroke()
 }
 pen.fillStyle='#85dfc7';pen.beginPath();
 for(const p of land){const [x,y,z]=project(p);if(z<=0)continue;
  const r=Math.max(.56,R*.0067)*(.48+.52*z);
  pen.moveTo(x+r,y);pen.arc(x,y,r,0,Math.PI*2)
 }
 pen.fill();sceneDirty=false;
}
function marker([x,y,z],str,hot,above){
 if(z<=0)return;
 const color=hot?'#ffcd72':'#f6fff1';
 disc(ctx,x,y,10,color+'38');disc(ctx,x,y,5,'#082838');disc(ctx,x,y,3.8,color);
 ctx.font='600 '+(w<400?12:14)+'px "DM Sans", sans-serif';ctx.textAlign='center';
 const len=ctx.measureText(str).width+18,px=Math.max(len/2+3,Math.min(w-len/2-3,x)),py=Math.max(16,Math.min(h-15,y+(above?-26:26)));
 ctx.fillStyle='#05222ef0';ctx.beginPath();ctx.roundRect(px-len/2,py-13,len,26,6);ctx.fill();
 ctx.fillStyle=color;ctx.fillText(str,px,py+4);
}

const dots=cities.map(c=>vec(...c.slice(1)));
let hovering=-1;
function nearest(e){
 const rect=canvas.getBoundingClientRect();
 const x=e.clientX-rect.x,y=e.clientY-rect.y;
 let best=e.pointerType==='touch'?18:12,hit=-1;
 dots.forEach((v,i)=>{
  const [u,t,z]=project(v),dist=hypot(x-u,y-t);
  if(z>.08&&dist<best){best=dist;hit=i}
 });
 return hit
}
function drawCities(){
 for(let i=0;i<dots.length;i++){
  const [x,y,z]=project(dots[i]);
  if(z<.08||selected===cities[i])continue;
  disc(ctx,x,y,4.2,'#0b323b');disc(ctx,x,y,2.7,'#ffd181');
 }
 if(hovering>=0&&!drag&&selected!==cities[hovering])marker(project(dots[hovering]),cities[hovering][0].split(',')[0],true,true)
}
function chooseCity(i){port.value=cities[i][0];hovering=-1;select();sync()}
function connect(now){
 const a=project(start),b=leg&&project(leg);
 if(b&&a[2]>0&&b[2]>0){
  const reach=hypot(a[0]-b[0],a[1]-b[1]);
  const mx=(a[0]+b[0])/2+Math.min(42,reach*.21),my=Math.max(6,(a[1]+b[1])/2-reach*.45);
  ctx.strokeStyle='#ffcd72';ctx.lineWidth=1.9;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(mx,my,b[0],b[1]);ctx.stroke();
  const t=reduced.matches ? 0.5 : (now%3800)/3800,u=1-t;
  const px=u*u*a[0]+2*u*t*mx+t*t*b[0],py=u*u*a[1]+2*u*t*my+t*t*b[1];
  disc(ctx,px,py,8,'#ffb44566');disc(ctx,px,py,3.8,'#fff');
 }
 marker(a,'Bengaluru',false,b&&b[1]>a[1]);
 if(b)marker(b,selected[0].split(',')[0],true,b[1]<=a[1]);
}
function paint(now){
 raf=0;if(!visible||!w||document.hidden)return;
 if(flight){
  const t=Math.min(1,(now-flight.time)/950),u=t*t*(3-2*t);
  lng=flight.x+flight.dx*u;lat=flight.y+flight.dy*u;sceneDirty=true;
  if(t===1)flight=null
 }
 if(sceneDirty)repaint();
 ctx.clearRect(0,0,w,h);ctx.drawImage(cache,0,0,w,h);drawCities();connect(now);
 if(flight||leg&&!reduced.matches&&!drag)request()
}
function request(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(paint)}
function size(){
 const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;scale=Math.min(devicePixelRatio,2);
 canvas.width=cache.width=Math.round(w*scale);canvas.height=cache.height=Math.round(h*scale);
 for(const g of [ctx,pen])g.setTransform(scale,0,0,scale,0,0);
 cx=w/2;cy=h/2;R=Math.min(w*.435,h*.445);sceneDirty=true;request()
}
function center(){
 let x=66,y=21;
 if(leg){
 const [a,b,c]=start.map((val,i)=>val+leg[i]);
 x=atan2(b,a)/rad;y=asin(c/hypot(a,b,c))/rad
 }
 if(reduced.matches){lng=x;lat=y;sceneDirty=true;flight=null}
 else flight={x:lng,y:lat,dx:((x-lng+540)%360+360)%360-180,dy:y-lat,time:performance.now()};
 request()
}
function select(){
 const text=port.value.trim().toLowerCase();
 selected=cities.find(([s])=>[s.toLowerCase(),s.split(',')[0].toLowerCase()].includes(text))||null;
 leg=selected?vec(...selected.slice(1)):null;
 document.querySelector('.crossing em').textContent=selected?'to '+selected[0].split(',')[0]+'.':'to your market.';
 $('#route-caption').textContent=selected?'Bengaluru  →  '+selected[0]:text?'We’ll include your destination as typed. A map pin is unavailable for this location.':'Select a city on the globe or enter any destination.';
 for(const el of shortcuts.children)el.setAttribute('aria-pressed',selected===cities[+el.dataset.city]);
 center()
}
port.addEventListener('input',select);
port.addEventListener('change',()=>{if(selected)port.value=selected[0];sync()});
shortcuts.addEventListener('click',e=>{if(e.target.dataset.city===undefined)return;chooseCity(+e.target.dataset.city)});
$('[data-act=reset]').onclick=center;
function spin(x,y){flight=null;lng=x;lat=Math.max(-85,Math.min(85,y));sceneDirty=true;request()}
canvas.onpointerdown=e=>{
 if(e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);
 drag=[e.clientX,e.clientY,lng,lat,nearest(e),false];flight=null
};
canvas.onpointermove=e=>{
 if(drag){
  if(hypot(e.clientX-drag[0],e.clientY-drag[1])>5)drag[5]=true;
  if(drag[5])spin(drag[2]-(e.clientX-drag[0])*.42,drag[3]+(e.clientY-drag[1])*.42);
 }else{
  const hit=nearest(e);
  if(hit!==hovering){hovering=hit;canvas.style.cursor=hit===-1?'grab':'pointer';request()}
 }
};
canvas.onpointerleave=()=>{hovering=-1;request()};
canvas.onpointerup=()=>{if(drag&&!drag[5]&&drag[4]>=0)chooseCity(drag[4]);drag=null;request()};
canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;request()};
canvas.onkeydown=e=>{
 const shift={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key];if(!shift)return;
 e.preventDefault();spin(lng+shift[0],lat+shift[1])
};
new ResizeObserver(size).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(canvas);
document.addEventListener('visibilitychange',request);
reduced.addEventListener('change',center);document.fonts.ready.then(request);select()
})();

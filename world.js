// Project in world units with the camera facing down the avenue.
const canvas=document.querySelector('#city'),ctx=canvas.getContext('2d'),stage=document.querySelector('#stage'),flight=document.querySelector('#flight'),world=document.querySelector('#world')
let seed=2426
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const clamp=x=>Math.max(0,Math.min(1,x)),pi=Math.PI
const textures=Array.from({length:10},(_,i)=>{
 const sheet=document.createElement('canvas');sheet.width=224;sheet.height=1024
 const g=sheet.getContext('2d'),warm=i>=5
 const fill=g.createLinearGradient(0,0,0,1024)
 fill.addColorStop(0,warm?'#ae5d52':'#384365');fill.addColorStop(.65,warm?'#4e3445':'#101e38');fill.addColorStop(1,'#071127')
 g.fillStyle=fill;g.fillRect(0,0,224,1024)
 const step=14+(i%5)*3
 for(let y=8;y<1024;y+=22){
 g.fillStyle='#070e2055';g.fillRect(0,y-3,224,3)
 for(let x=3;x<218;x+=step){
 g.fillStyle=rand()<.21?(rand()<.5?'#ffbf73':'#ffedba'):rand()<.7?'#09152acc':'#53789c99'
 g.fillRect(x,y,step-5,15);g.fillStyle='#040e2966';g.fillRect(x,y+6,step-5,2)
 }}
 return sheet
})
const towers=[]
for(let row=0;row<4;row++)for(let sign of [-1,1])for(let j=0;j<42;j++){
 const x=sign*(17+row*26+rand()*4),z=j*26+row*5+rand()*4
 towers.push({x,z,sign,w:19+rand()*4,d:17+rand()*5,h:38+rand()*92,style:Math.floor(rand()*5)})
}
towers.sort((a,b)=>b.z-a.z||Math.abs(b.x)-Math.abs(a.x))
const distant=Array.from({length:170},()=>[rand()*4-2,rand()*.16,.012+rand()*.036])
let W,H,F,queued=false
function resize(){
 let r=Math.min(1.6,devicePixelRatio,1900/canvas.clientWidth)
 W=canvas.width=Math.round(canvas.clientWidth*r);H=canvas.height=Math.round(canvas.clientHeight*r);F=Math.min(W*.86,H*.93);schedule()
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(draw)}}
function draw(){
 queued=false
 let top=world.getBoundingClientRect().top
 if(top>innerHeight)return
 const paused=window.stopMotion,p=paused?1:clamp((-top)/(flight.offsetHeight-innerHeight*.5)),q=p*4,phase=q%1,side=Math.floor(q)%2?1:-1
 const fade=paused?1:clamp((-top-flight.offsetHeight+innerHeight)/(.8*innerHeight))
 stage.style.setProperty('--shade',fade)
 const X=8*Math.sin(pi*q),Y=33+39*Math.cos(pi*q)**2,Z=510*p-6*Math.sin(2*pi*q)
 const cx=W*(.5+fade*.19)+Math.sin(pi*q)*W*.05,cy=H*(.45-.145*Math.sin(q*2*pi)-fade*.09)
 ctx.save();ctx.translate(cx,cy);ctx.rotate(.205*Math.sin(pi*q))
 const sky=ctx.createLinearGradient(0,-H*.59,0,H*.14)
 sky.addColorStop(0,'#162552');sky.addColorStop(.38,'#84578b');sky.addColorStop(.72,'#fc8a64');sky.addColorStop(1,'#ffe09a')
 ctx.fillStyle=sky;ctx.fillRect(-2*W,-2*H,W*4,H*4)
 const radius=Math.min(W,H)*.112
 ctx.fillStyle='#fff5c0';ctx.shadowBlur=55;ctx.shadowColor='#ffce5a';ctx.beginPath();ctx.arc(0,-radius*.94,radius,0,2*pi);ctx.fill();ctx.shadowBlur=0
 ctx.fillStyle='#ab6572'
 for(let [x,h,w] of distant)ctx.fillRect(x*W,-h*H*.56,w*W,H)
 function line(x,y,a,b,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
 function quad(a,b,c,d,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.lineTo(...d);ctx.fill()}
 const road=(x,z)=>[(x-X)*F/z,Y*F/z]
 quad(road(-40,500),road(40,500),road(40,1),road(-40,1),'#14223a')
 for(let x of [-14,-13,0,13,14])line(...road(x,430),...road(x,1),'#b1816a',1.5)
 for(let z=410;z>3;z-=5){
 const depth=z-Z%5
 if(depth<3)continue
 for(let x of [-7,7]){let [u,v]=road(x,depth);ctx.fillStyle='#ffc684';ctx.fillRect(u,v,F*.11/depth,F*2/depth)}
 }
 for(let j=0;j<62;j++){
 let z=(j*47+620-Z)%310+2,x=(j%2?1:-1)*(3+j%3*4),[u,v]=road(x,z),r=F/z
 ctx.fillStyle=['#6f879e','#080f28','#e9993f'][j%3];ctx.fillRect(u-r,v-r,2*r,r)
 ctx.fillStyle=x>0?'#ff4439':'#fff5bd';ctx.fillRect(u-r,v-r*.55,r*.4,r*.3);ctx.fillRect(u+r*.6,v-r*.55,r*.4,r*.3)
 }
 for(let {x,z,sign,w,d,h,style} of towers){
 let near=z-Z,far=near+d
 if(far<2||near>440)continue
 let a=x-X,b=a+sign*w,k=F/far
 if(Math.abs(a*k)>W*1.34)continue
 near=Math.max(near,1);let scale=F/near,t=Y-h
 const point=(x,s)=>[x*s,t*s]
 if(t>0)quad(point(a,scale),point(b,scale),point(b,k),point(a,k),'#d98767')
 let start=Math.min(a,b)*scale
 ctx.drawImage(textures[style],start,t*scale,w*scale,h*scale)
 let haze=clamp(near/420)*.93
 ctx.fillStyle='rgba(242,146,122,'+haze+')';ctx.fillRect(start,t*scale,w*scale,h*scale)
 let sx=a*scale,ex=a*k,n=Math.max(2,Math.min(50,Math.ceil(Math.abs(sx-ex)/9)))
 let sheet=textures[style+(sign<0?5:0)]
 for(let i=0;i<n;i++){
 let s=k+(scale-k)*i/n,e=k+(scale-k)*(i+1)/n
 let u=(far-F/s)/d*224,v=(far-F/e)/d*224
 ctx.drawImage(sheet,u,0,Math.max(.1,v-u),1024,Math.min(a*s,a*e),t*s,Math.abs(a*(e-s))+1,h*s)
 }
 quad([sx,t*scale],[ex,t*k],[ex,Y*k],[sx,Y*scale],'rgba(242,146,122,'+haze+')')
 line(sx,t*scale,ex,t*k,'#ffd192',1.4)
 if(near<125){line(sx,t*scale,sx,Y*scale,'#f2ac7377',1.6);line(sx,t*scale,sx,(t-5)*scale,'#26253b',2)}
 }
 if(p>0&&p<1){
 const ax=side*(W*.19+phase*W*.17),ay=-H*(.23+phase*1.05)
 const handX=side*W*.23,handY=H*.91,tension=clamp(phase*9)*clamp((1-phase)*7)
 ctx.globalAlpha=tension
 for(let i=-1;i<=1;i++){
 ctx.beginPath();ctx.moveTo(handX+i*8,handY);ctx.quadraticCurveTo((handX+ax)/2+i*6-side*W*.12*(1-tension),(handY+ay)/2,ax,ay)
 ctx.strokeStyle=i?'#d7eeffb0':'white';ctx.lineWidth=i?1.4:3;ctx.stroke()
 }
 for(let i=0;i<9;i++)line(ax,ay,ax+Math.cos(i*.7)*30,ay+Math.sin(i*.7)*30,'white',1.6)
 }
 ctx.restore()
}
addEventListener('resize',resize);addEventListener('scroll',schedule,{passive:true});document.querySelector('#motion').addEventListener('click',schedule);resize()

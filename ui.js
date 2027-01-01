const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
window.stopMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
let count=0,load=setInterval(()=>{$('#loader span').textContent=(count+=5)+'%';if(count>=100)clearInterval(load)},48)
function motion(){document.documentElement.classList.toggle('paused',stopMotion);$('#motion').textContent=stopMotion?'▷  Play motion':'Ⅱ  Pause motion';if(stopMotion){$('#loader').style.display='none'}}
motion();$('#motion').onclick=()=>{window.stopMotion=!stopMotion;motion()}
$('#menu').onclick=()=>$('nav').classList.toggle('open')
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))$('nav').classList.remove('open')})
function update(){$('header').classList.toggle('dark',scrollY>60);let a=all('nav a');a.forEach(x=>x.classList.remove('active'));a.filter(x=>$(x.hash).getBoundingClientRect().top<innerHeight*.55).pop()?.classList.add('active')}
onscroll=update;update()
let audio=$('audio'),ctx
audio.volume=.38
$('#sound').onclick=async()=>{if(audio.paused){ctx??=new AudioContext;await ctx.resume();await audio.play()}else audio.pause();$('#sound').classList.toggle('on',!audio.paused);$('#sound span').textContent=audio.paused?'Sound off':'Sound on';$('#sound').setAttribute('aria-pressed',!audio.paused)}
function zip(){if(audio.paused)return;let t=ctx.currentTime,o=ctx.createOscillator(),v=ctx.createGain();o.frequency.setValueAtTime(950,t);o.frequency.exponentialRampToValueAtTime(70,t+.16);v.gain.setValueAtTime(.05,t);v.gain.exponentialRampToValueAtTime(.001,t+.17);o.connect(v).connect(ctx.destination);o.start();o.stop(t+.18)}
for(let i=0;i<65;i++)$('.rain').insertAdjacentHTML('beforeend','<i style="left:'+Math.random()*145+'%;animation-delay:-'+Math.random()*6+'s;opacity:'+Math.random()+'"></i>')
if(!stopMotion){gsap.from('.intro>*',{opacity:0,x:-65,stagger:.08,delay:1.08,duration:.65});gsap.registerPlugin(ScrollTrigger);gsap.utils.toArray('article').forEach(a=>gsap.from(a,{scrollTrigger:{trigger:a,start:'top 97%'},duration:.6,y:45,opacity:0}))}
window.mx=window.my=0
addEventListener('pointermove',e=>{if(stopMotion||e.pointerType==='touch')return;window.mx=e.clientX/innerWidth-.5;window.my=e.clientY/innerHeight-.5})
addEventListener('click',e=>{zip();if(stopMotion||!e.detail)return;let x=e.clientX,y=e.clientY,s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.classList.add('web');let d='M0 '+innerHeight+' L'+x+' '+y;for(let i=0;i<9;i++){let a=i*.698;d+='M'+x+' '+y+'l'+45*Math.cos(a)+' '+45*Math.sin(a)}s.innerHTML='<path d="'+d+'" fill="none" stroke="white"/><circle cx="'+x+'" cy="'+y+'" r="19" stroke="white" fill="none"/>';document.body.append(s);gsap.to(s,{opacity:0,duration:.42,onComplete:()=>s.remove()})})
all('details').forEach((d,i)=>d.ontoggle=()=>{if(d.open){all('details').forEach(a=>{if(a!==d)a.open=false});window.realm=i}})
addEventListener('scroll',update,{passive:true})
if(matchMedia('(pointer:fine)').matches){
let dot=document.createElement('div');dot.style.cssText='position:fixed;top:0;left:0;pointer-events:none;border:1px solid #ff354a;border-radius:50%;height:23px;width:23px;z-index:12;opacity:0';document.body.append(dot)
addEventListener('pointermove',e=>{dot.style.opacity=stopMotion?0:.8;dot.style.transform='translate('+(e.clientX-11)+'px,'+(e.clientY-11)+'px)'})
all('.btn').forEach(b=>{b.onpointermove=e=>{if(!stopMotion)gsap.to(b,{x:(e.offsetX-b.clientWidth*.5)*.08,y:(e.offsetY-b.clientHeight*.5)*.12,overwrite:true})};b.onpointerleave=()=>gsap.to(b,{x:0,y:0})})
}

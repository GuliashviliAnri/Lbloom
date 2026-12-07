"use client";

import {useEffect,useRef} from 'react';
import {usePathname} from 'next/navigation';

const ENABLED = true;
const CONFIG = {mobileLimit:110, desktopLimit:300, density:5100, scanDelay:150, maxDpr:1.5} as const;
const SELECTOR = 'main div,main article,main section,main a,main aside,main figure,main form,main fieldset,main li,footer div';
const MARK = 'data-lbloom-snow';
const CSS = `
[data-lbloom-snow]::before {
 content:"";position:absolute;pointer-events:none;z-index:5;
 top:0;left:0;right:0;height:var(--lb-snow-depth,7px);
 border-radius:var(--lb-snow-left,0px) var(--lb-snow-right,0px) 45% 35% / var(--lb-snow-left,0px) var(--lb-snow-right,0px) 3px 3px;
 background:linear-gradient(180deg,#fff 0%,#fafcfd 65%,#e1e9ed 100%);
 box-shadow:0 1px 2px #60778230;
 clip-path:polygon(0 0,100% 0,100% 100%,97% 78%,94% 60%,90% 53%,85% 68%,80% 48%,74% 55%,68% 42%,61% 63%,55% 48%,48% 58%,41% 43%,34% 65%,27% 48%,21% 58%,15% 43%,10% 62%,5% 74%,0 100%);
 animation:lbloom-snow-depth 19s ease-in-out infinite alternate;
}
@keyframes lbloom-snow-depth {from{opacity:.86}to{opacity:1}}
@media(prefers-reduced-motion:reduce){[data-lbloom-snow]::before{display:none}}
`;

type Flake = {x:number;y:number;r:number;speed:number;phase:number;alpha:number};
type Target = {position:string; depth:string; left:string; right:string; mass:number};

function makeFlake(width:number,height:number,initial=false):Flake {
 return {x:Math.random()*width,y:initial?Math.random()*height:-5-Math.random()*45,
  r:.65+Math.random()*2.15,speed:40+Math.random()*58,phase:Math.random()*Math.PI*2,alpha:.5+Math.random()*.5};
}

function restoreProperty(style:CSSStyleDeclaration,key:string,value:string){
 if(value)style.setProperty(key,value);else style.removeProperty(key);
}

export default function WinterSnow(){
 const canvasRef=useRef<HTMLCanvasElement>(null);
 const pathname=usePathname();

 useEffect(()=>{
  const canvas=canvasRef.current;
  const ctx=canvas?.getContext('2d');
  if(!ENABLED||!canvas||!ctx||pathname.startsWith('/admin'))return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets=new Map<HTMLElement,Target>();
  const style=document.createElement('style');
  style.textContent=CSS;
  document.head.append(style);
  let width=1,height=1,frame=0,previous=0,clock=0;
  let flakes:Flake[]=[];
  let scanTimer:ReturnType<typeof setTimeout>|undefined;
  let observer:MutationObserver|undefined;
  let accumulationTimer:ReturnType<typeof setInterval>|undefined;

  function removeTarget(el:HTMLElement,target:Target){
   el.removeAttribute(MARK);
   restoreProperty(el.style,'position',target.position);
   restoreProperty(el.style,'--lb-snow-depth',target.depth);
   restoreProperty(el.style,'--lb-snow-left',target.left);
   restoreProperty(el.style,'--lb-snow-right',target.right);
   targets.delete(el);
  }

  function scan(){
   scanTimer=undefined;
   if(motion.matches)return;
   const root=document.querySelector('.site-shell')||document.querySelector('main');
   if(!root)return;
   for(const [el,target] of targets)if(!el.isConnected||!root.contains(el))removeTarget(el,target);
   const accepted:DOMRect[]=[];
   const pending:{el:HTMLElement;position:string;left:number;right:number}[]=[];
   for(const el of root.querySelectorAll<HTMLElement>(SELECTOR)){
    if(el.closest('header,nav,button,[inert],[aria-hidden="true"]')||el.matches('img,svg,input,textarea,select'))continue;
    const rect=el.getBoundingClientRect();
    if(rect.width<85||rect.height<30)continue;
    const css=getComputedStyle(el);
    if(css.display==='none'||css.visibility!=='visible'||css.opacity==='0')continue;
    const left=parseFloat(css.borderTopLeftRadius)||0,right=parseFloat(css.borderTopRightRadius)||0;
    const bordered=parseFloat(css.borderTopWidth)>0&&!['none','hidden'].includes(css.borderTopStyle);
    const rounded=Math.max(left,right)>3&&(css.backgroundColor!=='rgba(0, 0, 0, 0)'||css.backgroundImage!=='none'||css.overflow==='hidden');
    if(!bordered&&!rounded)continue;
    if(accepted.some(b=>Math.abs(b.left-rect.left)<3&&Math.abs(b.top-rect.top)<3&&Math.abs(b.width-rect.width)<5))continue;
    if(!targets.has(el)){
     const before=getComputedStyle(el,'::before').content;
     if(before!=='none'&&before!=='normal')continue;
    }
    accepted.push(rect);
    pending.push({el,position:css.position,left:Math.min(left,rect.width/2,rect.height/2),right:Math.min(right,rect.width/2,rect.height/2)});
   }
   const eligible=new Set(pending.map(p=>p.el));
   for(const [el,target] of targets)if(!eligible.has(el))removeTarget(el,target);
   for(const {el,position,left,right} of pending){
    if(!targets.has(el)){
     const target={position:el.style.getPropertyValue('position'),depth:el.style.getPropertyValue('--lb-snow-depth'),left:el.style.getPropertyValue('--lb-snow-left'),right:el.style.getPropertyValue('--lb-snow-right'),mass:6};
     targets.set(el,target);
     if(position==='static')el.style.position='relative';
     el.style.setProperty('--lb-snow-depth','6px');
     el.setAttribute(MARK,'');
    }
    el.style.setProperty('--lb-snow-left',left+'px');
    el.style.setProperty('--lb-snow-right',right+'px');
   }
  }

  function scheduleScan(){
   if(scanTimer!==undefined||motion.matches)return;
   scanTimer=setTimeout(scan,CONFIG.scanDelay);
  }

  function resize(){
   width=window.innerWidth;height=window.innerHeight;
   const dpr=Math.min(window.devicePixelRatio||1,CONFIG.maxDpr);
   canvas!.width=Math.max(1,Math.round(width*dpr));
   canvas!.height=Math.max(1,Math.round(height*dpr));
   ctx!.setTransform(dpr,0,0,dpr,0,0);
   const count=Math.min(width<768?CONFIG.mobileLimit:CONFIG.desktopLimit,Math.max(65,Math.round(width*height/CONFIG.density)));
   flakes=Array.from({length:count},()=>makeFlake(width,height,true));
   scheduleScan();
  }

  // The canvas draws airborne flakes only. Settled snow is attached to each box.
  function draw(now:number){
   const c=ctx!;
   const dt=previous?Math.min(.04,Math.max(0,(now-previous)/1000)):.016;
   previous=now;clock+=dt;
   c.clearRect(0,0,width,height);
   for(let i=0;i<flakes.length;i++){
    const p=flakes[i];
    p.y+=p.speed*dt;
    p.x+=(Math.sin(clock*.8+p.phase)*12+Math.sin(clock*.23)*5)*dt;
    if(p.y>height+8||p.x<-10||p.x>width+10){flakes[i]=makeFlake(width,height);continue;}
    c.beginPath();
    c.fillStyle='rgba(255,255,255,'+p.alpha+')';
    c.arc(p.x,p.y,p.r,0,Math.PI*2);
    c.fill();
   }
   frame=requestAnimationFrame(draw);
  }

  function stop(){
   cancelAnimationFrame(frame);frame=0;previous=0;
   ctx!.clearRect(0,0,width,height);
   if(accumulationTimer!==undefined){clearInterval(accumulationTimer);accumulationTimer=undefined;}
  }

  function sync(){
   stop();
   if(motion.matches){for(const [el,target] of targets)removeTarget(el,target);return;}
   if(document.hidden)return;
   resize();
   frame=requestAnimationFrame(draw);
   // Small, gradual changes only; no position tracking or per-frame layout reads.
   accumulationTimer=setInterval(()=>{
    for(const [el,target] of targets){
     if(!el.isConnected)continue;
     const desired=7.5+1.5*Math.sin(clock*.12);
     target.mass+=Math.max(-.18,Math.min(.35,desired-target.mass));
     el.style.setProperty('--lb-snow-depth',target.mass.toFixed(2)+'px');
    }
   },750);
  }

  const root=document.querySelector('.site-shell')||document.querySelector('main');
  if(root){
   observer=new MutationObserver(scheduleScan);
   observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-hidden','inert']});
  }
  scan();sync();
  window.addEventListener('resize',resize);
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  return()=>{
   stop();observer?.disconnect();
   if(scanTimer!==undefined)clearTimeout(scanTimer);
   window.removeEventListener('resize',resize);
   motion.removeEventListener('change',sync);
   document.removeEventListener('visibilitychange',sync);
   for(const [el,target] of targets)removeTarget(el,target);
   style.remove();
  };
 },[pathname]);

 if(!ENABLED||pathname.startsWith('/admin'))return null;
 return <canvas ref={canvasRef} aria-hidden="true" style={{position:'fixed',inset:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:40}}/>;
}

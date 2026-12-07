"use client";

import {useEffect,useRef} from 'react';
import {usePathname} from 'next/navigation';

const ENABLED = true;
const CONFIG = {mobileLimit:110, desktopLimit:300, density:5100, scanDelay:150, maxDpr:1.5} as const;
const SELECTOR = 'main div,main article,main section,main a,main aside,main figure,main form,main fieldset,main li,footer div';
const MARK = 'data-lbloom-snow';
const CSS = `
/* Outer shadows are painted outside the border, even on overflow:hidden cards.
   They share the element's own scrolling and rounded-corner geometry. */
[data-lbloom-snow] {
 box-shadow:
   0 calc(-1 * var(--lb-snow-depth,6px)) 0 -1px #fcfdff,
   0 calc(-.55 * var(--lb-snow-depth,6px)) 2px 0 #f5f8fa,
   var(--lb-snow-original-shadow,0 0 0 0 transparent) !important;
}
/* Give the existing horizontal carousel enough paint space above the cards.
   Equal negative margin keeps its original layout position. */
.site-shell:has([data-lbloom-snow]) .home-product-pager .product-grid,
.site-shell:has([data-lbloom-snow]) .home-product-pager .catalog-slide-window {
 padding-top:12px;
 margin-top:-12px;
}
@media(prefers-reduced-motion:reduce){
 [data-lbloom-snow]{box-shadow:var(--lb-snow-original-shadow,none)!important}
}
`;

type Flake = {x:number;y:number;r:number;speed:number;phase:number;alpha:number};
type Target = {depth:string; shadow:string; mass:number};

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
   restoreProperty(el.style,'--lb-snow-depth',target.depth);
   restoreProperty(el.style,'--lb-snow-original-shadow',target.shadow);
   targets.delete(el);
  }

  function scan(){
   scanTimer=undefined;
   if(motion.matches)return;
   const root=document.querySelector('.site-shell')||document.querySelector('main');
   if(!root)return;
   for(const [el,target] of targets)if(!el.isConnected||!root.contains(el))removeTarget(el,target);
   const accepted:DOMRect[]=[];
   const pending:{el:HTMLElement;shadow:string}[]=[];
   for(const el of root.querySelectorAll<HTMLElement>(SELECTOR)){
    if(el.closest('header,nav,button,[inert],[aria-hidden="true"]')||el.matches('img,svg,input,textarea,select'))continue;
    const rect=el.getBoundingClientRect();
    if(rect.width<85||rect.height<30)continue;
    const css=getComputedStyle(el);
    if(css.display==='none'||css.visibility!=='visible'||css.opacity==='0')continue;
    const left=parseFloat(css.borderTopLeftRadius)||0,right=parseFloat(css.borderTopRightRadius)||0;
    // Decorate rounded panels only, never straight dividers or separator lines.
    const rounded=left>3&&right>3;
    if(!rounded)continue;
    const bordered=parseFloat(css.borderTopWidth)>0&&!['none','hidden'].includes(css.borderTopStyle);
    const panel=css.backgroundColor!=='rgba(0, 0, 0, 0)'||css.backgroundImage!=='none'||css.overflow==='hidden'||css.overflow==='clip';
    if(!bordered&&!panel)continue;
    if(accepted.some(b=>Math.abs(b.left-rect.left)<3&&Math.abs(b.top-rect.top)<3&&Math.abs(b.width-rect.width)<5))continue;
    accepted.push(rect);
    pending.push({el,shadow:css.boxShadow});
   }
   const eligible=new Set(pending.map(p=>p.el));
   for(const [el,target] of targets)if(!eligible.has(el))removeTarget(el,target);
   for(const {el,shadow} of pending){
    if(!targets.has(el)){
     const target={depth:el.style.getPropertyValue('--lb-snow-depth'),shadow:el.style.getPropertyValue('--lb-snow-original-shadow'),mass:6};
     targets.set(el,target);
     el.style.setProperty('--lb-snow-original-shadow',shadow==='none'?'0 0 0 0 transparent':shadow);
     el.style.setProperty('--lb-snow-depth','6px');
     el.setAttribute(MARK,'');
    }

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

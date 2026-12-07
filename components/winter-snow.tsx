"use client";
import {useEffect,useRef} from 'react';
import {usePathname} from 'next/navigation';

// Seasonal decoration only; no layout or image changes.
const ENABLED=true;
type Flake={x:number;y:number;r:number;v:number;phase:number;a:number};
type Edge={el:Element;x:number;y:number;w:number;r1:number;r2:number;mass:number;seed:number};
export default function WinterSnow(){
 const ref=useRef<HTMLCanvasElement>(null);
 const path=usePathname();
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas?.getContext('2d');
  if(!ENABLED||!canvas||!ctx||path.startsWith('/admin'))return;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let w=1,h=1,frame=0,last=0,clock=0,lastScan=-1,edges:Edge[]=[],flakes:Flake[]=[];
  const masses=new WeakMap<Element,number>();
  const seeds=new WeakMap<Element,number>();
  let nextSeed=0;
  let dirty=true;
  const markDirty=()=>{dirty=true;};
  const initialMass=3.5;
  const spawn=(initial=false):Flake=>({x:Math.random()*w,y:initial?Math.random()*h:-Math.random()*45-4,r:.65+Math.random()*2.15,v:40+Math.random()*58,phase:Math.random()*6.28,a:.5+Math.random()*.5});
  function scan(){
   for(const e of edges)masses.set(e.el,e.mass);
   const root=document.querySelector('.site-shell')||document.querySelector('main');
   if(!root){edges=[];return;}
   const next:Edge[]=[];
   for(const el of root.querySelectorAll('main div,main article,main section,main a,main aside,main figure,main form,main fieldset,main li,footer div,footer nav')){
    if(el.closest('header,nav,button,[inert],[aria-hidden="true"]')||el.matches('img,svg,input,textarea,select'))continue;
    const b=el.getBoundingClientRect();
    if(b.width<85||b.height<30||b.bottom<0||b.top>h+24||b.right<0||b.left>w)continue;
    const s=getComputedStyle(el);
    if(s.visibility!=='visible'||s.display==='none'||s.opacity==='0')continue;
    const bordered=parseFloat(s.borderTopWidth)>0&&s.borderTopStyle!=='none'&&s.borderTopStyle!=='hidden';
    const r1=parseFloat(s.borderTopLeftRadius)||0,r2=parseFloat(s.borderTopRightRadius)||0;
    if(!bordered&&!(Math.max(r1,r2)>3&&(s.backgroundColor!=='rgba(0, 0, 0, 0)'||s.backgroundImage!=='none'||s.overflow==='hidden')))continue;
    if(next.some(e=>Math.abs(e.x-b.left)<3&&Math.abs(e.y-b.top)<3&&Math.abs(e.w-b.width)<5))continue;
    if(!seeds.has(el))seeds.set(el,(nextSeed++*3.7)%6.28);
    next.push({el,x:b.left,y:b.top,w:b.width,r1:Math.min(r1,b.width/2,b.height/2),r2:Math.min(r2,b.width/2,b.height/2),mass:masses.get(el)??initialMass,seed:seeds.get(el)??0});
    if(next.length>=80)break;
   }
   edges=next.sort((a,b)=>a.y-b.y);
  }
  function resize(){
   w=window.innerWidth;h=window.innerHeight;
   const d=Math.min(window.devicePixelRatio||1,2);
   canvas!.width=Math.max(1,Math.round(w*d));canvas!.height=Math.max(1,Math.round(h*d));ctx!.setTransform(d,0,0,d,0,0);
   const count=Math.min(w<768?110:300,Math.max(65,Math.round(w*h/5100)));
   flakes=Array.from({length:count},()=>spawn(true));scan();
  }
  function borderY(e:Edge,x:number){
   const d1=Math.max(0,x-e.x),d2=Math.max(0,e.x+e.w-x);
   const r=d1<e.r1?e.r1:d2<e.r2?e.r2:0,d=d1<e.r1?d1:d2;
   return r?e.y+r-Math.sqrt(Math.max(0,r*r-(r-d)**2)):e.y;
  }
  function surface(e:Edge,x:number,lower:boolean){
   const f=Math.max(0,Math.min(1,(x-e.x)/e.w)),noise=.8+.12*Math.sin(f*32+e.seed)+.08*Math.sin(f*57+2);
   const base=borderY(e,x),edge=Math.min(1,Math.min(f,1-f)*30),drip=Math.pow(Math.max(0,1-Math.min(f,1-f)*8),1.8);
   return lower?base+e.mass*(.22+.85*drip)*noise:base-e.mass*noise*edge;
  }
  function cap(e:Edge){
   if(e.mass<.12)return;
   const c=ctx!,n=Math.max(8,Math.min(160,Math.ceil(e.w/6)));
   c.beginPath();c.moveTo(e.x,surface(e,e.x,false));
   for(let i=1;i<=n;i++){const x=e.x+i*e.w/n,p=e.x+(i-1)*e.w/n,m=(x+p)/2;c.quadraticCurveTo(p,surface(e,p,false),m,surface(e,m,false));}
   c.lineTo(e.x+e.w,surface(e,e.x+e.w,false));
   c.quadraticCurveTo(e.x+e.w+e.mass*.13,e.y+e.r2+e.mass*.7,e.x+e.w,surface(e,e.x+e.w,true));
   for(let i=n-1;i>=0;i--){const x=e.x+i*e.w/n,p=e.x+(i+1)*e.w/n,m=(x+p)/2;c.quadraticCurveTo(p,surface(e,p,true),m,surface(e,m,true));}
   c.lineTo(e.x,surface(e,e.x,true));c.quadraticCurveTo(e.x-e.mass*.13,e.y+e.r1+e.mass*.7,e.x,surface(e,e.x,false));c.closePath();
   const g=c.createLinearGradient(0,e.y-12,0,e.y+Math.max(e.r1,e.r2)+16);
   g.addColorStop(0,'#fff');g.addColorStop(.5,'#fcfdff');g.addColorStop(1,'#e4ebef');
   c.fillStyle=g;c.shadowColor='rgba(72,98,110,.23)';c.shadowBlur=3;c.shadowOffsetY=1.5;c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
  }
  function draw(t:number){
   const c=ctx!,dt=last?Math.max(0,Math.min(.04,(t-last)/1000)):.016;last=t;clock+=dt;
   if(dirty||t-lastScan>750){scan();lastScan=t;dirty=false;}
   // Re-read positions for scrolling and carousel motion without rebuilding the candidate list.
   edges=edges.filter(e=>e.el.isConnected);
   for(const e of edges){const b=e.el.getBoundingClientRect();e.x=b.left;e.y=b.top;e.w=b.width;const target=7.5;if(e.mass>target)e.mass=Math.max(target,e.mass-dt*.18);}
   c.clearRect(0,0,w,h);
   flakes.forEach((p,i)=>{
    const old=p.y;p.y+=p.v*dt;p.x+=(Math.sin(clock*.8+p.phase)*12+Math.sin(clock*.23)*5)*dt;
    let hit=false;
    for(const e of edges){if(p.x<e.x||p.x>e.x+e.w)continue;const level=surface(e,p.x,false);if(old<=level&&p.y>=level){e.mass=Math.min(10,e.mass+p.r*.10);hit=true;break;}}
    if(hit||p.y>h+8||p.x<-10||p.x>w+10){flakes[i]=spawn();return;}
    c.beginPath();c.fillStyle='rgba(255,255,255,'+p.a+')';c.shadowColor='rgba(90,110,120,.3)';c.shadowBlur=1.5;c.arc(p.x,p.y,Math.max(0,p.r),0,Math.PI*2);c.fill();
   });
   c.shadowBlur=0;edges.forEach(e=>{if(e.y>=-25&&e.y<=h+25&&e.x+e.w>0&&e.x<w)cap(e);});frame=requestAnimationFrame(draw);
  }
  function sync(){cancelAnimationFrame(frame);ctx!.clearRect(0,0,w,h);last=0;if(!media.matches&&!document.hidden){resize();frame=requestAnimationFrame(draw);}}
  sync();window.addEventListener('scroll',markDirty,{passive:true,capture:true});window.addEventListener('resize',resize);media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',markDirty,true);window.removeEventListener('resize',resize);media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);};
 },[path]);
 if(!ENABLED||path.startsWith('/admin'))return null;
 return <canvas ref={ref} aria-hidden="true" style={{position:'fixed',inset:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:40}}/>;
}

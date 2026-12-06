"use client";

import {useEffect,useRef} from "react";

type Position = {
  x:number;
  y:number;
  w:number;
  h:number;
};

export default function JellyNav({
  links, pathname
}:{
  links:string[][];
  pathname:string;
}) {
  const navRef=useRef<HTMLElement>(null);
  const pillRef=useRef<HTMLSpanElement>(null);

  const isActive=(href:string)=>
    pathname===href ||
    (href!=="/" && pathname.startsWith(href+"/"));

  useEffect(()=>{
    const nav=navRef.current;
    const pill=pillRef.current;
    if(!nav || !pill)return;

    const reduced=window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let current:Position={x:0,y:0,w:0,h:0};
    let target:Position={...current};
    let velocity:Position={x:0,y:0,w:0,h:0};
    let frame=0;
    let ready=false;
    let previous=0;

    const keys=["x","y","w","h"] as const;

    function paint(stretch=0){
      if(!pill)return;
      pill.style.width=Math.max(0,current.w)+"px";
      pill.style.height=Math.max(0,current.h)+"px";
      pill.style.transform=
        `translate3d(${current.x}px,${current.y}px,0)
         scale(${1+stretch},${1-stretch*.45})`;
    }

    function tick(now:number){
      const dt=previous?
        Math.min(2,(now-previous)/16.67):1;
      previous=now;

      let distance=0;

      for(const k of keys){
        velocity[k]=
          (velocity[k]+(target[k]-current[k])*.085*dt)
          *Math.pow(.76,dt);

        current[k]+=velocity[k]*dt;

        distance+=Math.abs(target[k]-current[k])
          +Math.abs(velocity[k]);
      }

      const stretch=Math.min(.22,Math.abs(velocity.x)*.008);

      paint(stretch);

      if(distance>.08){
        frame=requestAnimationFrame(tick);
      }else{
        current={...target};
        velocity={x:0,y:0,w:0,h:0};
        paint();
        frame=0;
        previous=0;
      }
    }

    function move(link:HTMLElement|null){
      if(!link || !pill || !link.offsetWidth)return;

      target={
        x:link.offsetLeft,
        y:link.offsetTop,
        w:link.offsetWidth,
        h:link.offsetHeight
      };

      pill.style.opacity="1";

      if(!ready || reduced.matches){
        cancelAnimationFrame(frame);
        frame=0;
        previous=0;
        current={...target};
        velocity={x:0,y:0,w:0,h:0};
        ready=true;
        paint();
        return;
      }

      if(!frame)frame=requestAnimationFrame(tick);
    }

    function restore(){
      const active=nav?.querySelector<HTMLElement>(
        'a[aria-current="page"]'
      );

      if(active)move(active);
      else if(pill)pill.style.opacity="0";
    }

    function hover(event:Event){
      const link=(event.target as HTMLElement)
        .closest("a");

      if(link && nav?.contains(link))move(link);
    }

    function blur(event:FocusEvent){
      if(!nav?.contains(event.relatedTarget as Node))
        restore();
    }

    nav.addEventListener("pointerover",hover);
    nav.addEventListener("pointerleave",restore);
    nav.addEventListener("focusin",hover);
    nav.addEventListener("focusout",blur);

    const observer=new ResizeObserver(()=>{
      ready=false;
      restore();
    });

    observer.observe(nav);

    restore();

    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      nav.removeEventListener("pointerover",hover);
      nav.removeEventListener("pointerleave",restore);
      nav.removeEventListener("focusin",hover);
      nav.removeEventListener("focusout",blur);
    };
  },[pathname]);

  return (
    <nav ref={navRef}
      className="site-nav jelly-nav"
      aria-label="მთავარი ნავიგაცია">

      <span ref={pillRef}
        className="jelly-nav-pill"
        aria-hidden="true"/>

      {links.map(([name,href])=>(
        <a key={href} href={href}
          aria-current={isActive(href)?"page":undefined}>
          {name}
        </a>
      ))}
    </nav>
  );
}

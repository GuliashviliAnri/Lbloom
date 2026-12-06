'use client';

import {useEffect,useRef,useState} from 'react';

export default function LazyMap({src}:{src:string}){
 const ref=useRef<HTMLDivElement>(null);
 const [visible,setVisible]=useState(false);

 useEffect(()=>{
  if(!ref.current)return;

  if(!('IntersectionObserver' in window)){
   setVisible(true);
   return;
  }

  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){
    setVisible(true);
    observer.disconnect();
   }
  },{rootMargin:'150px'});

  observer.observe(ref.current);
  return ()=>observer.disconnect();
 },[]);

 return <div ref={ref} style={{width:'100%',height:'100%',minHeight:'inherit'}}>
  {visible&&<iframe
   title="Lbloom ლოკაცია Google Maps-ზე"
   src={src}
   loading="lazy"
   referrerPolicy="no-referrer-when-downgrade"
   allowFullScreen
  />}
 </div>;
}

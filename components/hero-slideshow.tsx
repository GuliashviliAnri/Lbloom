'use client';
import {ChevronLeft,ChevronRight} from 'lucide-react';
/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import type {GardenStory} from '@/lib/types';
import ResponsiveImage from './responsive-image';
import StoryDate from './story-date';
import DirectionIcon from './direction-icon';

const motionQuery='(prefers-reduced-motion: reduce)';
const subscribe=(callback:()=>void)=>{const media=window.matchMedia(motionQuery);media.addEventListener('change',callback);return()=>media.removeEventListener('change',callback);};
const reducedMotion=()=>window.matchMedia(motionQuery).matches;

/**
 * Home top right (lb-HeroStories.png, variant 1): the 4 latest articles as a slideshow.
 * Changes every 6 s with a 400 ms fade, pauses while hovered or focused, swipes on phones,
 * dots jump to a slide, and never moves by itself when reduced motion is on.
 */
export default function HeroSlideshow({stories}:{stories:GardenStory[]}){
 const slides=stories.slice(0,4);const count=slides.length;
 const [active,setActive]=useState(0);
 const [hovered,setHovered]=useState(false);const [focused,setFocused]=useState(false);
 const still=useSyncExternalStore(subscribe,reducedMotion,()=>true);
 const touch=useRef<{x:number;y:number}|null>(null);
 useEffect(()=>{
  if(count<2||still||hovered||focused)return;
  const timer=window.setTimeout(()=>setActive(i=>(i+1)%count),6000);
  return()=>window.clearTimeout(timer);
 },[active,count,still,hovered,focused]);
 if(!count)return null;
 const go=(i:number)=>setActive(((i%count)+count)%count);
 return <div className="hero-slides" role="region" aria-roledescription="სლაიდშოუ" aria-label="საბაღე ამბები"
  onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
  onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}
  onTouchStart={e=>{const p=e.touches[0];touch.current={x:p.clientX,y:p.clientY}}}
  onTouchEnd={e=>{const start=touch.current;touch.current=null;if(!start||count<2)return;const p=e.changedTouches[0];const dx=p.clientX-start.x,dy=p.clientY-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))go(active+(dx<0?1:-1))}}>
  <div className="hero-slides-frame">
  {/* Automatic changes are not announced to screen readers. */}
  <div className="hero-slides-track" aria-live="off">
   {slides.map((story,i)=>{const current=i===active;return <a key={story.id} href={'/garden-stories/'+story.slug} className={'hero-slide'+(current?' is-active':'')} aria-hidden={!current} tabIndex={current?0:-1} inert={!current}>
    <ResponsiveImage src={story.image_url} alt="" width={1200} height={900} sizes="(max-width:899px) 100vw, 52vw" loading={i===0?'eager':'lazy'} fetchPriority={i===0?'high':undefined}/>
    <span className="hero-slide-badge">საბაღე ამბები</span>
    <span className="hero-slide-copy"><StoryDate value={story.created_at}/><span className="hero-slide-title">{story.title}</span><span className="hero-slide-read">წაიკითხე</span></span>
   </a>})}
  </div>
  {count>1&&<>
    <button type="button" className="hero-arrow hero-prev"
     aria-label="წინა ამბავი" onClick={()=>go(active-1)}>
     <ChevronLeft size={20}/>
    </button>
    <button type="button" className="hero-arrow hero-next"
     aria-label="შემდეგი ამბავი" onClick={()=>go(active+1)}>
     <ChevronRight size={20}/>
    </button>
  </>}
  {count>1&&<div className="hero-slide-dots">{slides.map((story,i)=><button key={story.id} type="button" aria-label={'სტატია '+(i+1)+' '+count+'-დან'} aria-current={i===active?'true':undefined} onClick={()=>go(i)}><span/></button>)}</div>}
  </div>
  <a className="hero-slides-all" href="/garden-stories">ყველა ამბავი<DirectionIcon size={16}/></a>
 </div>;
}

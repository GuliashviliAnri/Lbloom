'use client';
import {useState} from 'react';
import type {GardenStory} from '@/lib/types';
import StoryCard from './story-card';
/** Grid of the remaining articles; "მეტის ნახვა" shows 6 more each time and is a real link to ?page=2 without JavaScript. */
export default function StoriesList({stories,first,step}:{stories:GardenStory[];first:number;step:number}){
 const [shown,setShown]=useState(first);
 return <>
  <ul className="story-card-grid stories-grid">{stories.slice(0,shown).map(story=><li key={story.id}><StoryCard story={story}/></li>)}</ul>
  {shown<stories.length&&<div className="stories-more"><a className="button secondary" href="/garden-stories?page=2" onClick={event=>{event.preventDefault();setShown(n=>n+step)}}>მეტის ნახვა</a></div>}
 </>;
}

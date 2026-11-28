'use client';
import {useState} from 'react';
import type {GardenStory} from '@/lib/types';
import {StoryTile} from './home-stories';
/** Grid of the remaining articles; "მეტის ნახვა" shows 6 more each time and is a real link to ?page=2 without JavaScript. */
export default function StoriesList({stories,first,step}:{stories:GardenStory[];first:number;step:number}){
 const [shown,setShown]=useState(first);
 return <>
  <ul className="stories-grid">{stories.slice(0,shown).map(story=><li key={story.id}><StoryTile story={story}/></li>)}</ul>
  {shown<stories.length&&<div className="stories-more"><a className="button secondary" href="/garden-stories?page=2" onClick={event=>{event.preventDefault();setShown(n=>n+step)}}>მეტის ნახვა</a></div>}
 </>;
}

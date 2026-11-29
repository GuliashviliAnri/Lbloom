'use client';
// The visitor's "ჩემი ეზო" list, kept in localStorage and shared by every component on the page.
import {useMemo,useSyncExternalStore} from 'react';
import {gardenKey,gardenStorageKey,parseGardenList,type GardenEntry,type GardenKind} from '@/lib/garden-list';
import type {Item} from '@/lib/types';
const changed='lbloom:garden-changed';
let memory:string|null=null;
export function snapshot(){if(memory!==null)return memory;try{return localStorage.getItem(gardenStorageKey)||'[]'}catch{return '[]'}}
function subscribe(callback:()=>void){const storage=(event:StorageEvent)=>{if(event.key===gardenStorageKey||event.key===null){memory=null;callback()}};window.addEventListener('storage',storage);window.addEventListener(changed,callback);return()=>{window.removeEventListener('storage',storage);window.removeEventListener(changed,callback)}}
export function save(entries:GardenEntry[]){const raw=JSON.stringify(entries);try{localStorage.setItem(gardenStorageKey,raw);memory=null}catch{memory=raw}window.dispatchEvent(new Event(changed))}
export function useGarden(){const raw=useSyncExternalStore(subscribe,snapshot,()=> '[]');return useMemo(()=>parseGardenList(raw),[raw])}

/** Adds one item (and size) to the list unless it is already there; the list holds at most 100 entries. */
export function addToGarden(item:Item,kind:GardenKind,size?:string){const list=parseGardenList(snapshot());const entry=size?{id:item.id,kind,quantity:1,size}:{id:item.id,kind,quantity:1};if(!list.some(e=>gardenKey(e)===gardenKey(entry))&&list.length<100)save([...list,entry])}

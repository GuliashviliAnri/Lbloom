'use client';
// The visitor's "ჩემი ეზო" list, kept in localStorage and shared by every component on the page.
import {useMemo,useSyncExternalStore} from 'react';
import {gardenStorageKey,parseGardenList,type GardenEntry} from '@/lib/garden-list';
const changed='lbloom:garden-changed';
let memory:string|null=null;
export function snapshot(){if(memory!==null)return memory;try{return localStorage.getItem(gardenStorageKey)||'[]'}catch{return '[]'}}
function subscribe(callback:()=>void){const storage=(event:StorageEvent)=>{if(event.key===gardenStorageKey||event.key===null){memory=null;callback()}};window.addEventListener('storage',storage);window.addEventListener(changed,callback);return()=>{window.removeEventListener('storage',storage);window.removeEventListener(changed,callback)}}
export function save(entries:GardenEntry[]){const raw=JSON.stringify(entries);try{localStorage.setItem(gardenStorageKey,raw);memory=null}catch{memory=raw}window.dispatchEvent(new Event(changed))}
export function useGarden(){const raw=useSyncExternalStore(subscribe,snapshot,()=> '[]');return useMemo(()=>parseGardenList(raw),[raw])}

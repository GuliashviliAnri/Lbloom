import type {Item, Category} from './types';
import {categoryGroup,resolvePlantGroup} from './plant-groups';
import {furnitureCategory,resolveFurnitureCategory} from './furniture-categories';
export type PlantFilters = {category:string; search:string};
const normal=(value:string)=>value.normalize('NFKC').toLocaleLowerCase('ka-GE');
/** Long words lose their last two letters so Georgian case endings still match (ჩრდილის → ჩრდილ). */
const stem=(word:string)=>word.length>=6?word.slice(0,-2):word;
const genericWords=new Set(['მცენარე','მცენარეები','მცენარის'].map(stem));
/** Name matches rank first; the description is searched too, so "მარადმწვანე" finds evergreen plants. */
function searchItems(items:Item[],query:string){
 const search=normal(query.trim());if(!search)return items;
 // Generic words like "მცენარე" say nothing about which plant, so "ჩრდილის მცენარე" searches "ჩრდილ".
 const words=search.split(/\s+/).map(stem).filter(word=>!genericWords.has(word));
 const inName=(item:Item)=>normal(item.name).includes(search);
 const inText=(item:Item)=>{const text=normal(item.name+' '+(item.description??''));return text.includes(search)||(words.length>0&&words.every(word=>text.includes(word)));};
 return [...items.filter(inName),...items.filter(item=>!inName(item)&&inText(item))];
}
export function filterPlants(items:Item[], categories:Category[], filters:PlantFilters) {
 const group=resolvePlantGroup(filters.category,categories);
 const direct=categories.find(c=>c.kind!=='furniture'&&c.slug===group&&categoryGroup(c)==='other'&&c.slug!=='other');
 const groups=new Map(categories.map(c=>[c.id,categoryGroup(c)]));
 return searchItems(items.filter(item=>group==='all'||(direct?item.category_id===direct.id:(groups.get(item.category_id??'')??'other')===group)),filters.search);
}

export function filterFurniture(items:Item[], filters:PlantFilters,categories:Category[]=[]) {
 const category=resolveFurnitureCategory(filters.category,categories);
 return searchItems(items.filter(item=>category==='all'||furnitureCategory(item)===category),filters.search);
}

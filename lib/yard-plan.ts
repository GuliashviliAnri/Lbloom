// "ჩემი ეზო" yard planner: a grid where one cell is about one metre. The plan lives only in the
// visitor's browser (localStorage); nothing is sent to our server.
import {gardenKey,gardenPrice,type GardenEntry,type GardenProduct} from './garden-list';

export const yardSizes={small:{label:'პატარა',cols:8,rows:6},medium:{label:'საშუალო',cols:10,rows:8},large:{label:'დიდი',cols:12,rows:9}} as const;
export type YardSize=keyof typeof yardSizes;
/** Placed items by cell ("row,col", both 0-based) → garden entry key. */
export type YardPlan={size:YardSize;cells:Record<string,string>};
export const yardStorageKey='lbloom-yard-plan:v1';
export const emptyPlan:YardPlan={size:'medium',cells:{}};

const maxCols=12,maxRows=9;
export const cellKey=(row:number,col:number)=>row+','+col;
export function parseCell(key:string){const [row,col]=key.split(',').map(Number);return {row,col};}

/** Reads a stored plan; anything malformed is dropped instead of breaking the page. */
export function parsePlan(raw:string|null):YardPlan{
 try{
  const data=JSON.parse(raw||'null');if(!data||typeof data!=='object')return emptyPlan;
  const size:YardSize=Object.prototype.hasOwnProperty.call(yardSizes,data.size)?data.size:'medium';
  const cells:Record<string,string>={};
  if(data.cells&&typeof data.cells==='object')for(const [key,value] of Object.entries(data.cells)){
   if(!/^\d{1,2},\d{1,2}$/.test(key)||typeof value!=='string'||!value||value.length>120)continue;
   const {row,col}=parseCell(key);if(row<maxRows&&col<maxCols)cells[key]=value;
  }
  return {size,cells};
 }catch{return emptyPlan;}
}
export function readPlan():YardPlan{try{return parsePlan(localStorage.getItem(yardStorageKey));}catch{return emptyPlan;}}
export function writePlan(plan:YardPlan){try{localStorage.setItem(yardStorageKey,JSON.stringify(plan));}catch{/* private mode: the plan just isn't remembered */}}

/** Cells that are inside the chosen size and point at an item still in the list. */
export function visibleCells(plan:YardPlan,entries:GardenEntry[]){
 const {cols,rows}=yardSizes[plan.size];const keys=new Set(entries.map(gardenKey));
 return Object.entries(plan.cells).filter(([cell,key])=>{const {row,col}=parseCell(cell);return row<rows&&col<cols&&keys.has(key);});
}
export function placedCounts(plan:YardPlan,entries:GardenEntry[]){
 const counts=new Map<string,number>();
 for(const [,key] of visibleCells(plan,entries))counts.set(key,(counts.get(key)??0)+1);
 return counts;
}
/** Click on a cell: place the selected item, remove it if it is already there, or erase. */
export function toggleCell(plan:YardPlan,cell:string,selected:string|null,eraser:boolean):YardPlan{
 const cells={...plan.cells};
 if(eraser||!selected||cells[cell]===selected)delete cells[cell];else cells[cell]=selected;
 return {...plan,cells};
}

const money=(n:number)=>n.toLocaleString('ka-GE',{maximumFractionDigits:2})+' ₾';
export type SummaryLine={key:string;name:string;size?:string;count:number;price:number|null;positions:{row:number;col:number}[]};
/**
 * Every product in the "ჩემი ეზო" list with its quantity: the number of cells it fills on the plan,
 * or the list quantity when it is not on the plan. One total for the whole page.
 */
export function planSummary(plan:YardPlan,entries:GardenEntry[],products:GardenProduct[]){
 const lines:SummaryLine[]=[];const cells=visibleCells(plan,entries);
 for(const entry of entries){
  const key=gardenKey(entry);const product=products.find(p=>p.item.id===entry.id&&p.kind===entry.kind);if(!product)continue;
  const positions=cells.filter(([,value])=>value===key).map(([cell])=>parseCell(cell)).sort((a,b)=>a.row-b.row||a.col-b.col);
  lines.push({key,name:product.item.name.trim(),size:entry.size,count:positions.length||entry.quantity,price:gardenPrice(product.item,entry.size),positions});
 }
 const total=lines.reduce((sum,line)=>sum+(line.price??0)*line.count,0);
 const unknown=lines.filter(line=>line.price===null).reduce((sum,line)=>sum+line.count,0);
 return {lines,total:Math.round(total*100)/100,unknown};
}
/** "რიგი 1 (სვ. 2, 4); რიგი 3 (სვ. 1)": rows counted from the house side, 1-based. */
export function positionText(positions:{row:number;col:number}[]){
 const rows=new Map<number,number[]>();
 for(const {row,col} of positions)rows.set(row,[...(rows.get(row)??[]),col+1]);
 return [...rows.entries()].map(([row,cols])=>'რიგი '+(row+1)+' (სვ. '+cols.join(', ')+')').join('; ');
}
/** WhatsApp order text: one line per product (name, size, quantity, price), the total, then plan positions if any. */
export function orderMessage(plan:YardPlan,entries:GardenEntry[],products:GardenProduct[]){
 const {lines,total,unknown}=planSummary(plan,entries,products);const size=yardSizes[plan.size];
 const placed=lines.filter(line=>line.positions.length);
 return ['გამარჯობა! მინდა შევუკვეთო:',
  ...lines.map(line=>[line.name,line.size,line.count+' ც.',line.price===null?'ფასი დასაზუსტებელია':money(line.price*line.count)].filter(Boolean).join(', ')),
  (unknown?'ჯამი (ცნობილი ფასებით)':'ჯამი')+': '+money(total),
  ...(placed.length?['','ნახაზზე ('+size.cols+'×'+size.rows+' მ, რიგი 1 სახლის მხარესაა):',...placed.map(line=>line.name+(line.size?' '+line.size:'')+': '+positionText(line.positions))]:[])].join('\n');
}
/** wa.me link with the text encoded by encodeURIComponent. */
export const orderWhatsAppUrl=(text:string)=>'https://wa.me/995574240286?text='+encodeURIComponent(text);

'use client';
/* eslint-disable @next/next/no-img-element -- Product photos come from Supabase storage. */
import {useEffect,useId,useMemo,useRef,useState} from 'react';
import {Eraser,Leaf,Send,Trash2,X} from 'lucide-react';
import type {Settings} from '@/lib/types';
import {gardenKey,gardenPrice,type GardenProduct} from '@/lib/garden-list';
import {yardSizes,emptyPlan,readPlan,writePlan,cellKey,placedCounts,toggleCell,planSummary,orderMessage,orderWhatsAppUrl,positionText,type YardPlan,type YardSize,type SummaryLine} from '@/lib/yard-plan';
import {useGarden,save,snapshot} from './garden-store';
import {parseGardenList} from '@/lib/garden-list';

const money=(n:number)=>n.toLocaleString('ka-GE',{maximumFractionDigits:2})+' ₾';
type Row={key:string;name:string;image:string;price:number|null};

/** Draws the plan as a PNG (real product photos when they load, initials otherwise). */
async function planImage(plan:YardPlan,rows:Row[],lines:SummaryLine[],total:number):Promise<Blob>{
 const {cols,rows:height}=yardSizes[plan.size];const cell=64,pad=40,top=110,legendLine=34;
 const canvas=document.createElement('canvas');canvas.width=pad*2+cols*cell;canvas.height=top+height*cell+70+lines.length*legendLine+60;
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('canvas');
 const font=getComputedStyle(document.body).fontFamily;
 ctx.fillStyle='#f3efe2';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle='#26392c';ctx.font='700 26px '+font;ctx.fillText('ჩემი ეზო | Lbloom',pad,48);
 ctx.font='15px '+font;ctx.fillStyle='#606c61';ctx.fillText('↑ სახლი / შესასვლელი   ·   1 უჯრა ≈ 1 მ ('+cols+'×'+height+' მ)',pad,top-18);
 const images=new Map<string,HTMLImageElement|null>();
 await Promise.all(rows.map(row=>new Promise<void>(done=>{if(!row.image){images.set(row.key,null);done();return}const img=new Image();img.crossOrigin='anonymous';const timer=setTimeout(()=>{images.set(row.key,null);done()},6000);img.onload=()=>{clearTimeout(timer);images.set(row.key,img);done()};img.onerror=()=>{clearTimeout(timer);images.set(row.key,null);done()};img.src=new URL(row.image,location.href).href;})));
 for(let r=0;r<height;r++)for(let c=0;c<cols;c++){
  const x=pad+c*cell,y=top+r*cell;ctx.fillStyle='#e3ead9';ctx.fillRect(x+2,y+2,cell-4,cell-4);
  const key=plan.cells[cellKey(r,c)];const row=key?rows.find(item=>item.key===key):undefined;if(!row)continue;
  ctx.fillStyle='#ffffff';ctx.fillRect(x+2,y+2,cell-4,cell-4);
  const img=images.get(row.key);ctx.save();ctx.beginPath();ctx.arc(x+cell/2,y+cell/2,cell/2-8,0,Math.PI*2);ctx.clip();
  if(img){const side=Math.min(img.naturalWidth,img.naturalHeight);ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,x+8,y+8,cell-16,cell-16);}
  else{ctx.fillStyle='#3e7538';ctx.fillRect(x,y,cell,cell);ctx.fillStyle='#fff';ctx.font='700 18px '+font;ctx.textAlign='center';ctx.fillText(row.name.slice(0,2),x+cell/2,y+cell/2+6);ctx.textAlign='start';}
  ctx.restore();
 }
 let y=top+height*cell+28;ctx.fillStyle='#606c61';ctx.font='15px '+font;ctx.fillText('ღობე ↓',pad,y);y+=40;
 ctx.fillStyle='#26392c';ctx.font='15px '+font;
 for(const line of lines.filter(l=>l.positions.length)){ctx.fillText(line.name+(line.size?' '+line.size:'')+' ×'+line.count+', '+(line.price===null?'ფასი დასაზუსტებელია':money(line.price*line.count))+'  ·  '+positionText(line.positions),pad,y);y+=legendLine;}
 ctx.font='700 18px '+font;ctx.fillText('ჯამი: '+money(total),pad,y+6);
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('png')),'image/png'));
}

export default function YardPlanner({products,settings}:{products:GardenProduct[];settings:Settings}){
 const entries=useGarden();
 const [plan,setPlan]=useState<YardPlan>(emptyPlan);
 const [selected,setSelected]=useState<string|null>(null);
 const [eraser,setEraser]=useState(false);
 const [focus,setFocus]=useState(cellKey(0,0));
 const [status,setStatus]=useState('');
 const [sending,setSending]=useState(false);
 const grid=useRef<HTMLDivElement>(null);
 const listId=useId();
 // The saved plan is read after hydration so server and browser HTML match.
 useEffect(()=>{setPlan(readPlan())},[]);
 const update=(next:YardPlan)=>{setPlan(next);writePlan(next)};

 const rows:Row[]=useMemo(()=>entries.flatMap(entry=>{const product=products.find(p=>p.item.id===entry.id&&p.kind===entry.kind);return product?[{key:gardenKey(entry),name:product.item.name.trim()+(entry.size?' ('+entry.size+')':''),image:product.item.image_url,price:gardenPrice(product.item,entry.size)}]:[]}),[entries,products]);
 const active=selected&&rows.some(row=>row.key===selected)?selected:rows[0]?.key??null;
 const counts=placedCounts(plan,entries);
 const {lines,total,unknown}=planSummary(plan,entries,products);
 const {cols,rows:height}=yardSizes[plan.size];
 const byKey=new Map(rows.map(row=>[row.key,row]));

 function choose(key:string){setSelected(key);setEraser(false);setStatus(byKey.get(key)?.name+': აირჩიე უჯრა ნახაზზე.');}
 function press(row:number,col:number){
  const cell=cellKey(row,col);const before=plan.cells[cell];
  if(!eraser&&!active&&!before){setStatus('ჯერ აირჩიე პროდუქტი მარცხნივ სიიდან.');return}
  const next=toggleCell(plan,cell,active,eraser);update(next);setFocus(cell);
  const now=next.cells[cell];setStatus(now?byKey.get(now)?.name+' დაიდო: რიგი '+(row+1)+', სვეტი '+(col+1)+'.':'უჯრა გასუფთავდა: რიგი '+(row+1)+', სვეტი '+(col+1)+'.');
 }
 function move(event:React.KeyboardEvent){
  // Read the cell that actually has focus (state can lag one render behind).
  const current=(event.target as HTMLElement).dataset?.cell??focus;
  const [row,col]=current.split(',').map(Number);const step:Record<string,[number,number]>={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
  let next:[number,number]|null=step[event.key]?[row+step[event.key][0],col+step[event.key][1]]:event.key==='Home'?[row,0]:event.key==='End'?[row,cols-1]:null;
  if(!next)return;event.preventDefault();next=[Math.max(0,Math.min(height-1,next[0])),Math.max(0,Math.min(cols-1,next[1]))];
  const key=cellKey(next[0],next[1]);setFocus(key);grid.current?.querySelector<HTMLButtonElement>('[data-cell="'+key+'"]')?.focus();
 }
 function resize(size:YardSize){update({...plan,size});const [row,col]=focus.split(',').map(Number);if(row>=yardSizes[size].rows||col>=yardSizes[size].cols)setFocus(cellKey(0,0));setStatus('ეზოს ზომა: '+yardSizes[size].label+' ('+yardSizes[size].cols+'×'+yardSizes[size].rows+' მ).');}
 /** Removes a product from the list; its cells on the plan are ignored from then on. */
 function remove(key:string){save(parseGardenList(snapshot()).filter(e=>gardenKey(e)!==key));setStatus('პროდუქტი სიიდან ამოიშალა.');}
 async function send(){
  if(!lines.length)return;
  const text=orderMessage(plan,entries,products);
  // Phones that can share files get the plan as a picture too; everyone else sends the text.
  const phone=typeof window!=='undefined'&&window.matchMedia('(pointer:coarse)').matches;
  if(phone&&typeof navigator.canShare==='function'){
   setSending(true);
   try{const blob=await planImage(plan,rows,lines,total);const file=new File([blob],'lbloom-ezo.png',{type:'image/png'});if(navigator.canShare({files:[file]})){await navigator.share({files:[file],text});setStatus('ნახაზი გაზიარებულია.');return}}
   catch(error){if(error instanceof DOMException&&error.name==='AbortError')return;}
   finally{setSending(false)}
  }
  window.open(orderWhatsAppUrl(text),'_blank','noopener,noreferrer');
 }

 return <section className="yard-planner" aria-labelledby="yard-title">
  <div className="yard-heading"><div><h2 id="yard-title">ეზოს ნახაზი</h2><p>აირჩიე მცენარე ან ავეჯი და დააჭირე უჯრას. ერთი უჯრა დაახლოებით 1 მეტრია.</p></div>
   <div className="yard-size" role="group" aria-label="ეზოს ზომა"><span aria-hidden="true">ეზოს ზომა:</span>{(Object.keys(yardSizes) as YardSize[]).map(size=><button key={size} type="button" aria-pressed={plan.size===size} onClick={()=>resize(size)}>{yardSizes[size].label}<span className="sr-only"> ({yardSizes[size].cols}×{yardSizes[size].rows} მ)</span></button>)}</div></div>
  <div className="yard-layout">
   <aside className="yard-list" aria-labelledby={listId}>
    <h3 id={listId}>შენი სია</h3>
    {rows.length===0?<p className="yard-empty">სია ცარიელია. ქვემოთ, „რას დაამატებ?“ ნაწილიდან დაამატე მცენარეები ან ავეჯი.</p>:<ul>{rows.map(row=><li key={row.key}><button type="button" className="yard-item" aria-pressed={!eraser&&active===row.key} onClick={()=>choose(row.key)}>
     <span className="yard-thumb">{row.image?<img src={row.image} alt="" loading="lazy" width={56} height={56}/>:<Leaf size={22} aria-hidden/>}</span>
     <span className="yard-item-text"><strong>{row.name}</strong><small>{row.price===null?'ფასი დასაზუსტებელია':money(row.price)} · დასმულია {counts.get(row.key)??0}</small></span></button></li>)}</ul>}
    <button type="button" className="yard-eraser" aria-pressed={eraser} onClick={()=>{setEraser(v=>!v);setStatus(eraser?'':'წაშლის რეჟიმი: დააჭირე უჯრას, რომ გაასუფთავო.')}}><Eraser size={18} aria-hidden/>წაშლა (უჯრიდან ამოღება)</button>
   </aside>
   <div className="yard-board">
    <div className="yard-scroll"><div className="yard-grid" ref={grid} role="group" aria-label={'ეზოს ნახაზი, '+cols+' სვეტი × '+height+' რიგი. ისრებით გადაადგილდი, Enter-ით დასვი.'} style={{gridTemplateColumns:'repeat('+cols+',var(--yard-cell))'}} onKeyDown={move}>
     {Array.from({length:height},(_,row)=>Array.from({length:cols},(_,col)=>{const key=cellKey(row,col);const placed=plan.cells[key];const item=placed?byKey.get(placed):undefined;
      return <button key={key} type="button" data-cell={key} tabIndex={key===focus?0:-1} className={'yard-cell'+(item?' is-filled':'')} aria-label={'რიგი '+(row+1)+', სვეტი '+(col+1)+': '+(item?item.name:'ცარიელი')} onFocus={()=>setFocus(key)} onClick={()=>press(row,col)}>{item&&(item.image?<img src={item.image} alt="" loading="lazy" width={44} height={44}/>:<Leaf size={20} aria-hidden/>)}</button>}))}
    </div></div>
    <div className="yard-sides" aria-hidden="true"><span>↑ სახლი / შესასვლელი</span><span>ღობე ↓</span></div>
   </div>
   <aside className="yard-summary" aria-labelledby={listId+'s'}>
    <h3 id={listId+'s'}>შეჯამება</h3>
    {lines.length===0?<p className="yard-empty">სია ცარიელია. ქვემოთ დაამატე მცენარეები ან ავეჯი.</p>:<ul>{lines.map(line=><li key={line.key}><span className="yard-summary-name">{line.name}{line.size&&<small>{line.size}</small>}</span><span className="yard-summary-count">× {line.count}</span><b>{line.price===null?'შეთანხმებით':money(line.price*line.count)}</b><button type="button" className="yard-summary-remove" aria-label={'სიიდან ამოღება: '+line.name+(line.size?' '+line.size:'')} onClick={()=>remove(line.key)}><X size={16}/></button></li>)}</ul>}
    <div className="yard-total"><span>{unknown?'ცნობილი ფასების ჯამი':'ჯამი'}</span><strong>{money(total)}</strong></div>
    <button type="button" className="yard-send" disabled={sending||!lines.length} onClick={()=>void send()}><Send size={18} aria-hidden/>{sending?'ნახაზი მზადდება…':'გაგზავნა WhatsApp-ზე'}</button>
    <button type="button" className="yard-clear" disabled={!Object.keys(plan.cells).length} onClick={()=>{update({...plan,cells:{}});setStatus('ნახაზი გასუფთავდა.')}}><Trash2 size={16} aria-hidden/>ნახაზის გასუფთავება</button>
   </aside>
  </div>
  <p className="sr-only" role="status" aria-live="polite">{status}</p>
 </section>;
}

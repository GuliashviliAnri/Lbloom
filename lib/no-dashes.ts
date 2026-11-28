// The owner wants no long dash (U+2014) or en dash (U+2013) anywhere on the site.
// Ranges get a normal hyphen ("70-80 სმ", "10:00-19:00"); a dash that starts a line (interview
// turns) is dropped; after a quotation it becomes a space; elsewhere it becomes ", " in running
// text or ": " in titles. The database migration applies the same rules to existing content.
const dash=/[\u2013\u2014]/;
export function noDashes(text:string,title=false):string{
 if(!dash.test(text))return text;
 return text
  .replace(/(\d)\s*[\u2013\u2014]\s*(\d)/g,'$1-$2')
  .replace(/(^|\n|>)[ \t]*[\u2013\u2014][ \t]*/g,'$1')
  .replace(/([,.!?]["“”])\s*[\u2013\u2014]\s*/g,'$1 ')
  .replace(/\s*[\u2013\u2014]\s*/g,title?': ':', ');
}

const titleKeys=new Set(['name','title']);
/** Applies noDashes to every text value in a database row (titles get ": "); other values are left as they are. */
export function rowWithoutDashes<T>(row:T):T{
 if(!row||typeof row!=='object')return row;
 const clean=(value:unknown,key:string):unknown=>typeof value==='string'?noDashes(value,titleKeys.has(key)):Array.isArray(value)?value.map(item=>clean(item,key)):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,clean(v,k)])):value;
 return Object.fromEntries(Object.entries(row as Record<string,unknown>).map(([key,value])=>[key,clean(value,key)])) as T;
}

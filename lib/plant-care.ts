// Plant care ("მოვლა და ზრდა") and furniture details ("დეტალები"): allowed values, Georgian labels
// and the checks the admin runs before saving. The database repeats these checks (CHECK constraints),
// so a tampered request is rejected there too.

export const lightOptions=[['sun','მზე'],['part_shade','ნახევარჩრდილი'],['shade','ჩრდილი']] as const;
export const wateringOptions=[['low','ცოტა'],['medium','ზომიერი'],['high','ხშირი']] as const;
export const growthOptions=[['slow','ნელი'],['medium','საშუალო'],['fast','სწრაფი']] as const;
export const hardinessOptions=[['hardy','ყინვაგამძლე'],['moderate','ზომიერი'],['tender','სითბოს მოყვარული']] as const;
export const foliageOptions=[['evergreen','მარადმწვანე'],['deciduous','ფოთოლმცვენი']] as const;
export const seasonOptions=[['spring','გაზაფხული'],['summer','ზაფხული'],['autumn','შემოდგომა'],['winter','ზამთარი']] as const;
export const heightUnitOptions=[['cm','სმ'],['m','მ']] as const;

export type Light=typeof lightOptions[number][0];
export type Watering=typeof wateringOptions[number][0];
export type Growth=typeof growthOptions[number][0];
export type Hardiness=typeof hardinessOptions[number][0];
export type Foliage=typeof foliageOptions[number][0];
export type Season=typeof seasonOptions[number][0];
export type HeightUnit=typeof heightUnitOptions[number][0];

export type PlantCare={latin_name?:string|null;foliage?:Foliage|null;light?:Light[]|null;watering?:Watering|null;watering_note?:string|null;mature_height_min?:number|string|null;mature_height_max?:number|string|null;mature_height_unit?:HeightUnit|null;growth_rate?:Growth|null;hardiness?:Hardiness|null;planting_seasons?:Season[]|null;soil?:string|null;planting_tip?:string|null;show_care?:boolean|null};
export type FurnitureDetails={material?:string|null;length_cm?:number|string|null;width_cm?:number|string|null;height_cm?:number|string|null;weight_kg?:number|string|null;max_load_kg?:number|string|null;care_note?:string|null};

export const plantCareFields=['latin_name','foliage','light','watering','watering_note','mature_height_min','mature_height_max','mature_height_unit','growth_rate','hardiness','planting_seasons','soil','planting_tip','show_care'] as const;
export const furnitureDetailFields=['material','length_cm','width_cm','height_cm','weight_kg','max_load_kg','care_note'] as const;

type Options=readonly (readonly [string,string])[];
export const label=(options:Options,value:unknown)=>options.find(([key])=>key===value)?.[1]??'';
/** Ordered position (1–3) for the three-step level bars. */
export const level=(options:Options,value:unknown)=>{const index=options.findIndex(([key])=>key===value);return index<0?0:index+1;};
/** Hardiness reads the other way round: "hardy" is the strongest. */
export const hardinessLevel=(value:unknown)=>({hardy:3,moderate:2,tender:1} as Record<string,number>)[String(value)]??0;

const textLimits:Record<string,number>={latin_name:120,watering_note:300,soil:200,planting_tip:600,material:120,care_note:600};
const numberLimits:Record<string,number>={mature_height_min:10000,mature_height_max:10000,length_cm:2000,width_cm:2000,height_cm:2000,weight_kg:2000,max_load_kg:5000};
const enumFields:Record<string,Options>={foliage:foliageOptions,watering:wateringOptions,mature_height_unit:heightUnitOptions,growth_rate:growthOptions,hardiness:hardinessOptions};
const listFields:Record<string,Options>={light:lightOptions,planting_seasons:seasonOptions};
const fieldNames:Record<string,string>={latin_name:'ლათინური სახელი',watering_note:'მორწყვის შენიშვნა',soil:'ნიადაგი',planting_tip:'დარგვის რჩევა',material:'მასალა',care_note:'მოვლა და ზამთარში შენახვა',mature_height_min:'სიმაღლე (მინ.)',mature_height_max:'სიმაღლე (მაქს.)',length_cm:'სიგრძე',width_cm:'სიგანე',height_cm:'სიმაღლე',weight_kg:'წონა',max_load_kg:'მაქს. დატვირთვა'};

/**
 * Turns admin form values into the exact values the database accepts: trimmed text or null,
 * positive numbers or null, known enum values or null, de-duplicated known list values.
 * Returns an error message (Georgian) instead when a value is out of range.
 */
export function cleanCareValues(fields:readonly string[],draft:Record<string,unknown>):{values:Record<string,unknown>}|{error:string}{
 const values:Record<string,unknown>={};
 for(const field of fields){
  const raw=draft[field];
  if(field==='show_care'){values[field]=raw!==false;continue;}
  if(field in textLimits){const text=typeof raw==='string'?raw.trim():'';if(text.length>textLimits[field])return {error:fieldNames[field]+' — მაქსიმუმ '+textLimits[field]+' სიმბოლო.'};values[field]=text||null;continue;}
  if(field in numberLimits){const text=raw===null||raw===undefined?'':String(raw).trim().replace(',','.');if(!text){values[field]=null;continue;}const value=Number(text);if(!Number.isFinite(value)||value<=0||value>numberLimits[field])return {error:fieldNames[field]+' — მიუთითეთ დადებითი რიცხვი (მაქს. '+numberLimits[field]+').'};values[field]=value;continue;}
  if(field in enumFields){values[field]=enumFields[field].some(([key])=>key===raw)?raw:null;continue;}
  if(field in listFields){const list=Array.isArray(raw)?raw:[];const allowed=listFields[field].map(([key])=>key);values[field]=allowed.filter(key=>list.includes(key));continue;}
 }
 const min=values.mature_height_min as number|null|undefined,max=values.mature_height_max as number|null|undefined;
 if(typeof min==='number'&&typeof max==='number'&&min>max)return {error:'სიმაღლის მინიმუმი მაქსიმუმზე მეტი არ უნდა იყოს.'};
 if((typeof min==='number'||typeof max==='number')&&!values.mature_height_unit&&fields.includes('mature_height_unit'))values.mature_height_unit='m';
 return {values};
}

const number=(value:unknown)=>{const n=typeof value==='number'?value:Number(value);return value!==null&&value!==''&&value!==undefined&&Number.isFinite(n)?n:null;};
const formatNumber=(value:number)=>Number.isInteger(value)?String(value):String(Math.round(value*100)/100);
/** "10–15 მ", "1.5 მ" or "" when no height is filled in. */
export function matureHeight(care:PlantCare){
 const min=number(care.mature_height_min),max=number(care.mature_height_max);if(min===null&&max===null)return '';
 const unit=label(heightUnitOptions,care.mature_height_unit??'m')||'მ';
 const range=min!==null&&max!==null&&min!==max?formatNumber(min)+'–'+formatNumber(max):formatNumber((min??max)!);
 return range+' '+unit;
}
/** "120 × 60 × 75 სმ" from whichever measurements are filled in. */
export function furnitureSize(details:FurnitureDetails){
 const parts=[details.length_cm,details.width_cm,details.height_cm].map(number).filter((n):n is number=>n!==null);
 return parts.length?parts.map(formatNumber).join(' × ')+' სმ':'';
}
export const kilograms=(value:unknown)=>{const n=number(value);return n===null?'':formatNumber(n)+' კგ';};
export const hasText=(value:unknown)=>typeof value==='string'&&value.trim()!=='';

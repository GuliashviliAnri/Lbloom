"use client";
import {useId} from 'react';
import {lightOptions,wateringOptions,growthOptions,hardinessOptions,foliageOptions,seasonOptions,heightUnitOptions} from '@/lib/plant-care';

type Draft=Record<string,unknown>;
type Change=(field:string,value:unknown)=>void;
type Options=readonly (readonly [string,string])[];
const text=(value:unknown)=>value===null||value===undefined?'':String(value);
const list=(value:unknown)=>Array.isArray(value)?value.map(String):[];

/** One choice from a few: real buttons with aria-pressed; pressing the chosen one clears it. */
function Segmented({legend,options,value,onChange,hint}:{legend:string;options:Options;value:unknown;onChange:(value:string|null)=>void;hint?:string}){
 return <fieldset className="admin-care-field"><legend>{legend}</legend><div className="admin-segmented">{options.map(([key,name])=><button key={key} type="button" aria-pressed={value===key} onClick={()=>onChange(value===key?null:key)}>{name}</button>)}</div>{hint&&<p className="admin-field-hint">{hint}</p>}</fieldset>;
}
/** Several choices (light, planting seasons). */
function MultiSelect({legend,options,value,onChange,hint}:{legend:string;options:Options;value:unknown;onChange:(value:string[])=>void;hint?:string}){
 const chosen=list(value);
 return <fieldset className="admin-care-field"><legend>{legend}</legend><div className="admin-segmented">{options.map(([key,name])=><button key={key} type="button" aria-pressed={chosen.includes(key)} onClick={()=>onChange(chosen.includes(key)?chosen.filter(v=>v!==key):[...chosen,key])}>{name}</button>)}</div>{hint&&<p className="admin-field-hint">{hint}</p>}</fieldset>;
}
function TextField({label,value,onChange,max,hint,italic=false,multiline=false,placeholder}:{label:string;value:unknown;onChange:(value:string)=>void;max:number;hint?:string;italic?:boolean;multiline?:boolean;placeholder?:string}){
 const id=useId();
 return <div className="admin-care-field"><label htmlFor={id}>{label}</label>{multiline?<textarea id={id} maxLength={max} value={text(value)} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/>:<input id={id} type="text" maxLength={max} className={italic?'admin-italic':undefined} value={text(value)} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/>}{hint&&<p className="admin-field-hint">{hint}</p>}</div>;
}
function NumberInput({label,value,onChange,max}:{label:string;value:unknown;onChange:(value:string)=>void;max:number}){
 return <input type="number" inputMode="decimal" min="0" max={max} step="any" aria-label={label} value={text(value)} onChange={e=>onChange(e.target.value)}/>;
}

/** "მოვლა და ზრდა" section on the plant edit form (see lb-Admin.png). */
export function AdminPlantCare({draft,onChange,disabled}:{draft:Draft;onChange:Change;disabled:boolean}){
 const visible=draft.show_care!==false;
 return <fieldset disabled={disabled} className="admin-care">
  <legend className="sr-only">მოვლა და ზრდა</legend>
  <div className="admin-care-heading"><h2>მოვლა და ზრდა <span className="admin-new-badge">ახალი</span></h2>
   <button type="button" role="switch" aria-checked={visible} className="admin-switch" onClick={()=>onChange('show_care',!visible)}><span>გამოჩნდეს საიტზე</span><span className="admin-switch-track" aria-hidden="true"><span/></span></button></div>
  <div className="admin-care-grid">
   <TextField label="ლათინური სახელი" value={draft.latin_name} onChange={v=>onChange('latin_name',v)} max={120} italic placeholder="Picea pungens" hint="ჯიშის ზუსტი სახელი ეტიკეტიდან"/>
   <Segmented legend="ფოთოლი" options={foliageOptions} value={draft.foliage} onChange={v=>onChange('foliage',v)}/>
   <MultiSelect legend="ადგილი" options={lightOptions} value={draft.light} onChange={v=>onChange('light',v)} hint="შეიძლება რამდენიმე მონიშნო"/>
   <Segmented legend="მორწყვა" options={wateringOptions} value={draft.watering} onChange={v=>onChange('watering',v)}/>
   <TextField label="მორწყვის შენიშვნა" value={draft.watering_note} onChange={v=>onChange('watering_note',v)} max={300} placeholder="პირველ 2 წელს კვირაში ერთხელ, უხვად"/>
   <fieldset className="admin-care-field"><legend>სიმაღლე ზრდასრულ ასაკში</legend><div className="admin-height-range"><NumberInput label="სიმაღლე — მინიმუმი" value={draft.mature_height_min} onChange={v=>onChange('mature_height_min',v)} max={10000}/><span aria-hidden="true">–</span><NumberInput label="სიმაღლე — მაქსიმუმი" value={draft.mature_height_max} onChange={v=>onChange('mature_height_max',v)} max={10000}/><div className="admin-segmented admin-unit">{heightUnitOptions.map(([key,name])=><button key={key} type="button" aria-label={'ერთეული: '+name} aria-pressed={(draft.mature_height_unit||'m')===key} onClick={()=>onChange('mature_height_unit',key)}>{name}</button>)}</div></div></fieldset>
   <Segmented legend="ზრდის სისწრაფე" options={growthOptions} value={draft.growth_rate} onChange={v=>onChange('growth_rate',v)}/>
   <Segmented legend="ზამთარი" options={hardinessOptions} value={draft.hardiness} onChange={v=>onChange('hardiness',v)}/>
   <MultiSelect legend="დარგვის დრო" options={seasonOptions} value={draft.planting_seasons} onChange={v=>onChange('planting_seasons',v)}/>
   <TextField label="ნიადაგი" value={draft.soil} onChange={v=>onChange('soil',v)} max={200} placeholder="კარგად დრენირებული, ოდნავ მჟავე"/>
   <div className="admin-care-wide"><TextField label="დარგვის რჩევა" value={draft.planting_tip} onChange={v=>onChange('planting_tip',v)} max={600} multiline hint="მოკლედ, 1–2 წინადადება"/></div>
  </div>
  <p className="admin-field-hint">ცარიელი ველი საიტზე არ ჩანს.</p>
 </fieldset>;
}

/** "დეტალები" section on the furniture edit form. */
export function AdminFurnitureDetails({draft,onChange,disabled}:{draft:Draft;onChange:Change;disabled:boolean}){
 const id=useId();
 return <fieldset disabled={disabled} className="admin-care">
  <legend className="sr-only">დეტალები</legend>
  <div className="admin-care-heading"><h2>დეტალები <span className="admin-new-badge">ახალი</span></h2></div>
  <div className="admin-care-grid">
   <TextField label="მასალა" value={draft.material} onChange={v=>onChange('material',v)} max={120} placeholder="თუჯი და ხე"/>
   <fieldset className="admin-care-field"><legend>ზომები (სმ): სიგრძე × სიგანე × სიმაღლე</legend><div className="admin-height-range"><NumberInput label="სიგრძე, სმ" value={draft.length_cm} onChange={v=>onChange('length_cm',v)} max={2000}/><span aria-hidden="true">×</span><NumberInput label="სიგანე, სმ" value={draft.width_cm} onChange={v=>onChange('width_cm',v)} max={2000}/><span aria-hidden="true">×</span><NumberInput label="სიმაღლე, სმ" value={draft.height_cm} onChange={v=>onChange('height_cm',v)} max={2000}/></div></fieldset>
   <div className="admin-care-field"><label htmlFor={id+'w'}>წონა (კგ)</label><input id={id+'w'} type="number" inputMode="decimal" min="0" max={2000} step="any" value={text(draft.weight_kg)} onChange={e=>onChange('weight_kg',e.target.value)}/></div>
   <div className="admin-care-field"><label htmlFor={id+'l'}>მაქსიმალური დატვირთვა (კგ)</label><input id={id+'l'} type="number" inputMode="decimal" min="0" max={5000} step="any" value={text(draft.max_load_kg)} onChange={e=>onChange('max_load_kg',e.target.value)}/></div>
   <div className="admin-care-wide"><TextField label="მოვლა და ზამთარში შენახვა" value={draft.care_note} onChange={v=>onChange('care_note',v)} max={600} multiline/></div>
  </div>
  <p className="admin-field-hint">ცარიელი ველი საიტზე არ ჩანს.</p>
 </fieldset>;
}

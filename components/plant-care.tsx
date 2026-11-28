import {Sun,Droplet,MoveVertical,Gauge,Snowflake,CalendarDays,Leaf,Layers,Sprout,Ruler,Weight,Package,ShieldCheck} from 'lucide-react';
import type {ComponentType} from 'react';
import {lightOptions,wateringOptions,growthOptions,hardinessOptions,foliageOptions,seasonOptions,label,level,hardinessLevel,matureHeight,furnitureSize,kilograms,hasText,type PlantCare,type FurnitureDetails} from '@/lib/plant-care';

type Icon=ComponentType<{size?:number;strokeWidth?:number;'aria-hidden'?:boolean}>;
const lightList=(care:PlantCare)=>lightOptions.filter(([key])=>care.light?.includes(key));
const wateringLabel=(care:PlantCare)=>label(wateringOptions,care.watering);
const hardinessLabel=(care:PlantCare)=>label(hardinessOptions,care.hardiness);

/** Small chips under the product name: light, watering, hardiness — only the filled ones. */
export function PlantCareChips({care}:{care:PlantCare}){
 if(care.show_care===false)return null;
 const light=lightList(care).map(([,name])=>name).join(', ');
 const chips:[Icon,string][]=[];
 if(light)chips.push([Sun,light]);
 if(wateringLabel(care))chips.push([Droplet,wateringLabel(care)+' მორწყვა']);
 if(hardinessLabel(care))chips.push([Snowflake,hardinessLabel(care)]);
 if(!chips.length)return null;
 return <ul className="care-chips" aria-label="მოვლის მოკლე ინფორმაცია">{chips.map(([Icon,text])=><li key={text}><Icon size={15} strokeWidth={1.8} aria-hidden/>{text}</li>)}</ul>;
}

function Bars({value,label:name}:{value:number;label:string}){
 if(!value)return null;
 return <span className="care-level" role="img" aria-label={name+': '+value+' / 3'}>{[1,2,3].map(step=><span key={step} className={step<=value?'is-on':''}/>)}</span>;
}
function Tile({icon:Icon,title,value,children}:{icon:Icon;title:string;value:string;children?:React.ReactNode}){
 return <li className="care-tile"><div className="care-tile-head"><span className="care-tile-icon"><Icon size={21} strokeWidth={1.6} aria-hidden/></span><h3>{title}</h3></div><p className="care-tile-value">{value}</p>{children}</li>;
}

/** "მოვლა და ზრდა": a tile per filled field, plus the planting tip. Hidden when show_care is off. */
export function PlantCareSection({care}:{care:PlantCare}){
 if(care.show_care===false)return null;
 const light=lightList(care);
 const height=matureHeight(care);
 const seasons=seasonOptions.filter(([key])=>care.planting_seasons?.includes(key)).map(([,name])=>name);
 const tiles:React.ReactNode[]=[];
 if(light.length)tiles.push(<Tile key="light" icon={Sun} title="ადგილი" value={light.map(([,name])=>name).join(', ')}><ul className="care-light-options" aria-hidden="true">{lightOptions.map(([key,name])=><li key={key} className={care.light?.includes(key)?'is-on':''}>{name}</li>)}</ul></Tile>);
 if(wateringLabel(care)||hasText(care.watering_note))tiles.push(<Tile key="water" icon={Droplet} title="მორწყვა" value={wateringLabel(care)||'მორწყვა'}><Bars value={level(wateringOptions,care.watering)} label="მორწყვის საჭიროება"/>{hasText(care.watering_note)&&<p className="care-note">{care.watering_note}</p>}</Tile>);
 if(height)tiles.push(<Tile key="height" icon={MoveVertical} title="სიმაღლე ზრდასრულ ასაკში" value={height}/>);
 if(care.growth_rate)tiles.push(<Tile key="growth" icon={Gauge} title="ზრდის სისწრაფე" value={label(growthOptions,care.growth_rate)}><Bars value={level(growthOptions,care.growth_rate)} label="ზრდის სისწრაფე"/></Tile>);
 if(care.hardiness)tiles.push(<Tile key="winter" icon={Snowflake} title="ზამთარი" value={hardinessLabel(care)}><Bars value={hardinessLevel(care.hardiness)} label="ყინვაგამძლეობა"/></Tile>);
 if(seasons.length)tiles.push(<Tile key="season" icon={CalendarDays} title="დარგვის დრო" value={seasons.join(', ')}/>);
 if(care.foliage)tiles.push(<Tile key="foliage" icon={Leaf} title="ფოთოლი" value={label(foliageOptions,care.foliage)}/>);
 if(hasText(care.soil))tiles.push(<Tile key="soil" icon={Layers} title="ნიადაგი" value={care.soil!}/>);
 if(!tiles.length&&!hasText(care.planting_tip))return null;
 return <section className="care-section" aria-labelledby="care-heading">
  <h2 id="care-heading">მოვლა და ზრდა</h2>
  {tiles.length>0&&<ul className="care-grid">{tiles}</ul>}
  {hasText(care.planting_tip)&&<div className="care-tip"><Sprout size={24} strokeWidth={1.6} aria-hidden/><div><h3>დარგვის რჩევა</h3><p>{care.planting_tip}</p></div></div>}
 </section>;
}

/** Furniture pages show "დეტალები" instead of care: material, size, weight, load, care note. */
export function FurnitureDetailsSection({details}:{details:FurnitureDetails}){
 const tiles:React.ReactNode[]=[];
 if(hasText(details.material))tiles.push(<Tile key="material" icon={Package} title="მასალა" value={details.material!}/>);
 const size=furnitureSize(details);if(size)tiles.push(<Tile key="size" icon={Ruler} title="ზომები (სიგრძე × სიგანე × სიმაღლე)" value={size}/>);
 const weight=kilograms(details.weight_kg);if(weight)tiles.push(<Tile key="weight" icon={Weight} title="წონა" value={weight}/>);
 const load=kilograms(details.max_load_kg);if(load)tiles.push(<Tile key="load" icon={ShieldCheck} title="მაქსიმალური დატვირთვა" value={load}/>);
 if(!tiles.length&&!hasText(details.care_note))return null;
 return <section className="care-section" aria-labelledby="details-heading">
  <h2 id="details-heading">დეტალები</h2>
  {tiles.length>0&&<ul className="care-grid">{tiles}</ul>}
  {hasText(details.care_note)&&<div className="care-tip"><Snowflake size={24} strokeWidth={1.6} aria-hidden/><div><h3>მოვლა და ზამთარში შენახვა</h3><p>{details.care_note}</p></div></div>}
 </section>;
}

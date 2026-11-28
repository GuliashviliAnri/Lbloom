import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
function compile(file){const exports={};runInNewContext(ts.transpileModule(readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,{exports,require:()=>({})});return exports;}
const care=compile('../lib/plant-care.ts');
const plain=value=>JSON.parse(JSON.stringify(value));
test('admin care values are cleaned to what the database accepts',()=>{
 const result=plain(care.cleanCareValues(care.plantCareFields,{latin_name:'  Picea pungens ',foliage:'evergreen',light:['shade','sun','hack','sun'],watering:'flood',watering_note:'',mature_height_min:'10',mature_height_max:'15,5',mature_height_unit:'',growth_rate:'slow',hardiness:'hardy',planting_seasons:['autumn','spring'],soil:' ',planting_tip:'რჩევა',show_care:false}));
 assert.deepEqual(result.values,{latin_name:'Picea pungens',foliage:'evergreen',light:['sun','shade'],watering:null,watering_note:null,mature_height_min:10,mature_height_max:15.5,mature_height_unit:'m',growth_rate:'slow',hardiness:'hardy',planting_seasons:['spring','autumn'],soil:null,planting_tip:'რჩევა',show_care:false});
});
test('out-of-range care values are refused with a Georgian message',()=>{
 assert.match(care.cleanCareValues(care.plantCareFields,{mature_height_min:'20',mature_height_max:'10'}).error,/მინიმუმი/);
 assert.match(care.cleanCareValues(care.plantCareFields,{mature_height_min:'-1'}).error,/დადებითი/);
 assert.match(care.cleanCareValues(care.plantCareFields,{latin_name:'x'.repeat(121)}).error,/120/);
 assert.match(care.cleanCareValues(care.furnitureDetailFields,{weight_kg:'abc'}).error,/წონა/);
});
test('product page labels and levels',()=>{
 assert.equal(care.matureHeight({mature_height_min:10,mature_height_max:15,mature_height_unit:'m'}),'10-15 მ');
 assert.equal(care.matureHeight({mature_height_min:'1.5',mature_height_max:null,mature_height_unit:'m'}),'1.5 მ');
 assert.equal(care.matureHeight({}),'');
 assert.equal(care.furnitureSize({length_cm:120,width_cm:60,height_cm:null}),'120 × 60 სმ');
 assert.equal(care.level(care.wateringOptions,'high'),3);assert.equal(care.hardinessLevel('hardy'),3);assert.equal(care.hardinessLevel('tender'),1);
});

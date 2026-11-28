import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
function compile(file,deps={}){const exports={};runInNewContext(ts.transpileModule(readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,{exports,JSON,require:n=>deps[n]??{}});return exports;}
const pricing=compile('../lib/pricing.ts');
const garden=compile('../lib/garden-list.ts',{'./pricing':pricing,'./variants':compile('../lib/variants.ts',{'./pricing':pricing})});
const yard=compile('../lib/yard-plan.ts',{'./garden-list':garden});
const fir={id:'f',name:'ნაძვი',slug:'f',price:120,sale_price:null,description:'',image_url:'',gallery_images:[],is_in_stock:true,is_featured:false};
const bench={...fir,id:'b',name:'სკამი',price:null};
const products=[{item:fir,kind:'plant'},{item:bench,kind:'furniture'}];
const entries=[{id:'f',kind:'plant',quantity:1},{id:'b',kind:'furniture',quantity:1}];
test('placing, removing and erasing cells',()=>{
 let plan=yard.emptyPlan;
 plan=yard.toggleCell(plan,'0,1','plant:f',false);plan=yard.toggleCell(plan,'0,3','plant:f',false);plan=yard.toggleCell(plan,'2,0','plant:f',false);
 assert.equal(yard.placedCounts(plan,entries).get('plant:f'),3);
 plan=yard.toggleCell(plan,'2,0','plant:f',false);assert.equal(yard.placedCounts(plan,entries).get('plant:f'),2);
 plan=yard.toggleCell(plan,'0,3',null,true);assert.equal(yard.placedCounts(plan,entries).get('plant:f'),1);
});
test('cells outside the chosen size or for removed items are not counted',()=>{
 const plan={size:'small',cells:{'0,0':'plant:f','7,9':'plant:f','1,1':'plant:gone'}};
 assert.equal(yard.placedCounts(plan,entries).get('plant:f'),1);
 assert.equal(yard.placedCounts({...plan,size:'medium'},entries).get('plant:f'),2);
});
test('stored plans are validated',()=>{
 assert.equal(yard.parsePlan('not json').size,'medium');
 const plan=yard.parsePlan(JSON.stringify({size:'huge',cells:{'0,0':'plant:f','x':'a','20,1':'plant:f','1,1':5}}));
 assert.equal(plan.size,'medium');assert.deepEqual(Object.keys(plan.cells),['0,0']);
});
test('WhatsApp text lists counts, positions and the total',()=>{
 const plan={size:'medium',cells:{'0,1':'plant:f','0,3':'plant:f','2,0':'plant:f','4,4':'furniture:b'}};
 const text=yard.planMessage(plan,entries,products);
 assert.match(text,/ნაძვი ×3 — 360 ₾: რიგი 1 \(სვ\. 2, 4\); რიგი 3 \(სვ\. 1\)/);
 assert.match(text,/სკამი ×1 — ფასი დასაზუსტებელია: რიგი 5 \(სვ\. 5\)/);
 assert.match(text,/ცნობილი ფასების ჯამი: 360 ₾/);
});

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
test('WhatsApp order: every product with size, quantity and price, the total, then plan positions',()=>{
 const plan={size:'medium',cells:{'0,1':'plant:f','0,3':'plant:f','2,0':'plant:f'}};
 const text=yard.orderMessage(plan,entries,products);
 const lines=text.split('\n');
 assert.equal(lines[0],'გამარჯობა! მინდა შევუკვეთო:');
 assert.equal(lines[1],'ნაძვი, 3 ც., 360 ₾');
 assert.equal(lines[2],'სკამი, 1 ც., ფასი დასაზუსტებელია');
 assert.equal(lines[3],'ჯამი (ცნობილი ფასებით): 360 ₾');
 assert.match(text,/ნაძვი: რიგი 1 \(სვ\. 2, 4\); რიგი 3 \(სვ\. 1\)/);
 assert.ok(!/სკამი:/.test(text));
 assert.ok(yard.orderWhatsAppUrl('ა ბ').startsWith('https://wa.me/995574240286?text=%E1%83%90%20'));
});

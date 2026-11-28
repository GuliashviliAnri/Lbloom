import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
function compile(file,deps={}){const exports={};runInNewContext(ts.transpileModule(readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,{exports,require:n=>deps[n]??{}});return exports;}
const api=compile('../lib/catalog-filter.ts',{'./plant-groups':{categoryGroup:()=>'other',resolvePlantGroup:()=>'all'},'./furniture-categories':{furnitureCategory:()=>'chairs',resolveFurnitureCategory:()=>'all'}});
const plants=[{id:'1',name:'ცისფერი ნაძვი',description:'მარადმწვანე წიწვოვანი ხე.'},{id:'2',name:'აუკუბა',description:'მარადმწვანე ბუჩქი, უყვარს ჩრდილი.'},{id:'3',name:'ამბრის ხე',description:'ფოთოლმცვენი ხე.'}];
const names=search=>[...api.filterPlants(plants,[],{category:'all',search})].map(p=>p.name);
test('popular searches find plants by name first, then by description',()=>{
 assert.deepEqual(names('ნაძვი'),['ცისფერი ნაძვი']);
 assert.deepEqual(names('მარადმწვანე'),['ცისფერი ნაძვი','აუკუბა']);
 assert.deepEqual(names('ჩრდილის მცენარე'),['აუკუბა']);
 assert.deepEqual(names('ხე'),['ამბრის ხე','ცისფერი ნაძვი']);
 assert.equal(names('').length,3);
});

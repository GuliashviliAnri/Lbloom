import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
const exports={};runInNewContext(ts.transpileModule(readFileSync(new URL('../lib/no-dashes.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,{exports,Set,Object,Array});
const {noDashes,rowWithoutDashes}=exports;
const em='\u2014',en='\u2013';
test('dashes become hyphens in ranges, colons in titles and commas in text',()=>{
 assert.equal(noDashes('10:00'+en+'19:00'),'10:00-19:00');
 assert.equal(noDashes('70 '+en+' 80 სმ'),'70-80 სმ');
 assert.equal(noDashes('Lbloom '+em+' საბაღე ცენტრი',true),'Lbloom: საბაღე ცენტრი');
 assert.equal(noDashes('არ წყდება '+em+' იცვლება'),'არ წყდება, იცვლება');
 assert.equal(noDashes('<p>'+em+' ელისო, რა გინდა?</p>'),'<p>ელისო, რა გინდა?</p>');
 assert.equal(noDashes('დარგოს,\u201C '+em+' ამბობს'),'დარგოს,\u201C ამბობს');
 assert.equal(noDashes('ტექსტი'),'ტექსტი');
});
test('database rows are cleaned field by field, titles with a colon',()=>{
 const row=rowWithoutDashes({name:'ა '+em+' ბ',height:'1'+en+'2 მ',variants:[{size:'70'+en+'80 სმ',price:5}],price:5,is_in_stock:true});
 assert.equal(row.name,'ა: ბ');assert.equal(row.height,'1-2 მ');assert.equal(row.variants[0].size,'70-80 სმ');assert.equal(row.price,5);assert.equal(row.is_in_stock,true);
});

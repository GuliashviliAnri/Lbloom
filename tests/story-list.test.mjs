import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
const exports={};runInNewContext(ts.transpileModule(readFileSync(new URL('../lib/story-list.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,{exports,Date,Math,Number});
const list=exports;
const stories=Array.from({length:15},(_,i)=>({id:String(i),slug:'s'+i,title:'t'+i,created_at:new Date(2026,0,i+1).toISOString(),body:''}));
test('the newest story is featured and never repeated in the grid',()=>{
 const {featured,rest}=list.splitStories(stories);
 assert.equal(featured.id,'14');assert.equal(rest.length,14);assert.ok(!rest.some(s=>s.id==='14'));
 assert.equal(list.pageCount(rest),3);assert.equal(list.pageItems(rest,3).map(s=>s.id).join(','),'1,0');
});
test('reading time, first sentences and title quotes',()=>{
 assert.equal(list.readingMinutes('<p>'+'სიტყვა '.repeat(600)+'</p>'),3);
 assert.equal(list.readingMinutes('მოკლე'),1);
 assert.equal(list.leadSentences('<div>პირველი წინადადება. მეორე წინადადება! მესამე.</div>'),'პირველი წინადადება. მეორე წინადადება!');
 assert.equal(list.unquoteTitle('„რატომ არ კმარა მორწყვა?“'),'რატომ არ კმარა მორწყვა?');
 assert.equal(list.unquoteTitle('სახლი "ელბლუმი" ეზოში'),'სახლი "ელბლუმი" ეზოში');
});

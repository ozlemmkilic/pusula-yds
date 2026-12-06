import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLocal, saveLocal, storageKey } from '../src/lib/storage';
import { emptyState, defaultProfile } from '../src/lib/catalog';
import { planDay, completeTask } from '../src/lib/services';
const data=new Map<string,string>();
Object.defineProperty(globalThis,'localStorage',{value:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v)}});
test('real local persistence reload preserves completion and isolates demo/account keys',()=>{const s=emptyState();s.profile=defaultProfile('2027-04-01');const date='2026-12-07';const task=planDay(s,date)[0];const next=completeTask(s,{task,correct:5,wrong:1,minutes:15,understanding:3,at:date});saveLocal('local',next);assert.deepEqual(loadLocal('local'),next);assert.equal(loadLocal('demo').completions.length,0);assert.equal(loadLocal('user-b').profile,null);assert.notEqual(storageKey('local'),storageKey('demo'));});
test('corrupt state is not silently replaced',()=>{data.set(storageKey('bad'),'{broken');assert.throws(()=>loadLocal('bad'));assert.equal(data.get(storageKey('bad')),'{broken');});

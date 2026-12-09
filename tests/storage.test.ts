import { test } from 'node:test';
import { isVocabularyTask } from '../src/lib/vocabulary-rules';
import assert from 'node:assert/strict';
import { loadLocal, saveLocal, storageKey } from '../src/lib/storage';
import { emptyState, defaultProfile } from '../src/lib/catalog';
import { planDay, completeTask, today, addDays } from '../src/lib/services';
const data=new Map<string,string>();
Object.defineProperty(globalThis,'localStorage',{value:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v)}});
test('real local persistence reload preserves completion and isolates demo/account keys',()=>{const s=emptyState();s.profile=defaultProfile('2027-04-01');const date='2026-12-07';const task=((task)=>{const {courseLessonId:_,...rest}=task;return {...rest,id:task.id+':questions'};})(planDay(s,date).find(t=>!isVocabularyTask(t))!);const next=completeTask(s,{task,correct:5,wrong:1,minutes:15,understanding:3,at:date});saveLocal('local',next);assert.deepEqual(loadLocal('local'),next);assert.equal(loadLocal('demo').completions.length,0);assert.equal(loadLocal('user-b').profile,null);assert.notEqual(storageKey('local'),storageKey('demo'));});
test('corrupt state is not silently replaced',()=>{data.set(storageKey('bad'),'{broken');assert.throws(()=>loadLocal('bad'));assert.equal(data.get(storageKey('bad')),'{broken');});

test('legacy same-day vocabulary credit persists in the personal browser record exactly once',()=>{const date=today(),s=emptyState();s.contentVersion=4;s.profile=defaultProfile(addDays(date,100));s.profile.days=[0,1,2,3,4,5,6];s.words=[{id:'legacy-entry',word:'legacy word',meaning:'eski kelime',example:'',stage:1,reviews:2,due:date,learnedAt:date,deckId:'personal'}];saveLocal('legacy-personal',s);const loaded=loadLocal('legacy-personal');assert.equal(loaded.completions.length,1);assert.equal(loaded.completions[0].task.date,date);assert.equal(loaded.completions[0].minutes,0);assert.equal(loaded.words[0].meaning,s.words[0].meaning);assert.equal(loaded.words[0].reviews,2);assert.deepEqual(loadLocal('legacy-personal'),loaded);assert.equal(JSON.parse(data.get(storageKey('legacy-personal'))!).contentVersion,5);});

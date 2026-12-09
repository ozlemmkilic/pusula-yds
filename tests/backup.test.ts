import { test } from 'node:test';
import { isVocabularyTask } from '../src/lib/vocabulary-rules';
import assert from 'node:assert/strict';
import { emptyState, defaultProfile } from '../src/lib/catalog';
import { completeTask, planDay } from '../src/lib/services';
import { parseBackup } from '../src/lib/backup';
test('JSON backup restores real user profile, completed tasks and review state',()=>{let s=emptyState();s.profile={...defaultProfile('2027-04-01'),name:'Backup test',current:40};const task=((task)=>{const {courseLessonId:_,...rest}=task;return {...rest,id:task.id+':questions'};})(planDay(s,'2026-12-07').find(t=>!isVocabularyTask(t))!);s=completeTask(s,{task,correct:4,wrong:1,minutes:10,understanding:3,at:'2026-12-07'});s.words=[{id:'mine',word:'memory',meaning:'hafıza',example:'',origin:'personal',stage:3,reviews:8,due:'2027-01-01'}];assert.deepEqual(parseBackup(JSON.stringify(s)),s);});
test('invalid, demo and unsafe-link backups are rejected',()=>{assert.throws(()=>parseBackup('{invalid'));const s=emptyState();s.demo=true;assert.throws(()=>parseBackup(JSON.stringify(s)));s.demo=false;s.resources=[{id:'x',name:'x',provider:'x',url:'javascript:alert(1)',topicIds:[],level:'x',minutes:5,paid:false,type:'x',verified:null}];assert.throws(()=>parseBackup(JSON.stringify(s)));});
test('backup requires complete typed collections and finite scores',()=>{const s=emptyState();assert.throws(()=>parseBackup(JSON.stringify({...s,words:[{word:'x'}]})));assert.throws(()=>parseBackup(JSON.stringify({...s,profile:{...defaultProfile('2027-04-01'),target:'75'}})));assert.throws(()=>parseBackup('[]'));});

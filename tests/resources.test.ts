import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyState, defaultProfile } from '../src/lib/catalog';
import { planDay, selectResource, recordExam } from '../src/lib/services';
test('owned resource remains available without replacing ordered video course',()=>{const s=emptyState();s.profile=defaultProfile('2027-04-01');s.activeTopicId='tenses';s.preferredResources={grammar:''};s.resources=[{id:'book',name:'My book',provider:'Me',url:'https://example.org',topicIds:['tenses'],level:'B1',minutes:20,units:4,paid:true,type:'Kitap',verified:null,owned:true}];assert.equal(selectResource('tenses',s.resources,s)?.id,'book');assert.notEqual(planDay(s,'2026-12-07').find(t=>t.courseLessonId)?.resourceId,'book');});
test('historical exam result rebuilds current date and never dates tasks backwards',()=>{const s=emptyState();s.profile=defaultProfile('2027-04-01');const next=recordExam(s,{id:'old',name:'old',date:'2026-11-01',minutes:180,full:true,source:'external',rows:[{topicId:'reading',correct:40,wrong:40,blank:0}]},'2026-12-07');assert.ok(next.tasks.every(t=>t.date==='2026-12-07'));});

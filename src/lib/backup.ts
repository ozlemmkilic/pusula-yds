import type { State } from './types';
import { upgradeContent } from './word-decks';
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const text=(v:unknown)=>typeof v==='string'&&v.length<=20000;
const number=(v:unknown,max=1000000):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max;
const integer=(v:unknown,max=1000000)=>number(v,max)&&Number.isInteger(v);
const date=(v:unknown)=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T12:00:00Z'));
const strings=(v:unknown)=>Array.isArray(v)&&v.length<=1000&&v.every(text);
const list=(v:unknown,check:(item:Record<string,unknown>)=>boolean)=>Array.isArray(v)&&v.length<=50000&&v.every(x=>object(x)&&check(x));
const task=(t:Record<string,unknown>)=>text(t.id)&&date(t.date)&&text(t.topicId)&&['learn','practice','review'].includes(String(t.kind))&&text(t.title)&&number(t.minutes,600)&&integer(t.questions,10000)&&text(t.reason)&&(t.resourceId===undefined||text(t.resourceId))&&(t.wordTarget===undefined||integer(t.wordTarget,160)&&Number(t.wordTarget)>0);
function fail():never{throw Error('Bu dosya geçerli bir Pusula yedeği değil. Mevcut verilerin değiştirilmedi.');}
export function parseBackup(raw:string):State{
 if(raw.length>10*1024*1024)throw Error('Yedek dosyası 10 MB sınırını aşıyor.');
 let s:unknown;try{s=JSON.parse(raw);}catch{fail();}
 if(!object(s)||s.version!==1||s.demo!==false)fail();
 const p=s.profile;
 if(p!==null&&(!object(p)||!text(p.name)||!(p.current===null||number(p.current,100))||!number(p.target,100)||!date(p.examDate)||!text(p.level)||!Array.isArray(p.days)||!p.days.every(d=>integer(d,6))||!object(p.minutes)||!Object.values(p.minutes).every(m=>number(m,480))||!strings(p.weak)||!text(p.previous)))fail();
 if(!object(s.mastery)||!Object.values(s.mastery).every(m=>object(m)&&number(m.correct)&&number(m.total)&&m.correct<=m.total&&date(m.lastReview)&&integer(m.stage,4)&&date(m.due)))fail();
 if(!list(s.tasks,task)||!list(s.completions,c=>object(c.task)&&task(c.task)&&integer(c.correct)&&integer(c.wrong)&&number(c.minutes,600)&&number(c.understanding,4)&&date(c.at)))fail();
 if(!list(s.resources,r=>text(r.id)&&text(r.name)&&text(r.provider)&&typeof r.url==='string'&&/^https?:\/\//i.test(r.url)&&strings(r.topicIds)&&text(r.level)&&number(r.minutes,600)&&typeof r.paid==='boolean'&&text(r.type)&&(r.verified===null||date(r.verified))))fail();
 if(!list(s.words,w=>text(w.id)&&text(w.word)&&text(w.meaning)&&text(w.example)&&integer(w.stage,4)&&date(w.due)&&integer(w.reviews)))fail();
 if(!list(s.attempts,a=>text(a.id)&&text(a.name)&&date(a.date)&&number(a.minutes,600)&&typeof a.full==='boolean'&&['external','internal'].includes(String(a.source))&&list(a.rows,r=>text(r.topicId)&&integer(r.correct)&&integer(r.wrong)&&integer(r.blank))))fail();
 if(!list(s.mistakes,m=>['id','topicId','type','prompt','answer','correct','explanation','cause'].every(k=>text(m[k]))&&date(m.date)&&date(m.due)&&integer(m.stage,4)))fail();
 if(s.preferredResources!==undefined&&(!object(s.preferredResources)||!Object.entries(s.preferredResources).every(([key,value])=>['grammar','vocabulary','reading','practice','reference'].includes(key)&&text(value))))fail();
 if(s.vocabularySettings!==undefined&&(!object(s.vocabularySettings)||!integer(s.vocabularySettings.sessionSize,500)||s.vocabularySettings.sessionSize===0))fail();
 if(s.vocabularyTests!==undefined&&!list(s.vocabularyTests,t=>text(t.id)&&date(t.date)&&integer(t.correct)&&integer(t.total)&&Number(t.correct)<=Number(t.total)&&strings(t.wordIds)&&object(t.answers)&&Object.values(t.answers).every(text)&&number(t.minutes,600)))fail();
 if(s.essentialImport!==undefined&&(!object(s.essentialImport)||!text(s.essentialImport.filename)||!integer(s.essentialImport.count,5000)||!date(s.essentialImport.date)))fail();
 if(!(s.words as Record<string,unknown>[]).every(w=>(w.origin===undefined||['personal','catalog'].includes(String(w.origin)))&&(w.addedForTask===undefined||text(w.addedForTask))))fail();
 if(!(s.words as Record<string,unknown>[]).every(w=>['notebookNote','personalExample','essentialMeaning'].every(k=>w[k]===undefined||text(w[k]))&&(w.learnedAt===undefined||date(w.learnedAt))))fail();
 if(s.activeTopicId!==undefined&&!text(s.activeTopicId))fail();
 if(s.studyNotes!==undefined&&!list(s.studyNotes,n=>text(n.id)&&text(n.topicId)&&text(n.title)&&text(n.body)&&typeof n.createdAt==='string'&&Number.isFinite(Date.parse(n.createdAt))&&typeof n.updatedAt==='string'&&Number.isFinite(Date.parse(n.updatedAt))))fail();
 if(s.watchedLessonIds!==undefined&&!strings(s.watchedLessonIds))fail();
 if(s.courseVersion!==undefined&&s.courseVersion!==1)fail();
 return upgradeContent(s as unknown as State);
}

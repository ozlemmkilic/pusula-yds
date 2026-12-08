import type { State, Mastery, Topic, Task, Completion, Attempt, Resource, ResourceRole } from './types';
import { topics, resources } from './catalog';
import { isVocabularyTask, wordTargetForMinutes } from './vocabulary-rules';
export const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const addDays=(date:string,n:number)=>{const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
export const daysBetween=(a:string,b:string)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000);
export const intervals=[1,3,7,14,30];
export function nextReview(stage:number,success:number,date:string){const s=success<.6?0:Math.min(4,stage+1);return {stage:s,due:addDays(date,intervals[success<.6?0:stage])};}
export function masteryScore(m:Mastery|undefined,date:string):number|null { if(!m?.total)return null;const decay=Math.exp(-Math.max(0,daysBetween(m.lastReview,date))/(30+15*m.stage));return Math.round(100*(m.correct/m.total)*decay); }
export function roleForTopic(topicId:string):ResourceRole {const t=topics.find(t=>t.id===topicId);return t?.category==='Grammar'?'grammar':t?.category==='Vocabulary'||topicId==='vocabulary'?'vocabulary':['reading','paragraph','irrelevant'].includes(topicId)?'reading':'practice';}
export function selectResource(topicId:string,custom:Resource[],state?:State):Resource|undefined {
 const role=roleForTopic(topicId),all=[...custom,...resources];
 if(role==='vocabulary')return undefined;
 const own=custom.find(r=>r.owned&&r.topicIds.includes(topicId));if(own)return own;
 const preferred=state?.preferredResources?.[role];const explicit=all.find(r=>r.id===preferred&&r.topicIds.includes(topicId));if(explicit)return explicit;
 const foundation=state?.profile?['A1','A2','Bilmiyorum'].includes(state.profile.level)||(state.profile.current??0)<55:false;
 const choices=resources.filter(r=>r.topicIds.includes(topicId)&&r.verified&&r.access!=='membership'&&r.access!=='unverified');
 return choices.sort((a,b)=>{const rank=(r:Resource)=>(r.role&&r.role!==role?100:0)+(r.foundation===true&&!foundation?50:0)+(r.foundation===true&&foundation?-10:0)+(r.rank??20);return rank(a)-rank(b);})[0];
}
export function priority(topic:Topic,state:State,date:string){
 const p=state.profile!; const m=state.mastery[topic.id]; const score=masteryScore(m,date); const gap=1-(score===null?(p.current??30)/100:score/100);
 const due=m?.total ? Math.min(1,Math.max(0,daysBetween(m.due,date)+3)/7):.3;
 const urgency=Math.min(1,30/Math.max(1,daysBetween(date,p.examDate)));
 const recent=state.completions.filter(c=>c.task.topicId===topic.id&&daysBetween(c.at,date)>=0&&daysBetween(c.at,date)<7).length;
 const speed=m?.secondsPerQuestion?Math.max(0,Math.min(1,(m.secondsPerQuestion-135)/135)):0;
 // Explicit weights are educational assumptions, not observed exam frequencies.
 const targetWeight=p.target>=80?(topic.difficulty/3)*.15:(4-topic.difficulty)/3*.15;
 return .35*topic.importance+.30*gap+.18*due+.10*urgency*gap+targetWeight+(p.weak.includes(topic.id)?.12:0)+.07*speed-.13*recent;
}
export function planDay(state:State,date:string):Task[]{
 const p=state.profile;if(!p||date>p.examDate)return [];
 const weekday=new Date(date+'T12:00:00Z').getUTCDay();
 const done=state.completions.filter(c=>c.task.date===date).map(c=>c.task);
 const capacity=p.days.includes(weekday)?p.minutes[weekday]??0:0;
 let remaining=Math.max(0,capacity-done.reduce((n,t)=>n+t.minutes,0));
 const eligible=topics.filter(t=>t.prerequisites.every(id=>(masteryScore(state.mastery[id],date)??0)>=50));
 const ranked=eligible.sort((a,b)=>priority(b,state,date)-priority(a,state,date)||a.id.localeCompare(b.id));
 // Category rotation prevents a single weak area from consuming the whole day.
 const rotation=['Vocabulary','Grammar','Soru türü'];const candidates:Topic[]=[];
 const wordTopic=ranked.find(t=>isVocabularyTask({topicId:t.id})&&state.mastery[t.id]?.due<=date)??ranked.find(t=>isVocabularyTask({topicId:t.id}));if(wordTopic)candidates.push(wordTopic);
 const due=ranked.filter(t=>state.mastery[t.id]?.due<=date&&!candidates.includes(t)); if(due[0])candidates.push(due[0]);
 for(const cat of rotation){const t=ranked.find(t=>t.category===cat&&!candidates.includes(t));if(t)candidates.push(t);}
 candidates.push(...ranked.filter(t=>!candidates.includes(t)));
 const tasks=[...done];
 for(const t of candidates){
  if(remaining<5||tasks.length>=5)break;
  if(tasks.some(x=>x.topicId===t.id)||isVocabularyTask({topicId:t.id})&&tasks.some(isVocabularyTask))continue;
  const m=state.mastery[t.id];const score=masteryScore(m,date);
  const vocabulary=isVocabularyTask({topicId:t.id});
  const kind:Task['kind']=m?.total&&m.due<=date?'review':score===null||score<50?'learn':'practice';
  const resource=selectResource(t.id,state.resources,state);
  const preferred=kind==='review'?10:resource?.owned?resource.minutes:t.category==='Vocabulary'?15:kind==='learn'?25:20;
  const minutes=Math.min(preferred,remaining);const questions=kind==='learn'?Math.max(3,Math.floor(minutes/4)):Math.max(2,Math.floor(minutes/2));
  const reason=`Öncelik ${priority(t,state,date).toFixed(2)} · ${score===null?'Henüz ölçüm yok':`Ölçülen hâkimiyet %${score}`} · ${kind==='review'?'Tekrar zamanı geldi':`Eğitsel önem ${Math.round(t.importance*100)}/100`} · ${questions} soruyla kontrol et.`;
  const unit=resource?.owned?state.completions.filter(c=>c.task.resourceId===resource.id).length%(resource.units||1)+1:0;
  const title=vocabulary?'Kelime çalışması':kind==='review'?`${t.name} · aktif tekrar`:kind==='learn'?`${t.name} · öğren ve uygula`:`${t.name} · hedefli pratik`;
  tasks.push({id:`${date}:${t.id}:${kind}`,date,topicId:t.id,kind,title:unit?`${title} · bölüm ${unit}/${resource?.units||1}`:title,minutes,questions:vocabulary?0:questions,reason:vocabulary?`Günlük çalışma süren ${capacity} dakika. Her 3 dakika için 1 yeni kelime: ${wordTargetForMinutes(capacity)} kelimeyi anlamlarıyla ekleyerek tamamla.`:reason,...(resource?{resourceId:resource.id}:{}),...(vocabulary?{wordTarget:wordTargetForMinutes(capacity)}:{})});remaining-=minutes;
  if(tasks.length>=5)break;
 }
 return tasks;
}
export const replan=(s:State,date:string):State=>({...s,tasks:[...s.tasks.filter(t=>t.date<date),...planDay(s,date)]});
// One-time transition credit for vocabulary already learned in the older flow.
// Keep every word unchanged and do not invent question results or study time.
export function creditLegacyVocabularyWork(s:State,date:string,previousContentVersion:number):State{
 if(previousContentVersion>=5||s.demo||s.completions.some(c=>c.task.date===date&&isVocabularyTask(c.task)))return s;
 const prior=s.words.filter(w=>w.learnedAt===date&&!w.addedForTask&&w.word.trim()&&w.meaning.trim());
 if(!prior.length)return s;
 const task=planDay(s,date).find(isVocabularyTask);if(!task)return s;
 return replan({...s,completions:[...s.completions,{task:{...task,reason:`Önceki akışta bugün kaydedilen ${prior.length} kelime için bir defalık tamamlama.`},correct:0,wrong:0,minutes:0,understanding:3,at:date}]},date);
}
export function recordPerformance(s:State,topicId:string,correct:number,total:number,minutes:number,date:string):State{
 if(!total)return s;const prev=s.mastery[topicId];const ratio=correct/total;
 // Recent observations outweigh old ones without implying statistical calibration.
 const retained=Math.min(prev?.total??0,20);const oldCorrect=(prev?.total?prev.correct/prev.total:0)*retained;
 const revision=nextReview(prev?.stage??0,ratio,date);
 const latest=prev&&prev.lastReview>date?{lastReview:prev.lastReview,stage:prev.stage,due:prev.due}:{lastReview:date,...revision};
 return {...s,mastery:{...s.mastery,[topicId]:{correct:oldCorrect+correct,total:retained+total,...latest,secondsPerQuestion:minutes*60/total}}};
}
export function completeTask(s:State,c:Completion):State{
 if(s.completions.some(x=>x.task.id===c.task.id))return s;
 if(isVocabularyTask(c.task)){const target=s.tasks.find(t=>t.id===c.task.id)?.wordTarget??c.task.wordTarget;if(!target||s.words.filter(w=>w.origin==='personal'&&w.addedForTask===c.task.id&&w.word.trim()&&w.meaning.trim()).length<target)throw Error('Kelime görevini gerekli yeni kelimeleri anlamlarıyla ekleyerek tamamla.');if(c.correct||c.wrong)throw Error('Kelime eklemek soru başarısı olarak kaydedilemez.');}
 if(![c.correct,c.wrong,c.minutes].every(Number.isFinite)||c.correct<0||c.wrong<0||!Number.isInteger(c.correct)||!Number.isInteger(c.wrong)||c.minutes<=0)throw Error('Geçerli soru sayısı ve süre girin.');
 const date=c.at;let next=recordPerformance(s,c.task.topicId,c.correct,c.correct+c.wrong,c.minutes,date);
 next={...next,completions:[...next.completions,c]};return replan(next,date);
}
export const examScore=(a:Attempt)=>{const total=a.rows.reduce((n,r)=>n+r.correct+r.wrong+r.blank,0);return total?Math.round(10000*a.rows.reduce((n,r)=>n+r.correct,0)/total)/100:null;};
export function recordExam(s:State,a:Attempt,planDate=a.date):State{if(s.attempts.some(x=>x.id===a.id))return s;let next=s;for(const r of a.rows){next=recordPerformance(next,r.topicId,r.correct,r.correct+r.wrong+r.blank,a.minutes*(r.correct+r.wrong+r.blank)/Math.max(1,a.rows.reduce((n,r)=>n+r.correct+r.wrong+r.blank,0)),a.date);}return replan({...next,attempts:[...next.attempts,a]},planDate);}
export function weeklyReport(s:State,date:string){const from=addDays(date,-6);const cs=s.completions.filter(c=>c.at>=from&&c.at<=date);const planned=s.tasks.filter(t=>t.date>=from&&t.date<=date);const total=cs.reduce((n,c)=>n+c.correct+c.wrong,0);const rate=planned.length?Math.round(cs.length/planned.length*100):0;const weak=topics.filter(t=>s.mastery[t.id]?.total).sort((a,b)=>(masteryScore(s.mastery[a.id],date)??0)-(masteryScore(s.mastery[b.id],date)??0));const improved=topics.filter(t=>{const previous=s.completions.filter(c=>c.task.topicId===t.id&&c.at>=addDays(date,-13)&&c.at<from);const current=cs.filter(c=>c.task.topicId===t.id);const ratio=(rows:typeof cs)=>{const total=rows.reduce((n,c)=>n+c.correct+c.wrong,0);return total?rows.reduce((n,c)=>n+c.correct,0)/total:null;};const before=ratio(previous),after=ratio(current);return before!==null&&after!==null&&after>before;}).map(t=>t.id);return {improved,minutes:cs.reduce((n,c)=>n+c.minutes,0),total,rate,correct:cs.reduce((n,c)=>n+c.correct,0),learned:[...new Set(cs.map(c=>c.task.topicId))],weak:weak.slice(0,3),focus:planDay(s,addDays(date,1)).map(t=>t.topicId),message:cs.length?'Her sonuç bir sonraki adımı daha iyi seçmemizi sağlıyor.':'Yeni bir başlangıç için küçük bir çalışma yeterli. Planın hazır.'};}

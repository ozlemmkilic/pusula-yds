import type { State, Mastery, Topic, Task, Completion, Attempt, Resource, ResourceRole } from './types';
import { topics, resources } from './catalog';
import { nextCourseLesson, markLessonWatched, COURSE_RESOURCE_ID } from './yds-course';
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
 if(role==='grammar'&&state?.preferredResources?.grammar===COURSE_RESOURCE_ID)return resources.find(r=>r.id===COURSE_RESOURCE_ID);
 const own=custom.find(r=>r.owned&&r.topicIds.includes(topicId));if(own)return own;
 const preferred=state?.preferredResources?.[role]??(role==='grammar'?COURSE_RESOURCE_ID:undefined);const explicit=all.find(r=>r.id===preferred&&r.topicIds.includes(topicId));if(explicit)return explicit;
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
export function grammarFocus(state:State,_date:string):Topic|undefined{
 const lesson=nextCourseLesson(state);return lesson?topics.find(t=>t.id===lesson.topicId):undefined;
}
// Lesson order is chosen by watched videos; review/topic selections cannot move it.
export function startStudyTopic(s:State,_topicId:string,_date:string,_kind:Task['kind']='learn'):State{return s;}
export function completeCourseLesson(s:State,task:Task,date:string,minutes=0):State{
 if(s.completions.some(c=>c.task.id===task.id))return s;
 const lesson=nextCourseLesson(s),current=s.tasks.find(t=>t.id===task.id&&t.date===date&&t.courseLessonId===lesson?.id);
 if(!lesson||!current||task.courseLessonId!==lesson.id)throw Error('Güncel sıradaki video görevini günlük planından aç.');
 if(!Number.isFinite(minutes)||minutes<0||minutes>600)throw Error('Geçerli bir süre gir.');
 const next=markLessonWatched(s,lesson.id,true);
 return replan({...next,completions:[...next.completions,{task:current,correct:0,wrong:0,minutes,understanding:3,at:date}]},date);
}
export function planDay(state:State,date:string):Task[]{
 const p=state.profile;if(!p||date>p.examDate)return [];
 const weekday=new Date(date+'T12:00:00Z').getUTCDay(),capacity=p.days.includes(weekday)?p.minutes[weekday]??0:0;
 const tasks=state.completions.filter(c=>c.task.date===date).map(c=>c.task);
 let remaining=Math.max(0,capacity-tasks.reduce((n,t)=>n+t.minutes,0));
 const eligible=topics.filter(t=>t.prerequisites.every(id=>(masteryScore(state.mastery[id],date)??0)>=50));
 const ranked=[...eligible].sort((a,b)=>priority(b,state,date)-priority(a,state,date)||a.id.localeCompare(b.id));
 function append(topic:Topic,kind:Task['kind'],preferred:number,reason:string){
  if(remaining<5||tasks.some(t=>t.topicId===topic.id))return;
  const vocabulary=isVocabularyTask({topicId:topic.id}),resource=vocabulary?undefined:selectResource(topic.id,state.resources,state);
  const minutes=Math.min(preferred,remaining),questions=vocabulary?0:kind==='learn'?Math.max(3,Math.floor(minutes/4)):Math.max(2,Math.floor(minutes/2));
  const unit=resource?.owned?state.completions.filter(c=>c.task.resourceId===resource.id&&c.task.kind==='learn').length%(resource.units||1)+1:0;
  const title=vocabulary?'Kelime çalışması':`${topic.name} · ${kind==='learn'?'konuya devam':kind==='review'?'kısa tekrar':'soru pratiği'}`;
  tasks.push({id:`${date}:${topic.id}:${kind}`,date,topicId:topic.id,kind,title:unit?`${title} · bölüm ${unit}/${resource?.units||1}`:title,minutes,questions,reason,...(resource?{resourceId:resource.id}:{}),...(vocabulary?{wordTarget:wordTargetForMinutes(capacity)}:{})});remaining-=minutes;
 }
 if(!tasks.some(isVocabularyTask))append(topics.find(t=>t.id==='academic')!,'learn',Math.min(15,Math.max(5,Math.floor(capacity/3))),`Günlük çalışma süren ${capacity} dakika. Her 3 dakika için 1 yeni kelime: ${wordTargetForMinutes(capacity)} kelimeyi anlamlarıyla ekleyerek tamamla.`);
 const lesson=nextCourseLesson(state),focus=grammarFocus(state,date);
 if(lesson&&remaining>=5){
  const prior=tasks.filter(t=>t.courseLessonId===lesson.id).length;
  const minutes=Math.min(remaining,capacity>=60?40:25);
  tasks.push({id:`${date}:video:${lesson.id}:${prior}`,date,topicId:lesson.topicId,kind:'learn',title:`Ders ${lesson.order}/41 · ${lesson.title}`,minutes,questions:0,resourceId:COURSE_RESOURCE_ID,courseLessonId:lesson.id,reason:'Oynatma listesindeki ilk tamamlanmamış video. Dersi tamamlayınca listedeki sıradaki video açılır; konu puanı veya soru sonucu ilerlemeyi durdurmaz.'});remaining-=minutes;
 }
 const review=ranked.find(t=>!isVocabularyTask({topicId:t.id})&&t.id!==focus?.id&&state.mastery[t.id]?.total&&state.mastery[t.id].due<=date&&!tasks.some(x=>x.topicId===t.id));
 if(review&&remaining>=10)append(review,'review',10,'Önceden çalıştığın konu için kısa tekrar. Ana konunun yerine yeni konu açılmaz.');
 if(capacity>=60&&remaining>=15){const practice=ranked.find(t=>t.category==='Soru türü'&&!isVocabularyTask({topicId:t.id})&&!tasks.some(x=>x.topicId===t.id));if(practice)append(practice,'practice',25,'Ana konu ve tekrarın ardından, kalan sürede tek bir soru türünde pratik.');}
 return tasks;
}
export function calendarProjection(s:State,start:string,count:number,currentDate:string):Task[][]{
 let shadow={...s,mastery:{...s.mastery}};
 return Array.from({length:count},(_,i)=>{const date=addDays(start,i),tasks=date<currentDate?s.tasks.filter(t=>t.date===date):planDay(shadow,date);
  if(date>=currentDate)for(const t of tasks.filter(t=>t.kind==='review')){const m=shadow.mastery[t.topicId];if(m)shadow={...shadow,mastery:{...shadow.mastery,[t.topicId]:{...m,due:addDays(date,3)}}};}
  return tasks;
 });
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
 if(c.task.courseLessonId){if(c.correct||c.wrong)throw Error('Video tamamlamak soru sonucu olarak kaydedilemez.');return completeCourseLesson(s,c.task,c.at,c.minutes);}
 if(isVocabularyTask(c.task)){const target=s.tasks.find(t=>t.id===c.task.id)?.wordTarget??c.task.wordTarget;if(!target||s.words.filter(w=>w.origin==='personal'&&w.addedForTask===c.task.id&&w.word.trim()&&w.meaning.trim()).length<target)throw Error('Kelime görevini gerekli yeni kelimeleri anlamlarıyla ekleyerek tamamla.');if(c.correct||c.wrong)throw Error('Kelime eklemek soru başarısı olarak kaydedilemez.');}
 if(![c.correct,c.wrong,c.minutes].every(Number.isFinite)||c.correct<0||c.wrong<0||!Number.isInteger(c.correct)||!Number.isInteger(c.wrong)||c.minutes<=0)throw Error('Geçerli soru sayısı ve süre girin.');
 const date=c.at;let next=recordPerformance(s,c.task.topicId,c.correct,c.correct+c.wrong,c.minutes,date);
 next={...next,completions:[...next.completions,c]};return replan(next,date);
}
export const examScore=(a:Attempt)=>{const total=a.rows.reduce((n,r)=>n+r.correct+r.wrong+r.blank,0);return total?Math.round(10000*a.rows.reduce((n,r)=>n+r.correct,0)/total)/100:null;};
export function recordExam(s:State,a:Attempt,planDate=a.date):State{if(s.attempts.some(x=>x.id===a.id))return s;let next=s;for(const r of a.rows){next=recordPerformance(next,r.topicId,r.correct,r.correct+r.wrong+r.blank,a.minutes*(r.correct+r.wrong+r.blank)/Math.max(1,a.rows.reduce((n,r)=>n+r.correct+r.wrong+r.blank,0)),a.date);}return replan({...next,attempts:[...next.attempts,a]},planDate);}
export function weeklyReport(s:State,date:string){const from=addDays(date,-6);const cs=s.completions.filter(c=>c.at>=from&&c.at<=date);const planned=s.tasks.filter(t=>t.date>=from&&t.date<=date);const total=cs.reduce((n,c)=>n+c.correct+c.wrong,0);const rate=planned.length?Math.round(cs.length/planned.length*100):0;const weak=topics.filter(t=>s.mastery[t.id]?.total).sort((a,b)=>(masteryScore(s.mastery[a.id],date)??0)-(masteryScore(s.mastery[b.id],date)??0));const improved=topics.filter(t=>{const previous=s.completions.filter(c=>c.task.topicId===t.id&&c.at>=addDays(date,-13)&&c.at<from);const current=cs.filter(c=>c.task.topicId===t.id);const ratio=(rows:typeof cs)=>{const total=rows.reduce((n,c)=>n+c.correct+c.wrong,0);return total?rows.reduce((n,c)=>n+c.correct,0)/total:null;};const before=ratio(previous),after=ratio(current);return before!==null&&after!==null&&after>before;}).map(t=>t.id);return {improved,minutes:cs.reduce((n,c)=>n+c.minutes,0),total,rate,correct:cs.reduce((n,c)=>n+c.correct,0),learned:[...new Set(cs.map(c=>c.task.topicId))],weak:weak.slice(0,3),focus:planDay(s,addDays(date,1)).map(t=>t.topicId),message:cs.length?'Her sonuç bir sonraki adımı daha iyi seçmemizi sağlıyor.':'Yeni bir başlangıç için küçük bir çalışma yeterli. Planın hazır.'};}

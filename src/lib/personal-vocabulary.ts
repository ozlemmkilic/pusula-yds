import type { State, Task, Word } from './types';
import { wordKey } from './word-decks';
import { completeTask, nextReview, replan } from './services';
import { isVocabularyTask } from './vocabulary-rules';
export interface WordEntry {word:string;meaning:string}
export const personalWords=(s:State)=>s.words.filter(w=>w.origin==='personal');
export function validateWordEntries(s:State,entries:WordEntry[],target:number):string{
 const filled=entries.filter(e=>e.word.trim()||e.meaning.trim());
 if(filled.some(e=>!e.word.trim()||!e.meaning.trim()))return 'Her kelimenin Türkçe anlamını da doldur.';
 if(filled.some(e=>e.word.trim().length>100||e.meaning.trim().length>1000))return 'Kelime en fazla 100, anlam en fazla 1000 karakter olabilir.';
 const keys=filled.map(e=>wordKey(e.word));
 if(new Set(keys).size!==keys.length)return 'Aynı kelimeyi birden fazla kez ekleyemezsin.';
 const existing=new Set(personalWords(s).map(w=>wordKey(w.word)));
 if(keys.some(k=>existing.has(k)))return 'Bu kelimelerden biri atölyende zaten var. Yeni bir kelime gir.';
 if(filled.length<target)return `Görevi tamamlamak için ${target} farklı kelimeyi anlamlarıyla ekle.`;
 return '';
}
export const vocabularyProgress=(s:State,task:Task)=>s.words.filter(w=>w.origin==='personal'&&w.addedForTask===task.id&&w.learnedAt===task.date).length;
export function addPersonalWords(s:State,entries:WordEntry[],date:string):State{
 const error=validateWordEntries(s,entries,1);if(error)throw Error(error);
 const planned=replan(s,date),task=planned.tasks.find(t=>t.date===date&&isVocabularyTask(t)&&!planned.completions.some(c=>c.task.id===t.id));
 const words=[...planned.words];
 for(const e of entries.filter(e=>e.word.trim())){
  const key=wordKey(e.word),index=words.findIndex(w=>wordKey(w.word)===key),old=words[index];
  const word:Word={...old,id:old?.id??`personal:${key}`,word:e.word.trim(),meaning:e.meaning.trim(),example:old?.example??'',stage:0,reviews:0,due:date,origin:'personal',learnedAt:date,...(task?{addedForTask:task.id}:{})};
  if(index>=0)words[index]=word;else words.push(word);
 }
 const next={...planned,words};
 if(task?.wordTarget&&vocabularyProgress(next,task)>=task.wordTarget)return completeTask(next,{task,correct:0,wrong:0,minutes:task.minutes,understanding:3,at:date});
 return next;
}
export function completeVocabularyTask(s:State,task:Task,entries:WordEntry[],date:string):State{
 if(s.completions.some(c=>c.task.id===task.id))return s;
 const current=s.tasks.find(t=>t.id===task.id&&t.date===date);
 if(!current||!isVocabularyTask(current)||!current.wordTarget)throw Error('Güncel kelime görevini çalışma planından aç.');
 if(vocabularyProgress(s,current)>=current.wordTarget)return completeTask(s,{task:current,correct:0,wrong:0,minutes:current.minutes,understanding:3,at:date});
 const error=validateWordEntries(s,entries,current.wordTarget-vocabularyProgress(s,current));if(error)throw Error(error);
 return addPersonalWords(s,entries,date);
}
export function reviewPersonalWord(s:State,id:string,remembered:boolean,date:string):State{
 const w=personalWords(s).find(w=>w.id===id);if(!w)throw Error('Kişisel kelime bulunamadı.');
 return {...s,words:s.words.map(w=>w.id===id?{...w,...nextReview(w.stage,remembered?1:0,date),reviews:w.reviews+1,lastReviewedAt:date}:w)};
}

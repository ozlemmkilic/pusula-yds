import type { State, Task, Word } from './types';
import { nextReview, recordPerformance, completeTask } from './services';
import { wordKey } from './word-decks';
export const ESSENTIAL_SOURCE='akin-essential';
export const ESSENTIAL_URL='https://yds.net/storage/2022/04/08/yds-en-cok-cikan-kelime-listesi.pdf';
export type WordMode='learn'|'exam'|'notebook';
export const vocabularyTopicIds=['academic','verbs','adjectives','adverbs','phrasal','collocations','synonyms','context','vocabulary'];
export const isVocabularyTask=(task:Task)=>vocabularyTopicIds.includes(task.topicId);
export const taskDestination=(task:Task)=>isVocabularyTask(task)?`words/${task.kind==='practice'?'exam':'learn'}`:null;
export const parseWordRoute=(hash:string):WordMode|null=>hash.replace(/^#/,'')==='words/exam'?'exam':hash.replace(/^#/,'')==='words/notebook'?'notebook':['words','words/learn'].includes(hash.replace(/^#/,''))?'learn':null;
export const sessionSize=(n:number)=>Number.isInteger(n)&&n>=1&&n<=500?n:20;
export const hasLearned=(w:Word)=>!!w.learnedAt||w.reviews>0;
export function essentialWords(s:State):Word[]{return s.words.filter(w=>w.sourceIds?.includes(ESSENTIAL_SOURCE)).map(w=>({...w,meaning:w.essentialMeaning??w.meaning})).sort((a,b)=>(a.essentialOrder??100000)-(b.essentialOrder??100000));}
export function learningBatch(s:State,count:number){return essentialWords(s).filter(w=>!hasLearned(w)).slice(0,sessionSize(count));}
export function examBatch(s:State,count:number,date:string){return essentialWords(s).filter(hasLearned).sort((a,b)=>Number(b.due<=date)-Number(a.due<=date)||a.due.localeCompare(b.due)).slice(0,sessionSize(count));}
export function markLearned(s:State,id:string,date:string):State{return {...s,words:s.words.map(w=>w.id===id?{...w,learnedAt:w.learnedAt??date}:w)};}
export const notebookWords=(s:State)=>s.words.filter(w=>hasLearned(w)||!!w.notebookNote||!!w.personalExample);
export function addNotebookWord(s:State,entry:{word:string;meaning:string;note:string;example:string},date:string,id:string):State{
 if(!entry.word.trim()||!entry.meaning.trim())throw Error('Kelime ve anlam alanlarını doldur.');
 const key=wordKey(entry.word),old=s.words.find(w=>wordKey(w.word)===key);
 if(old)return {...s,words:s.words.map(w=>w.id===old.id?{...w,learnedAt:w.learnedAt??date,notebookNote:entry.note,personalExample:entry.example}:w)};
 return {...s,words:[...s.words,{id,word:entry.word.trim(),meaning:entry.meaning.trim(),example:'',deckId:'personal',stage:0,due:date,reviews:0,learnedAt:date,notebookNote:entry.note,personalExample:entry.example}]};
}
const normalize=(s:string)=>s.toLocaleLowerCase('tr-TR').replace(/\([^)]*\)/g,'').replace(/[.!?]/g,'').trim().replace(/\s+/g,' ');
const meanings=(s:string)=>s.split(/[,;/]/).map(normalize).filter(Boolean);
export function examOptions(word:Word,pool:Word[]){const target=meanings(word.meaning);const options=[word,...pool.filter(w=>w.id!==word.id&&!meanings(w.meaning).some(m=>target.includes(m)))];const unique=options.filter((w,i,all)=>all.findIndex(x=>normalize(x.meaning)===normalize(w.meaning))===i).slice(0,4);return unique.sort((a,b)=>wordKey(a.meaning).localeCompare(wordKey(b.meaning),'tr'));}
export function recordVocabularyExam(s:State,ids:string[],answers:Record<string,string>,date:string,minutes:number,id:string,task?:Task):State{
 if(s.vocabularyTests?.some(t=>t.id===id))return s;
 const words=essentialWords(s).filter(w=>ids.includes(w.id)&&hasLearned(w));
 if(words.length!==new Set(ids).size||words.length===0||!Number.isFinite(minutes)||minutes<=0)throw Error('Sınavda yalnızca öğrendiğin Akın Dil kelimelerini kullanabilirsin.');
 const correct=words.filter(w=>answers[w.id]===w.id).length;
 let next:State={...s,words:s.words.map(w=>ids.includes(w.id)?{...w,...nextReview(w.stage,answers[w.id]===w.id?1:0,date),reviews:w.reviews+1,lastReviewedAt:date}:w),vocabularyTests:[...(s.vocabularyTests??[]),{id,date,correct,total:words.length,wordIds:words.map(w=>w.id),answers,minutes}]};
 if(task)return finishVocabularyTask(next,task,date,minutes,{correct,total:words.length});
 return recordPerformance(next,'academic',correct,words.length,minutes,date);
}
export function finishVocabularyTask(s:State,task:Task,date:string,minutes:number,result?:{correct:number;total:number}){return completeTask(s,{task,correct:result?.correct??0,wrong:result?result.total-result.correct:0,minutes:Math.max(1,minutes),understanding:3,at:date});}

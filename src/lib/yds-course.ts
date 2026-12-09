import type { State } from './types';
export const COURSE_PLAYLIST_ID='PL5kIOunpmSBN3fugrLNgAV_OVZSs4ogZu';
export const COURSE_URL=`https://www.youtube.com/playlist?list=${COURSE_PLAYLIST_ID}`;
export const COURSE_RESOURCE_ID='murat-2026-playlist';
export const COURSE_CHECKED='2026-12-09';
export const courseModules=[
 {topicId:'pronouns',name:'Pronouns · Zamirler',start:1,end:3},
 {topicId:'tenses',name:'Tenses · Zamanlar',start:4,end:12},
 {topicId:'modals',name:'Modals · Kipler',start:13,end:16},
 {topicId:'passive',name:'Passive Voice · Edilgen yapı',start:17,end:19},
 {topicId:'conditionals',name:'Conditionals & Wish Clauses',start:20,end:24},
 {topicId:'adjective-adverb-grammar',name:'Adjectives & Adverbs · Sıfat ve zarf yapıları',start:25,end:27},
 {topicId:'relative',name:'Relative Clauses',start:28,end:30},
 {topicId:'conjunctions',name:'Adverbial Clauses · Bağlaçlar',start:31,end:35},
 {topicId:'noun',name:'Noun Clauses',start:36,end:37},
 {topicId:'quantifiers',name:'Quantifiers · Miktar belirleyiciler',start:38,end:39},
 {topicId:'gerunds',name:'Gerunds & Infinitives',start:40,end:41}
];
const rows=[
 ['xGtwr1CNuoA','Pronouns in English · Part 1'],['75k5RxTsGjI','Pronouns in English · Part 2'],['OdbMul-E8V4','Pronouns · Test'],
 ['WRxSfRRmOGg','Tenses in English'],['BlilX18iPiQ','Simple Past & Past Continuous'],['QD0B-Ns3bZY','Simple Future & Future Continuous'],['dGXw6IexzRM','Simple ve Continuous tekrarı'],['JmEV7ocAjk4','Present Perfect & Present Perfect Continuous'],['PXVA-zbv88U','Past Perfect & Past Perfect Continuous'],['gKUpShzCHMg','Future Perfect & Future Perfect Continuous'],['AjiwJMVDsy4','Tense’ler neden bilinmeli?'],['TqMp670UBs0','Check Your Tenses · Test 1'],
 ['a8e9UKC4-sI','Modals'],['wLPOR-WhxZM','Modals · Part 2'],['R9FibuGUQCM','Perfect Modals'],['0rr-j1dBzyM','Boost Your Modals · Test'],
 ['p0ED_Crh7BM','Passive Voice'],['Zzg5oE0C6_4','Passive Reduction'],['BcYfWglgfNs','Boost Your Passive Voice · Test 1'],
 ['hCLBSnaIsqw','Conditionals in English'],['TqEZDX7cRU0','Omitting If in Conditionals'],['x3vvmYBbslE','Other Conditionals'],['SRWtWuWdSG8','Wish Clauses'],['bOrhr8yZuCY','Boost Your Conditionals · Test 1'],
 ['PP1yzIK0Bi4','Adjectives and Adverbs · Ders 25'],['pYgaN1Y-yVM','Adjectives and Adverbs · Ders 26'],['HYjRCEHYGUo','Boost Your Adjectives & Adverbs · Test 1'],
 ['9bhK5Z3QrwY','Relative Clauses'],['BgLVObgKjoo','Relative Clause Reduction'],['wKKnNeM_Y8k','Boost Your Relative Clauses · Test 1'],
 ['cWCosTDItxE','Adverbial Clauses · Bağlaçlar'],['4mdBKeGy4DA','Adverbial Clauses · Part 2'],['mQbpwlUEF7g','Adverbial Clauses · Part 3'],['7S7IliCFceo','Adverbial Clauses · Part 4'],['MGRUEJRmJko','Boost Your Conjunctions · Test 1'],
 ['zuJl2xsOO1Y','Noun Clauses 1'],['14L7yYH-NY4','Boost Your Noun Clauses · Test 1'],['aw8mQqvOnYE','Quantifiers'],['c5L8U0gqGk8','Boost Your Quantifiers · Test 1'],['SyZteqBAb9M','Gerunds and Infinitives'],['2ldhlOMI3-M','Boost Your Gerunds & Infinitives · Test 1']
];
export const courseLessons=rows.map(([id,title],i)=>({id,title,order:i+1,topicId:courseModules.find(m=>i+1>=m.start&&i+1<=m.end)!.topicId,url:`https://www.youtube.com/watch?v=${id}&list=${COURSE_PLAYLIST_ID}&index=${i+1}`,test:/test/i.test(title)}));
export const courseGrammarOrder=courseModules.map(m=>m.topicId);
export function lessonsForTopic(topicId:string){return courseLessons.filter(v=>v.topicId===(topicId==='adverbial'?'conjunctions':topicId));}
export function nextTopicLesson(s:State,topicId:string){const lessons=lessonsForTopic(topicId);return lessons.find(v=>!s.watchedLessonIds?.includes(v.id));}
export const nextCourseLesson=(s:State)=>courseLessons.find(v=>!s.watchedLessonIds?.includes(v.id));
export function markLessonWatched(s:State,id:string,watched:boolean):State{
 if(!courseLessons.some(v=>v.id===id))throw Error('Ders bulunamadı.');
 const ids=new Set(s.watchedLessonIds??[]);if(watched)ids.add(id);else ids.delete(id);
 return {...s,watchedLessonIds:[...ids]};
}

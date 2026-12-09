import type { Topic, Resource, Word, State, Profile } from './types';
import { curatedResources } from './curated-resources';
import { mergeWordCatalog } from './word-decks';
import { COURSE_URL, COURSE_RESOURCE_ID, COURSE_CHECKED, courseGrammarOrder } from './yds-course';
export const VERIFIED = '2026-12-05';
export const BOOKLET = 'https://dokuman.osym.gov.tr/pdfdokuman/2025/YDS-INGILIZCE/yds_ing_kitapcik05072025.pdf';
export const GUIDE = 'https://dokuman.osym.gov.tr/pdfdokuman/2026/YDS-1/kilavuz_yd1d18022026.pdf';
const grammar = [
 ['tenses','Tenses','Present,Past,Future,Perfect','',1,180,0.8],
 ['modals','Modals','Ability,Obligation,Deduction','tenses',2,120,0.7],
 ['passive','Passive Voice','Passive tenses,Impersonal passive','tenses',2,120,0.7],
 ['gerunds','Gerunds & Infinitives','Verb patterns,Infinitive of purpose','tenses',2,100,0.6],
 ['relative','Relative Clauses','Defining,Non-defining,Reduction','tenses,pronouns',3,150,0.8],
 ['noun','Noun Clauses','That clauses,Wh- clauses,Reported speech','tenses',3,140,0.7],
 ['adverbial','Adverbial Clauses','Time,Reason,Contrast','conjunctions',3,140,0.8],
 ['conditionals','Conditionals','Zero,First,Second,Third,Mixed','tenses,modals',3,140,0.7],
 ['conjunctions','Conjunctions','Contrast,Cause & effect,Addition','tenses',2,150,0.9],
 ['prepositions','Prepositions','Time,Place,Dependent prepositions','',1,90,0.6],
 ['quantifiers','Quantifiers','Much & many,Few & little,Some & any','',1,80,0.5],
 ['pronouns','Pronouns','Subject,Object,Relative pronouns','',1,60,0.5],
 ['comparatives','Comparatives','Comparison,Superlatives,Parallel structures','',2,90,0.6],
 ['adjective-adverb-grammar','Adjectives & Adverbs','Adjective positions,Adverb forms,Comparison','tenses',2,120,0.7],
 ['sentence','Sentence Structure','Subject & verb,Articles,Word order','',1,90,0.8]
] as const;
const vocab = [ ['academic','Akademik kelimeler','Research,Education,Environment'],['verbs','Fiiller','Meaning,Verb patterns'],['adjectives','Sıfatlar','Word formation,Descriptions'],['adverbs','Zarflar','Degree,Frequency'],['phrasal','Phrasal verbs','Separable,Inseparable'],['collocations','Collocations','Verb + noun,Adjective + noun'],['synonyms','Eş anlamlı kelimeler','Paraphrasing,Context'],['context','Bağlamda kelime','Inference,Word families'] ];
export const distribution = [ ['vocabulary','Kelime soruları',6,'1–6'], ['grammar','Dil bilgisi soruları',10,'7–16'],['cloze','Cloze test',10,'17–26'],['completion','Cümle tamamlama',10,'27–36'],['en-tr','İngilizce–Türkçe çeviri',3,'37–39'],['tr-en','Türkçe–İngilizce çeviri',3,'40–42'],['reading','Paragraf soruları',20,'43–62'],['dialogue','Diyalog tamamlama',5,'63–67'],['restatement','Anlamca en yakın cümle',4,'68–71'],['paragraph','Paragraf tamamlama',4,'72–75'],['irrelevant','Anlam bütünlüğünü bozan cümle',5,'76–80'] ] as const;
export const topics: Topic[] = [
 ...grammar.map(([id,name,subs,pre,difficulty,minutes,importance])=>({id,name,category:'Grammar' as const,subtopics:subs.split(','),prerequisites:pre?pre.split(','):[],difficulty,minutes,importance,questionTypes:['grammar','cloze','completion'],frequency:null,source:GUIDE,verified:VERIFIED})),
 ...vocab.map(([id,name,subs])=>({id,name,category:'Vocabulary' as const,subtopics:subs.split(','),prerequisites:[],difficulty:2,minutes:120,importance:0.85,questionTypes:['vocabulary','reading'],frequency:null,source:GUIDE,verified:VERIFIED})),
 ...distribution.map(([id,name,n])=>({id,name,category:'Soru türü' as const,subtopics:['Strateji','Süreli uygulama','Hata analizi'],prerequisites:id==='cloze'?['tenses']:[],difficulty:3,minutes:180,importance:Math.max(.4,n/20),questionTypes:[id],frequency:n,source:BOOKLET,verified:VERIFIED}))
];
export const topicName = (id:string)=> topics.find(t=>t.id===id)?.name ?? id;
export const resources: Resource[] = [
 ...curatedResources,
 {id:COURSE_RESOURCE_ID,name:'2026 YDS · Murat Gültekin · 41 derslik konu anlatımı',provider:'Benim Hocam / Murat Gültekin',url:COURSE_URL,topicIds:[...courseGrammarOrder,'adverbial'],level:'YDS',minutes:25,paid:false,type:'YouTube oynatma listesi',verified:COURSE_CHECKED,role:'grammar',rank:0,access:'open',note:'Kullanıcının seçtiği ana konu anlatım serisi. Başlıklar ve 41 dersin sırası kontrol edildi; videoların tamamı izlenmedi. Kelime ve soru türü çalışmaları ayrıca sürer.'},
 {id:'bc-grammar',name:'B1–B2 Grammar: anlatım ve alıştırmalar',provider:'British Council',url:'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2',topicIds:grammar.map(g=>g[0]),level:'B1–B2',minutes:25,paid:false,type:'Konu anlatımı',verified:VERIFIED,role:'grammar',rank:2,access:'open'},
 {id:'uefap',name:'Akademik kelime alıştırmaları',provider:'UEfAP',url:'https://www.uefap.org/vocabulary-selecting-exercises/',topicIds:vocab.map(v=>v[0]),level:'B1–C1',minutes:15,paid:false,type:'Kelime / alıştırma',verified:VERIFIED,role:'vocabulary',rank:9,access:'open'},
 {id:'osym',name:'2025 YDS İngilizce · yayımlanan %10',provider:'ÖSYM',url:BOOKLET,topicIds:distribution.map(d=>d[0]),level:'YDS',minutes:25,paid:false,type:'Resmî soru kitapçığı',verified:VERIFIED,role:'practice',rank:3,access:'open'},
 {id:'guide',name:'2026 YDS/1 başvuru kılavuzu',provider:'ÖSYM',url:GUIDE,topicIds:[],level:'Tüm seviyeler',minutes:10,paid:false,type:'Sınav bilgisi',verified:VERIFIED,role:'reference',access:'open'}
];
export const starterWords: Word[] = [
 ['assess','değerlendirmek','Researchers assess the quality of the evidence.'],['evidence','kanıt','The evidence supports the new theory.'],['significant','önemli; anlamlı','The study found a significant difference.'],['maintain','sürdürmek; korumak','Regular practice helps maintain progress.'],['approach','yaklaşım','We need a different approach to the problem.'],['contribute','katkıda bulunmak','Many factors contribute to successful learning.'],['although','-e rağmen','Although the task was difficult, she completed it.'],['whereas','oysa; iken','Some plants need sunlight, whereas others prefer shade.']
].map(([word,meaning,example])=>({id:word,word,meaning,example,stage:0,due:'2000-01-01',reviews:0}));
export const emptyState=():State=>({version:1,profile:null,mastery:{},tasks:[],completions:[],resources:[],attempts:[],mistakes:[],words:[],studyNotes:[],demo:false,contentVersion:5,courseVersion:1,preferredResources:{grammar:COURSE_RESOURCE_ID},vocabularySettings:{sessionSize:20},vocabularyTests:[]});
export const defaultProfile=(date:string):Profile=>({name:'',current:null,target:75,examDate:date,level:'B1',days:[1,2,3,4,5,6],minutes:{0:0,1:90,2:90,3:90,4:90,5:90,6:120},weak:[],previous:''});

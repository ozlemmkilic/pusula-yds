'use client';
import { useState } from 'react';
import { Layers, RotateCcw, Check, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import type { State, Word } from '@/lib/types';
import { personalWords, reviewPersonalWord } from '@/lib/personal-vocabulary';
export function WordWorkshop({state,date,onSave,onPlan}:{state:State;date:string;onSave:(s:State,message:string)=>Promise<boolean>;onPlan:()=>void}){
 const [search,setSearch]=useState('');
 const words=personalWords(state),shown=words.filter(w=>(w.word+' '+w.meaning).toLocaleLowerCase('tr-TR').includes(search.toLocaleLowerCase('tr-TR')));
 return <><div className="page-heading"><div><div className="eyebrow">KENDİ KELİMELERİN</div><h1>Kelime atölyesi</h1><p>Planında eklediğin kelimeleri kartlarla tekrar et.</p></div><Button variant="outline" onClick={onPlan}><ArrowLeft size={16}/> Çalışma planına dön</Button></div><div className="section-title"><input className="search" aria-label="Kelimelerimde ara" placeholder="Kelime veya anlam ara…" value={search} onChange={e=>setSearch(e.target.value)}/><span className="tag">{words.length} kelime</span></div>{!words.length?<section className="card empty"><Layers size={32}/><h2>İlk kelimelerini ekle.</h2><p>Bugünkü planındaki kelime görevinde “Tamamla”ya basıp kelimelerini anlamlarıyla yaz. Kartların burada oluşacak.</p><Button onClick={onPlan}>Çalışma planına git</Button></section>:!shown.length?<p>Aramana uygun kelime bulunamadı.</p>:<div className="personal-word-grid">{shown.map(w=><ReviewCard key={w.id} word={w} date={date} onReview={async remembered=>onSave(reviewPersonalWord(state,w.id,remembered,date),'Kelime tekrarın kaydedildi.')}/>)}</div>}</>;
}
function ReviewCard({word,date,onReview}:{word:Word;date:string;onReview:(remembered:boolean)=>Promise<boolean>}){
 const [revealed,setRevealed]=useState(false),[busy,setBusy]=useState(false);
 async function review(remembered:boolean){if(busy)return;setBusy(true);try{if(await onReview(remembered))setRevealed(false);}finally{setBusy(false);}}
 return <article className="card personal-word-card"><div className="section-title"><span className="eyebrow">TEKRAR KARTI</span><small className="muted">{word.reviews===0?'Yeni kelime':word.due<=date?'Tekrar zamanı':`Sonraki tekrar: ${word.due}`}</small></div><button className="word-flip" aria-label={`${word.word}: ${revealed?'anlamı gizle':'anlamı göster'}`} aria-expanded={revealed} onClick={()=>setRevealed(!revealed)}><h2>{word.word}</h2>{revealed?<p className="personal-word-meaning">{word.meaning}</p>:<span>Anlamı görmek için karta dokun</span>}</button>{revealed&&<>{word.notebookNote&&<p className="notebook-note">{word.notebookNote}</p>}{word.personalExample&&<p className="notebook-note">{word.personalExample}</p>}<div className="button-row"><Button variant="outline" disabled={busy} onClick={()=>review(false)}><RotateCcw size={15}/> Tekrar etmeliyim</Button><Button disabled={busy} onClick={()=>review(true)}><Check size={15}/> Hatırladım</Button></div></>}</article>;
}

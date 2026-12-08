'use client';
import { useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from './ui/button';
import type { State, Task } from '@/lib/types';
import { completeVocabularyTask, validateWordEntries, type WordEntry } from '@/lib/personal-vocabulary';
export function VocabularyTaskForm({state,task,date,onSave,onDone}:{state:State;task:Task;date:string;onSave:(s:State,message:string)=>Promise<boolean>;onDone:()=>void}){
 const target=task.wordTarget??1;
 const [entries,setEntries]=useState<WordEntry[]>(()=>Array.from({length:target},()=>({word:'',meaning:''}))),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const filled=entries.filter(e=>e.word.trim()&&e.meaning.trim()).length,validation=validateWordEntries(state,entries,target);
 function update(index:number,key:keyof WordEntry,value:string){setEntries(prev=>prev.map((e,i)=>i===index?{...e,[key]:value}:e));setError('');}
 return <form onSubmit={async e=>{e.preventDefault();if(busy)return;setBusy(true);setError('');try{const next=completeVocabularyTask(state,task,entries,date);if(await onSave(next,`${target} kelimen kaydedildi. Kelime görevin tamamlandı.`))onDone();}catch(err){setError((err as Error).message);}finally{setBusy(false);}}}><p>{task.reason}</p><div className="notice">Öğrendiğin yeni kelimeleri ve Türkçe anlamlarını yaz. Kaydettiğinde bu görev tamamlanır ve kelimeler tekrar kartlarına dönüşür.</div><div className="word-entry-progress" role="status"><strong>{filled} / {target}</strong><span> kelime ve anlamı hazır</span></div><fieldset disabled={busy} className="word-entry-fields"><legend className="sr-only">Yeni kelimeler ve anlamları</legend>{entries.map((entry,i)=><div className="word-entry-row" key={i}><span className="word-entry-number" aria-hidden="true">{i+1}</span><label className="field"><span>Kelime {i+1}</span><input required maxLength={100} value={entry.word} onChange={e=>update(i,'word',e.target.value)} autoComplete="off" placeholder="İngilizce kelime veya kalıp"/></label><label className="field"><span>Türkçe anlam {i+1}</span><input required maxLength={1000} value={entry.meaning} onChange={e=>update(i,'meaning',e.target.value)} placeholder="Türkçe karşılığı"/></label></div>)}</fieldset>{validation&&filled>0&&<p className="muted">{validation}</p>}{error&&<p className="error" role="alert">{error}</p>}<div className="word-entry-submit"><Button type="submit" disabled={busy||!!validation}><Check size={16}/> Kelimeleri kaydet ve görevi tamamla</Button><small>{target} farklı yeni kelime ve anlamı gerekli.</small></div></form>;
}

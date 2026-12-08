import type { State, Word } from './types';
import { wordKey } from './word-decks';
import { ESSENTIAL_SOURCE } from './vocabulary';
export interface ImportedEntry {word:string;meaning:string;page:number}
export interface PdfTextItem {str:string;transform:number[];width:number}
const header=(s:string)=>/AK[Iİ]N D[Iİ]L|AHMET AK[Iİ]N|Y[ÖO]KD[İI]L|https?:|HAZIRLAYAN|WORD LIST/i.test(s);
export function pdfRows(items:PdfTextItem[]):string[]{const rows:{y:number;items:PdfTextItem[]}[]=[];for(const item of items.filter(i=>i.str.trim())){const y=item.transform[5];let row=rows.find(r=>Math.abs(r.y-y)<3);if(!row){row={y,items:[]};rows.push(row);}row.items.push(item);}return rows.sort((a,b)=>b.y-a.y).map(r=>{const sorted=r.items.sort((a,b)=>a.transform[4]-b.transform[4]);let end=-1;return sorted.map(i=>{const gap=i.transform[4]-end;end=i.transform[4]+i.width;return (end===-1?'':gap>12?'\t':' ')+i.str;}).join('').trim();});}
export function parseEssentialRows(rows:string[],page:number):ImportedEntry[]{const out:ImportedEntry[]=[];for(const raw of rows){if(header(raw)||/^\d+$/.test(raw.trim()))continue;const parts=raw.split(/\t+/).map(s=>s.trim()).filter(Boolean);let matched=false;for(let i=0;i+1<parts.length;i+=2){const word=parts[i],meaning=parts[i+1];if(!/^[A-Za-z][A-Za-z '\-]{0,70}$/.test(word)||!meaning)continue;out.push({word,meaning,page});matched=true;}if(!matched&&parts.length===1&&out.length&&/[çğıöşü]|etmek|olmak|gelmek|koymak/i.test(raw))out[out.length-1].meaning+=' '+raw.trim();}return out;}
export function parseEssentialTsv(text:string):ImportedEntry[]{return text.split('\n').flatMap(line=>{const p=line.split('\t');return p.length>=2&&p[0].trim()&&p[1].trim()?[{word:p[0].trim(),meaning:p[1].trim(),page:Number(p[2])||0}]:[];});}
export function importEssential(s:State,entries:ImportedEntry[],filename:string,date:string):State{
 const unique=new Map<string,ImportedEntry>();for(const e of entries){if(e.word.length>100||e.meaning.length>1000||!e.word.trim()||!e.meaning.trim())throw Error('Kelime veya anlam alanını kontrol et.');if(!unique.has(wordKey(e.word)))unique.set(wordKey(e.word),e);}if(unique.size===0||unique.size>5000)throw Error('Aktarılacak 1–5000 kelime olmalı.');
 const words=[...s.words];let order=0;
 for(const [key,e] of unique){const index=words.findIndex(w=>wordKey(w.word)===key);const old=words[index];const word:Word=old?{...old,essentialMeaning:e.meaning,sourceIds:[...new Set([...(old.sourceIds??[]),ESSENTIAL_SOURCE])],essentialOrder:order++,sourcePage:e.page}:{id:`essential:${key}`,word:e.word,meaning:e.meaning,essentialMeaning:e.meaning,example:'',stage:0,reviews:0,due:date,deckId:'essential',sourceIds:[ESSENTIAL_SOURCE],essentialOrder:order++,sourcePage:e.page};if(index>=0)words[index]=word;else words.push(word);}
 return {...s,words,essentialImport:{filename,count:unique.size,date},preferredResources:{...s.preferredResources,vocabulary:ESSENTIAL_SOURCE}};
}
export async function readEssentialPdf(file:File):Promise<ImportedEntry[]>{
 if(file.size>15*1024*1024)throw Error('PDF en fazla 15 MB olabilir.');
 const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs',import.meta.url).toString();
 const loading=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())});
 const pdf=await loading.promise;try{if(pdf.numPages>50)throw Error('Bu aktarım en fazla 50 sayfa destekler.');const entries:ImportedEntry[]=[];let title='';for(let page=1;page<=pdf.numPages;page++){const data=await(await pdf.getPage(page)).getTextContent();const items=data.items.filter((i):i is typeof i&{str:string;transform:number[];width:number}=>'str'in i);title+=items.map(i=>i.str).join(' ');entries.push(...parseEssentialRows(pdfRows(items),page));}if(!/ESSENTIAL/i.test(title)||!/AKIN|AK[Iİ]N/i.test(title))throw Error('Akın Dil Essential Word List başlığı bulunamadı. Doğru PDF’yi seç.');if(!entries.length)throw Error('Kelime satırları okunamadı. Metin içeren PDF kullan veya kelimeleri sekmeyle ayrılmış metin olarak aktar.');return entries;}finally{await pdf.destroy();}}

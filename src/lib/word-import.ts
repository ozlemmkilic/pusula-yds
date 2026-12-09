import type { State } from './types';
import type { WordEntry } from './personal-vocabulary';
import { personalWords } from './personal-vocabulary';
import { wordKey } from './word-decks';
export interface WordSheet {name:string;rows:unknown[][]}
export interface ImportColumns {word:number;meaning:number;headerRow:number;hasHeader:boolean}
const normalize=(s:unknown)=>typeof s==='string'?s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]/g,''):'';
export function detectWordColumns(rows:unknown[][]):ImportColumns{
 for(let r=0;r<Math.min(rows.length,10);r++){const headers=rows[r].map(normalize),word=headers.findIndex(h=>['kelime','ingilizce','english','word','words','englishword','kelimekalip'].includes(h)),meaning=headers.findIndex(h=>['anlam','turkce','turkceanlam','meaning','translation','turkish','turkishmeaning','turkcekarsiligi'].includes(h));if(word>=0&&meaning>=0&&word!==meaning)return {word,meaning,headerRow:r,hasHeader:true};}
 return {word:0,meaning:1,headerRow:0,hasHeader:false};
}
export function prepareWordImport(s:State,rows:unknown[][],columns:ImportColumns){
 if(rows.length>5001)throw Error('Bir aktarımda en fazla 5.000 kelime satırı okunabilir.');
 if(columns.word===columns.meaning)throw Error('Kelime ve anlam için farklı sütunlar seç.');
 const existing=new Set(personalWords(s).map(w=>wordKey(w.word))),seen=new Set<string>(),entries:WordEntry[]=[],invalidRows:number[]=[];let duplicates=0;
 for(let i=columns.hasHeader?columns.headerRow+1:0;i<rows.length;i++){const row=rows[i];if(row.every(v=>v===null||v===undefined||typeof v==='string'&&!v.trim()))continue;
  const word=typeof row[columns.word]==='string'?(row[columns.word] as string).trim():'',meaning=typeof row[columns.meaning]==='string'?(row[columns.meaning] as string).trim():'';
  if(!word||!meaning||word.length>100||meaning.length>1000){invalidRows.push(i+1);continue;}
  const key=wordKey(word);if(existing.has(key)||seen.has(key)){duplicates++;continue;}seen.add(key);entries.push({word,meaning});
 }
 return {entries,duplicates,invalidRows};
}
export function parseWordCsv(text:string):string[][]{
 text=text.replace(/^\uFEFF/,'');const first=text.split(/\r?\n/,1)[0],delimiter=first.includes('\t')?'\t':first.includes(';')?';':',';
 const rows:string[][]=[];let row:string[]=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===delimiter&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell='';}else cell+=c;}
 if(quoted)throw Error('CSV dosyasında kapanmamış tırnak var. Dosyayı Excel’den yeniden CSV olarak kaydet.');
 if(cell||row.length){row.push(cell);rows.push(row);}return rows;
}
export async function readWordFile(file:File):Promise<WordSheet[]>{
 if(file.size>5*1024*1024)throw Error('Dosya en fazla 5 MB olabilir.');
 if(/\.(csv|tsv)$/i.test(file.name))return [{name:'Kelime listesi',rows:parseWordCsv(await file.text())}];
 if(!/\.xlsx$/i.test(file.name))throw Error('Excel dosyasını .xlsx veya UTF-8 CSV olarak kaydet ve tekrar seç.');
 const {default:readExcel}=await import('read-excel-file/universal-single-thread');
 const sheets=await readExcel(await file.arrayBuffer());
 if(!sheets.length||sheets.length>30)throw Error('Dosyada 1–30 çalışma sayfası olmalı.');
 if(sheets.some(s=>s.data.length>5001||s.data.some(r=>r.length>50)))throw Error('Her sayfa en fazla 5.001 satır ve 50 sütun olabilir.');
 return sheets.map(s=>({name:s.sheet,rows:s.data}));
}

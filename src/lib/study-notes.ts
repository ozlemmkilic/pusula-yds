import type { State } from './types';
import { topics } from './catalog';
export function saveStudyNote(s:State,input:{id:string;topicId:string;title:string;body:string},at:string):State{
 if(!input.title.trim()||!input.body.trim())throw Error('Başlık ve not alanlarını doldur.');
 if(input.title.length>150||input.body.length>20000)throw Error('Başlık en fazla 150, not en fazla 20.000 karakter olabilir.');
 if(input.topicId&&!topics.some(t=>t.id===input.topicId))throw Error('Geçerli bir konu seç.');
 const notes=s.studyNotes??[],previous=notes.find(n=>n.id===input.id);
 const note={...input,title:input.title.trim(),body:input.body.trim(),createdAt:previous?.createdAt??at,updatedAt:at};
 return {...s,studyNotes:previous?notes.map(n=>n.id===note.id?note:n):[...notes,note]};
}

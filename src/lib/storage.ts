import { createClient } from '@supabase/supabase-js';
import type { State } from './types';
import { emptyState } from './catalog';
import { weeklyReport, today, creditLegacyVocabularyWork } from './services';
import { upgradeContent } from './word-decks';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabase=url&&key?createClient(url,key):null;
export const storageKey=(id:string)=>`pusula:v1:${id}`;
export function loadLocal(id:string):State{const raw=localStorage.getItem(storageKey(id));if(!raw)return emptyState();const s=JSON.parse(raw);if(s.version!==1||!Array.isArray(s.completions)||!Array.isArray(s.tasks)||!s.mastery)throw Error('Kayıt biçimi desteklenmiyor. Mevcut kayıt korunuyor.');const upgraded=upgradeContent(s);const migrated=creditLegacyVocabularyWork(upgraded,today(),s.contentVersion??0);if(migrated!==upgraded)saveLocal(id,migrated);return migrated;}
export function saveLocal(id:string,state:State){localStorage.setItem(storageKey(id),JSON.stringify(state));}
export async function loadCloud(id:string){if(!supabase)throw Error('Supabase yapılandırılmadı.');const {data,error}=await supabase.from('app_states').select('data,revision').eq('user_id',id).maybeSingle();if(error)throw error;return {state:data?.data?upgradeContent(data.data as State):undefined,revision:data?.revision??0};}
export async function saveCloud(state:State,revision:number){if(!supabase)throw Error('Supabase yapılandırılmadı.');const {data,error}=await supabase.rpc('save_coach_state',{payload:{...state,weeklyReport:weeklyReport(state,today())},expected_revision:revision});if(error)throw error;return data as number;}

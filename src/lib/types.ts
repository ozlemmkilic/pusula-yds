export type Category = 'Grammar' | 'Vocabulary' | 'Soru türü';
export interface Topic { id: string; name: string; category: Category; subtopics: string[]; prerequisites: string[]; difficulty: number; minutes: number; importance: number; questionTypes: string[]; frequency: number | null; source: string; verified: string }
export type ResourceRole = 'grammar'|'vocabulary'|'reading'|'practice'|'reference';
export interface Resource { id: string; name: string; provider: string; url: string; topicIds: string[]; level: string; minutes: number; paid: boolean; type: string; verified: string | null; owned?: boolean; units?: number; role?: ResourceRole; note?: string; access?: 'open'|'membership'|'unverified'; rank?: number; foundation?: boolean }
export interface Profile { name: string; current: number | null; target: number; examDate: string; level: string; days: number[]; minutes: Record<string,number>; weak: string[]; previous: string }
export interface Mastery { correct: number; total: number; lastReview: string; stage: number; due: string; secondsPerQuestion?: number }
export interface Task { id: string; date: string; topicId: string; kind: 'learn' | 'practice' | 'review'; title: string; minutes: number; questions: number; reason: string; resourceId?: string }
export interface Completion { task: Task; correct: number; wrong: number; minutes: number; understanding: number; at: string }
export interface ExamRow { topicId: string; correct: number; wrong: number; blank: number }
export interface Attempt { id: string; name: string; date: string; minutes: number; rows: ExamRow[]; full: boolean; source: 'external'|'internal' }
export interface Mistake { id: string; topicId: string; type: string; prompt: string; answer: string; correct: string; explanation: string; cause: string; date: string; due: string; stage: number }
export interface Word { id: string; word: string; meaning: string; example: string; stage: number; due: string; reviews: number; deckId?: string; sourceIds?: string[]; partOfSpeech?: string; synonym?: string; exampleTranslation?: string; introducedAt?: string; lastReviewedAt?: string }
export interface State { version: 1; profile: Profile|null; mastery: Record<string,Mastery>; tasks: Task[]; completions: Completion[]; resources: Resource[]; attempts: Attempt[]; mistakes: Mistake[]; words: Word[]; demo: boolean; contentVersion?: number; preferredResources?: Partial<Record<ResourceRole,string>> }

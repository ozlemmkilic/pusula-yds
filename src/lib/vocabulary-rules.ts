import type { Task } from './types';
export const vocabularyTopicIds=['academic','verbs','adjectives','adverbs','phrasal','collocations','synonyms','context','vocabulary'];
export const isVocabularyTask=(task:Pick<Task,'topicId'>)=>vocabularyTopicIds.includes(task.topicId);
export const wordTargetForMinutes=(minutes:number)=>Math.max(1,Math.floor(Math.max(0,minutes)/3));

import type { QuestionItem } from '../types/sifl';
import rawQuestions from './mergedQuestionBank.json';

// Extracted and deduplicated strictly from uploaded JAMB CBT question arrays (2149 unique questions across 13 subjects)
export const MERGED_QUESTION_BANK: QuestionItem[] = rawQuestions as QuestionItem[];

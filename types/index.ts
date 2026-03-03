export type Category =
  | 'certainty'
  | 'variety'
  | 'significance'
  | 'love'
  | 'growth'
  | 'contribution';

export interface Question {
  id: number;
  text: string;
  category: Category;
}

export interface Submission {
  id: string;
  created_at: string;
  name: string | null;
  answers: Record<number, number> | null;
  scores: Record<Category, number> | null;
  completed: boolean;
  shuffle_order: number[] | null;
}

export const TOTAL_QUESTIONS = 84;
export const DEFAULT_SLIDER = 3;
export const BUDGET = TOTAL_QUESTIONS * DEFAULT_SLIDER; // 252

export const CATEGORY_NAMES: Record<Category, string> = {
  certainty: 'Certainty',
  variety: 'Variety',
  significance: 'Significance',
  love: 'Love & Connection',
  growth: 'Growth',
  contribution: 'Contribution',
};

// Hex values — used as inline styles to avoid Tailwind purge issues
export const CATEGORY_COLORS: Record<Category, string> = {
  certainty:    '#3b82f6', // blue-500
  variety:      '#f97316', // orange-500
  significance: '#a855f7', // purple-500
  love:         '#ec4899', // pink-500
  growth:       '#22c55e', // green-500
  contribution: '#14b8a6', // teal-500
};

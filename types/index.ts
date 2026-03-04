export type Category =
  | 'certainty'
  | 'variety'
  | 'significance'
  | 'love'
  | 'growth'
  | 'contribution';

export type Lang = 'en' | 'bg';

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
  lang: Lang | null;
}

export const DEFAULT_SLIDER = 3;

// Budget is always totalQuestions * DEFAULT_SLIDER
export const BUDGET_EN = 84 * DEFAULT_SLIDER; // 252
export const BUDGET_BG = 30 * DEFAULT_SLIDER; // 90

/** @deprecated Use questions.length * DEFAULT_SLIDER instead */
export const BUDGET = BUDGET_EN;

export const CATEGORY_NAMES: Record<Category, string> = {
  certainty: 'Certainty',
  variety: 'Variety',
  significance: 'Significance',
  love: 'Love & Connection',
  growth: 'Growth',
  contribution: 'Contribution',
};

export const CATEGORY_NAMES_BG: Record<Category, string> = {
  certainty: 'Сигурност',
  variety: 'Разнообразие',
  significance: 'Значимост',
  love: 'Обич и връзка',
  growth: 'Развитие',
  contribution: 'Принос',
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

import type { Question } from '@/types';

// 30 questions — 5 per category — IDs 101–130
// ⚠️  Please verify these against the original printed Bulgarian form.
export const questionsBG: Question[] = [
  // ─── СИГУРНОСТ / CERTAINTY (101–105) ────────────────────────────────────────
  { id: 101, category: 'certainty', text: 'Чувствам се най-добре, когато има ясен план.' },
  { id: 102, category: 'certainty', text: 'Не обичам внезапни промени.' },
  { id: 103, category: 'certainty', text: 'Предпочитам структура и предвидимост.' },
  { id: 104, category: 'certainty', text: 'Важно ми е да знам какво ме очаква.' },
  { id: 105, category: 'certainty', text: 'Чувствам се неудобно в несигурни ситуации.' },

  // ─── РАЗНООБРАЗИЕ / VARIETY (106–110) ───────────────────────────────────────
  { id: 106, category: 'variety', text: 'Обичам нови идеи и преживявания.' },
  { id: 107, category: 'variety', text: 'Харесвам предизвикателствата и промяната.' },
  { id: 108, category: 'variety', text: 'Трудно ми е да работя дълго върху едно и също нещо.' },
  { id: 109, category: 'variety', text: 'Скуката ме потиска.' },
  { id: 110, category: 'variety', text: 'Търся разнообразие в ежедневието си.' },

  // ─── ЗНАЧИМОСТ / SIGNIFICANCE (111–115) ─────────────────────────────────────
  { id: 111, category: 'significance', text: 'Важно ми е работата ми да бъде забелязвана и оценявана.' },
  { id: 112, category: 'significance', text: 'Поставям си ясни стандарти за себе си.' },
  { id: 113, category: 'significance', text: 'Важно ми е мнението на другите за мен.' },
  { id: 114, category: 'significance', text: 'Сравнявам се с другите и техните постижения.' },
  { id: 115, category: 'significance', text: 'Стремя се да бъда най-добрият/та в това, което правя.' },

  // ─── ОБИЧ И ВРЪЗКА / LOVE & CONNECTION (116–120) ───────────────────────────
  { id: 116, category: 'love', text: 'Искам да бъда обичан/а и да чувствам грижа.' },
  { id: 117, category: 'love', text: 'Работя по-добре, когато атмосферата е добра.' },
  { id: 118, category: 'love', text: 'За мен е важно да се чувствам нужен/нужна.' },
  { id: 119, category: 'love', text: 'Избягвам конфликти с близките си.' },
  { id: 120, category: 'love', text: 'Отношенията с хората са по-важни за мен от резултатите.' },

  // ─── РАЗВИТИЕ / GROWTH (121–125) ────────────────────────────────────────────
  { id: 121, category: 'growth', text: 'Постоянно търся начини да се подобрявам.' },
  { id: 122, category: 'growth', text: 'Обичам да уча нови неща.' },
  { id: 123, category: 'growth', text: 'Чувствам се неудовлетворен/а, ако не се развивам.' },
  { id: 124, category: 'growth', text: 'Инвестирам в личностното си развитие.' },
  { id: 125, category: 'growth', text: 'Обичам да споделям знанията си с другите.' },

  // ─── ПРИНОС / CONTRIBUTION (126–130) ────────────────────────────────────────
  { id: 126, category: 'contribution', text: 'Чувствам удовлетворение, когато помагам на другите.' },
  { id: 127, category: 'contribution', text: 'Важно ми е работата ми да има смисъл.' },
  { id: 128, category: 'contribution', text: 'Стремя се да оставям положителна следа.' },
  { id: 129, category: 'contribution', text: 'Смисълът на живота ми е свързан с приноса към другите.' },
  { id: 130, category: 'contribution', text: 'Правенето на добро за другите ми носи удоволствие.' },
];

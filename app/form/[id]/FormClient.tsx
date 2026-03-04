'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { Question, Lang } from '@/types';
import { DEFAULT_SLIDER } from '@/types';

interface Props {
  formId: string;
  respondentName: string | null;
  questions: Question[];
  budget: number;
  lang: Lang;
}

type Tab = 'active' | 'locked';

export default function FormClient({ formId, respondentName, questions, budget, lang }: Props) {
  const router = useRouter();

  const [answers, setAnswers] = useState<Record<number, number>>(() =>
    Object.fromEntries(questions.map((q) => [q.id, DEFAULT_SLIDER]))
  );
  const [lockedIds, setLockedIds] = useState<Set<number>>(new Set());
  const [tab, setTab] = useState<Tab>('active');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [animatingId, setAnimatingId] = useState<number | null>(null);

  const total = useMemo(
    () => Object.values(answers).reduce((sum, v) => sum + v, 0),
    [answers]
  );

  const diff = total - budget;
  const isBalanced = diff === 0;

  const activeQuestions = useMemo(
    () => questions.filter((q) => !lockedIds.has(q.id)),
    [questions, lockedIds]
  );

  const lockedQuestions = useMemo(
    () => questions.filter((q) => lockedIds.has(q.id)),
    [questions, lockedIds]
  );

  const handleSlider = (id: number, value: number) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const lockQuestion = (id: number) => {
    setLockedIds((prev) => { const next = new Set(prev); next.add(id); return next; });
    setTab('active');
  };

  const unlockQuestion = (id: number) => {
    setLockedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  /**
   * Two-stage lock sound: a sharp high "tick" (key engaging) followed
   * 120 ms later by a low "thud" (bolt slamming home).
   */
  const playLockSound = () => {
    try {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext; // eslint-disable-line
      if (!AudioCtx) return;
      const ctx = new AudioCtx() as AudioContext;

      // ── Stage 1: sharp high tick ──
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.type = 'square';
      osc1.frequency.setValueAtTime(600, ctx.currentTime);
      gain1.gain.setValueAtTime(0.096, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.10);
      osc1.start(ctx.currentTime);
      osc1.stop(ctx.currentTime + 0.10);

      // ── Stage 2: low thud 120 ms later ──
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(210, ctx.currentTime + 0.12);
      gain2.gain.setValueAtTime(0,    ctx.currentTime + 0.12);
      gain2.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.13);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
      osc2.start(ctx.currentTime + 0.12);
      osc2.stop(ctx.currentTime + 0.28);
    } catch {
      // Audio not supported — silently skip
    }
  };

  /**
   * Play the sound, show the locked visual, then after the fly animation
   * completes actually move the question to the locked list.
   */
  const triggerLock = (id: number) => {
    playLockSound();
    setAnimatingId(id);
    setTimeout(() => {
      lockQuestion(id);
      setAnimatingId(null);
    }, 420);
  };

  const handleSubmit = async () => {
    if (!isBalanced) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: formId, answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      router.push(`/results/${formId}`);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Something went wrong');
      setSubmitting(false);
    }
  };

  // Balance counter colours
  const counterClass = isBalanced
    ? 'bg-green-50 border-green-200 text-green-800'
    : diff > 0
    ? 'bg-red-50 border-red-200 text-red-800'
    : 'bg-amber-50 border-amber-200 text-amber-800';

  const counterLabel = isBalanced
    ? (lang === 'bg' ? '✓ Балансирано — готово за изпращане' : '✓ Balanced — ready to submit')
    : diff > 0
    ? (lang === 'bg' ? `Над с ${diff} — намали някои отговори` : `Over by ${diff} — reduce some answers`)
    : (lang === 'bg' ? `${Math.abs(diff)} точки — увеличи някои отговори` : `${Math.abs(diff)} points available — increase some answers`);

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        {/* Title + balance pill */}
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <span className="text-sm font-medium text-gray-700 truncate">
            {respondentName ? `${respondentName}'s Assessment` : '6 Human Needs Assessment'}
          </span>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold shrink-0 ${counterClass}`}>
            <span>{total} / {budget}</span>
            <span className="hidden sm:inline">· {counterLabel}</span>
          </div>
        </div>
        {/* Mobile balance label */}
        <div className={`sm:hidden text-center text-xs font-medium py-1 ${counterClass}`}>
          {counterLabel}
        </div>
        {/* Tabs */}
        <div className="max-w-2xl mx-auto px-4 flex gap-1 pb-0">
          <button
            onClick={() => setTab('active')}
            className={`flex-1 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
              tab === 'active'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-400'
            }`}
          >
            {lang === 'bg' ? 'Въпроси' : 'Questions'}&nbsp;
            <span className="text-xs font-normal opacity-70">({activeQuestions.length})</span>
          </button>
          <button
            onClick={() => setTab('locked')}
            className={`flex-1 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
              tab === 'locked'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-400'
            }`}
          >
            🔒 Locked&nbsp;
            <span className="text-xs font-normal opacity-70">({lockedQuestions.length})</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <main className="max-w-2xl mx-auto px-4 py-6 pb-32">

        {/* ── ACTIVE TAB ── */}
        {tab === 'active' && (
          <>
            <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-center">
              <p className="text-sm font-semibold text-blue-800 leading-snug">
                {lang === 'bg' ? 'Оцени всяко твърдение от 1 до 5.' : 'Rate each statement 1–5.'}
              </p>
              <p className="text-xs text-blue-600 mt-1 leading-snug">
                {lang === 'bg'
                  ? 'Натисни 🔓, когато си доволен/на от отговора — той се премества в раздел Заключени.'
                  : 'Tap the 🔓 lock when you\'re happy with an answer — it moves to the Locked tab and disappears from here.'}
              </p>
            </div>

            {activeQuestions.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-4xl mb-3">🔒</p>
                <p className="text-gray-500 text-sm">All questions are locked.</p>
                <button
                  onClick={() => setTab('locked')}
                  className="mt-4 text-blue-600 text-sm underline"
                >
                  Review locked answers
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {activeQuestions.map((q, index) => {
                  const value = answers[q.id];
                  const isAnimating = animatingId === q.id;

                  return (
                    /* Outer wrapper collapses height after the card flies away */
                    <div
                      key={q.id}
                      style={{
                        overflow: 'hidden',
                        maxHeight: isAnimating ? '0px' : '320px',
                        transition: isAnimating
                          ? 'max-height 0.42s 0.12s ease-in'
                          : 'none',
                      }}
                    >
                      {/* Card — scales + flies up when animating */}
                      <div
                        className="bg-white rounded-xl shadow-sm border border-gray-100 flex overflow-hidden"
                        style={{
                          transform: isAnimating
                            ? 'translateX(160px) translateY(-130px) scale(0.15)'
                            : 'translateX(0) translateY(0) scale(1)',
                          opacity: isAnimating ? 0 : 1,
                          transition: isAnimating
                            ? 'transform 0.38s ease-in, opacity 0.28s ease-in'
                            : 'none',
                        }}
                      >
                        {/* Lock button — full-height left strip */}
                        <button
                          onClick={() => triggerLock(q.id)}
                          title="Lock this answer"
                          className="w-14 self-stretch flex items-center justify-center shrink-0 border-r transition-colors"
                          style={{
                            backgroundColor: isAnimating ? '#dcfce7' : '#eff6ff',
                            borderColor:     isAnimating ? '#86efac' : '#bfdbfe',
                            color:           isAnimating ? '#16a34a' : '#3b82f6',
                          }}
                        >
                          {isAnimating ? (
                            /* Closed / locked padlock */
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-8 h-8">
                              <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" />
                            </svg>
                          ) : (
                            /* Open padlock */
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-8 h-8">
                              <path fillRule="evenodd" d="M14.5 1A4.5 4.5 0 0 0 10 5.5V9H3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1.5V5.5a3 3 0 1 1 6 0v2.75a.75.75 0 0 0 1.5 0V5.5A4.5 4.5 0 0 0 14.5 1Z" clipRule="evenodd" />
                            </svg>
                          )}
                        </button>

                        {/* Question content */}
                        <div className="flex-1 p-4">
                          {/* Question text + value */}
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <p className="text-sm text-gray-800 leading-snug flex-1">
                              <span className="text-gray-400 text-xs mr-1.5">{index + 1}.</span>
                              {q.text}
                            </p>
                            <span className="text-xl font-bold text-blue-600 tabular-nums w-5 text-right shrink-0">
                              {value}
                            </span>
                          </div>

                          {/* Slider */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-400 w-4 text-center">1</span>
                            <input
                              type="range"
                              min={1}
                              max={5}
                              step={1}
                              value={value}
                              onChange={(e) => handleSlider(q.id, Number(e.target.value))}
                              className="flex-1 accent-blue-600"
                              style={{ touchAction: 'none' }}
                            />
                            <span className="text-xs text-gray-400 w-4 text-center">5</span>
                          </div>

                          <div className="flex justify-between text-xs text-gray-500 px-6 mt-1">
                            <span>{lang === 'bg' ? 'Не ме описва' : 'Not like me'}</span>
                            <span>{lang === 'bg' ? 'Много ме описва' : 'Very much like me'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ── LOCKED TAB ── */}
        {tab === 'locked' && (
          <>
            <div className="mb-6 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-center">
              <p className="text-sm font-semibold text-green-800 leading-snug">
                {lang === 'bg' ? '🔒 Тези отговори са заключени.' : '🔒 These answers are locked in.'}
              </p>
              <p className="text-xs text-green-700 mt-1 leading-snug">
                {lang === 'bg'
                  ? 'Натисни Отключи на даден отговор, за да го върнеш в активния списък.'
                  : 'Tap Unlock on any answer to move it back to the active list.'}
              </p>
            </div>

            {lockedQuestions.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-4xl mb-3">📋</p>
                <p className="text-gray-500 text-sm">No locked answers yet.</p>
                <button
                  onClick={() => setTab('active')}
                  className="mt-4 text-blue-600 text-sm underline"
                >
                  Go to questions
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {lockedQuestions.map((q) => {
                  const value = answers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="bg-white rounded-xl px-4 py-3 shadow-sm border border-gray-100 flex items-center gap-3"
                    >
                      {/* Locked indicator */}
                      <span className="text-green-400 shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                          <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" />
                        </svg>
                      </span>

                      {/* Text */}
                      <p className="text-sm text-gray-600 leading-snug flex-1">{q.text}</p>

                      {/* Score badge */}
                      <span className="text-base font-bold text-blue-600 tabular-nums w-5 text-right shrink-0">
                        {value}
                      </span>

                      {/* Unlock button */}
                      <button
                        onClick={() => unlockQuestion(q.id)}
                        className="shrink-0 text-xs text-gray-400 border border-gray-200 rounded-lg px-2 py-1 transition-colors"
                      >
                        {lang === 'bg' ? 'Отключи' : 'Unlock'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Fixed submit bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
        <div className="max-w-2xl mx-auto">
          {submitError && (
            <p className="text-red-600 text-sm text-center mb-2">{submitError}</p>
          )}
          <button
            onClick={handleSubmit}
            disabled={!isBalanced || submitting}
            className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-semibold text-base
              disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {submitting
              ? (lang === 'bg' ? 'Изпращане…' : 'Submitting…')
              : isBalanced
              ? (lang === 'bg' ? 'Изпрати →' : 'Submit Assessment →')
              : (lang === 'bg'
                  ? `Балансирай точките (${diff > 0 ? '-' : '+'}${Math.abs(diff)})`
                  : `Balance your points first (${diff > 0 ? '-' : '+'}${Math.abs(diff)})`)}
          </button>
        </div>
      </div>
    </div>
  );
}

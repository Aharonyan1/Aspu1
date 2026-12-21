import React, { useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { AnswerRecord, Question } from '../types/optics';
import { DIFFICULTY_META, TOPICS } from '../data/questions';
import { POINTS_PER_CORRECT } from '../utils/grading';
import { OpticsDiagram } from './OpticsDiagram';

const OPTION_LETTERS = ['Ա', 'Բ', 'Գ', 'Դ'] as const;

interface QuizViewProps {
  questions: Question[];
  currentIndex: number;
  answers: AnswerRecord[];
  onSelectAnswer: (optionIndex: number) => void;
  onNext: () => void;
  onRestart: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  questions,
  currentIndex,
  answers,
  onSelectAnswer,
  onNext,
  onRestart,
}) => {
  const question = questions[currentIndex];
  const currentAnswer = answers[currentIndex];
  const isAnswered = Boolean(currentAnswer);
  const currentScore = answers.reduce((sum, a) => sum + a.points, 0);
  const maxScore = questions.length * POINTS_PER_CORRECT;
  const progressPct = Math.round(
    ((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (!isAnswered && ['1', '2', '3', '4'].includes(e.key)) {
        onSelectAnswer(Number(e.key) - 1);
      } else if (isAnswered && (e.key === 'Enter' || e.key === 'ArrowRight')) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isAnswered, onSelectAnswer, onNext]);

  if (!question) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <p className="text-lg font-semibold text-slate-900">
          Հարցեր չեն գտնվել։
        </p>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-700 text-white text-sm font-semibold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Նորից փորձել
        </button>
      </div>
    );
  }

  const difficultyLabel = DIFFICULTY_META[question.difficulty].label;
  const topicLabel = TOPICS[question.topic].label;
  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 py-6 sm:py-9 space-y-6">
      {/* Progress Header (clean unboxed metadata) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2 text-slate-600 tabular-nums">
            <span className="font-semibold text-slate-900">
              Հարց {currentIndex + 1} / {questions.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>{difficultyLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="hidden sm:inline">{topicLabel}</span>
          </div>

          <div className="flex items-center gap-3 tabular-nums">
            <span className="text-slate-600">
              Միավոր՝{' '}
              <strong className="font-mono text-slate-900">
                {currentScore} / {maxScore}
              </strong>
            </span>
          </div>
        </div>

        {/* Segmented Progress Bar */}
        <div
          className="w-full h-2 bg-slate-200 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-sky-700 transition-transform duration-200 origin-left"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>
      </div>

      {/* Main Question Card (single-level elevation) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-6">
        <div className="space-y-4">
          <p className="text-xs font-medium text-sky-700 sm:hidden">
            {topicLabel}
          </p>
          <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
            {question.prompt}
          </h2>

          {/* Physically accurate diagram */}
          <OpticsDiagram
            config={question.diagram}
            revealResult={isAnswered}
          />
        </div>

        {/* 4 Answer Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {question.options.map((option, idx) => {
            const isSelected = currentAnswer?.selectedIndex === idx;
            const isCorrectOption = idx === question.correctIndex;

            let stateClass =
              'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50/40 cursor-pointer';
            if (isAnswered) {
              if (isCorrectOption) {
                stateClass =
                  'border-emerald-500 bg-emerald-50 text-emerald-950 cursor-default';
              } else if (isSelected && !isCorrectOption) {
                stateClass =
                  'border-rose-500 bg-rose-50 text-rose-950 cursor-default';
              } else {
                stateClass =
                  'border-slate-200 bg-slate-50 text-slate-500 cursor-default opacity-80';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => onSelectAnswer(idx)}
                className={`min-h-[56px] w-full text-left rounded-xl border px-4 py-3.5 transition-colors flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${stateClass}`}
              >
                <span
                  className={`mt-0.5 w-6 h-6 rounded-md text-xs font-semibold flex items-center justify-center shrink-0 ${
                    isAnswered && isCorrectOption
                      ? 'bg-emerald-600 text-white'
                      : isAnswered && isSelected && !isCorrectOption
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="text-sm sm:text-base font-medium leading-snug flex-1">
                  {option}
                </span>
                {isAnswered && isCorrectOption && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                )}
                {isAnswered && isSelected && !isCorrectOption && (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Explanation after every answer */}
        {isAnswered && (
          <div
            className={`rounded-xl border p-4 sm:p-5 space-y-2.5 ${
              currentAnswer.isCorrect
                ? 'border-emerald-200 bg-emerald-50/70'
                : 'border-rose-200 bg-rose-50/70'
            }`}
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-sm sm:text-base">
                {currentAnswer.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    <span className="text-emerald-900">
                      Ճիշտ է · +{POINTS_PER_CORRECT} միավոր
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-700" />
                    <span className="text-rose-900">
                      Սխալ է · 0 միավոր (Ճիշտ պատասխանը՝{' '}
                      {OPTION_LETTERS[question.correctIndex]})
                    </span>
                  </>
                )}
              </div>
              <span className="font-mono text-xs text-slate-700 bg-white/80 px-2.5 py-1 rounded-md border border-slate-200/80">
                {question.formula}
              </span>
            </div>

            <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">
              {question.explanation}
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-500 hidden sm:block">
            {isAnswered
              ? 'Սեղմի՛ր Enter կամ կոճակը՝ շարունակելու համար'
              : 'Ստեղնաշարով կարող ես ընտրել 1–4 ստեղներով'}
          </p>
          <div className="flex items-center gap-2.5 ml-auto">
            {isAnswered && (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isLastQuestion ? 'Դիտել արդյունքը' : 'Հաջորդ հարցը'}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  FlaskConical,
  AlertTriangle,
} from 'lucide-react';
import { QuizAttemptResult } from '../types/optics';
import { DIFFICULTY_META, TOPICS } from '../data/questions';
import { formatArmenianDate } from '../utils/storage';

const OPTION_LETTERS = ['Ա', 'Բ', 'Գ', 'Դ'] as const;

interface ResultsViewProps {
  result: QuizAttemptResult;
  onRetry: () => void;
  onOpenLab: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  result,
  onRetry,
  onOpenLab,
}) => {
  const [filter, setFilter] = useState<'all' | 'wrong' | 'correct'>('all');

  const filteredItems = result.questionSnapshots
    .map((q, idx) => ({ question: q, answer: result.answers[idx], index: idx }))
    .filter(({ answer }) => {
      if (!answer) return false;
      if (filter === 'wrong') return !answer.isCorrect;
      if (filter === 'correct') return answer.isCorrect;
      return true;
    });

  const scoreColor =
    result.grade.level === 'excellent'
      ? 'text-emerald-700'
      : result.grade.level === 'good'
        ? 'text-sky-700'
        : result.grade.level === 'satisfactory'
          ? 'text-amber-700'
          : 'text-rose-700';

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Primary Result Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-xl">
          <p className="text-xs font-medium text-slate-500 tabular-nums">
            Արդյունքի ամփոփագիր · {formatArmenianDate(result.completedAt)}
          </p>
          <h1 className={`text-2xl sm:text-3xl font-bold ${scoreColor}`}>
            {result.grade.label}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {result.grade.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-3">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Նորից փորձել
            </button>
            <button
              type="button"
              onClick={onOpenLab}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FlaskConical className="w-4 h-4 text-sky-700" />
              Կրկնել լաբորատորիայում
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6 sm:gap-8 md:border-l md:border-slate-200 md:pl-8 shrink-0">
          <div>
            <p className="text-xs text-slate-500">Վերջնական միավոր</p>
            <p className="text-4xl sm:text-5xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {result.score}
              <span className="text-xl text-slate-400">
                /{result.maxScore}
              </span>
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {result.percentage}% · 10-բալանոց սանդղակով՝{' '}
              <strong className="text-slate-800">
                {result.grade.tenPointEquivalent}
              </strong>
            </p>
          </div>
        </div>
      </div>

      {/* Numeric breakdown strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Ճիշտ պատասխաններ</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
              {result.correctCount}
            </p>
          </div>
          <CheckCircle2 className="w-7 h-7 text-emerald-600" />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Սխալ պատասխաններ</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-rose-700 mt-0.5">
              {result.wrongCount}
            </p>
          </div>
          <XCircle className="w-7 h-7 text-rose-600" />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500 mb-1.5">Ըստ բարդության</p>
          <div className="flex items-center justify-between text-xs sm:text-sm font-mono tabular-nums text-slate-800 gap-2">
            {result.difficultyAnalysis.map((d) => (
              <div key={d.difficulty}>
                <span className="font-sans text-slate-500 block text-[11px]">
                  {d.label}
                </span>
                <span className="font-semibold">
                  {d.correct}/{d.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Error Analysis Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Սխալների վերլուծություն ըստ թեմաների
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Ավտոմատ ծրագրային վերլուծություն՝ հիմնված քո ընտրած պատասխանների վրա։
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {result.topicAnalysis.map((topic) => (
            <div
              key={topic.topic}
              className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {topic.label}
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-700">
                  {topic.correct}/{topic.total} ({topic.accuracy}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full transition-transform origin-left ${
                    topic.wrong === 0
                      ? 'bg-emerald-600'
                      : topic.accuracy >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-600'
                  }`}
                  style={{ transform: `scaleX(${topic.accuracy / 100})` }}
                />
              </div>
              {topic.wrong > 0 ? (
                <p className="text-xs text-slate-700 leading-relaxed pt-1">
                  <span className="font-semibold text-rose-700">
                    Խորհուրդ ({topic.wrong} սխալ)՝
                  </span>{' '}
                  {topic.studyTip}
                </p>
              ) : (
                <p className="text-xs text-emerald-700 font-medium pt-1">
                  Այս թեմայում բոլոր հարցերին ճիշտ ես պատասխանել։
                </p>
              )}
            </div>
          ))}
        </div>

        {result.weakTopics.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-950 space-y-1">
              <p className="font-semibold">
                Առաջնային կրկնության թեմաներ՝{' '}
                {result.weakTopics
                  .slice(0, 3)
                  .map((t) => t.label)
                  .join(', ')}
              </p>
              <p className="text-xs sm:text-sm text-amber-900">
                Կենտրոնացի՛ր հենց այս թեմաների բանաձևերի և անկյունների չափման
                կանոնների վրա, ապա սեղմի՛ր «Նորից փորձել»։
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Detailed Question-by-Question Review */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Բոլոր պատասխանների վերանայում
          </h2>
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
            {(
              [
                { id: 'all', label: `Բոլորը (${result.totalQuestions})` },
                { id: 'wrong', label: `Սխալներ (${result.wrongCount})` },
                { id: 'correct', label: `Ճիշտ (${result.correctCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Այս զտիչով հարցեր չկան։
          </div>
        ) : (
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white overflow-hidden">
            {filteredItems.map(({ question, answer, index }) => (
              <div key={question.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-slate-800">
                      {index + 1}.
                    </span>
                    <span>{TOPICS[question.topic].label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{DIFFICULTY_META[question.difficulty].label}</span>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      answer.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {answer.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Ճիշտ է (+{answer.points} միավոր)</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Սխալ է (0 միավոր)</span>
                      </>
                    )}
                  </div>
                </div>

                <p className="text-sm sm:text-base font-medium text-slate-900 leading-relaxed">
                  {question.prompt}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <p className="text-slate-700">
                    Քո պատասխանը՝{' '}
                    <span
                      className={`font-semibold ${
                        answer.isCorrect ? 'text-emerald-800' : 'text-rose-800'
                      }`}
                    >
                      {OPTION_LETTERS[answer.selectedIndex]}.{' '}
                      {question.options[answer.selectedIndex]}
                    </span>
                  </p>
                  {!answer.isCorrect && (
                    <p className="text-slate-700">
                      Ճիշտ պատասխանը՝{' '}
                      <span className="font-semibold text-emerald-800">
                        {OPTION_LETTERS[question.correctIndex]}.{' '}
                        {question.options[question.correctIndex]}
                      </span>
                    </p>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 bg-slate-50 rounded-lg px-3.5 py-2.5 border border-slate-100">
                  <span className="font-mono text-slate-800 font-semibold mr-2">
                    {question.formula}
                  </span>
                  {question.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

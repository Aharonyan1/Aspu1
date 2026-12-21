import React from 'react';
import { ArrowRight, BookOpen, FlaskConical } from 'lucide-react';
import { TOPIC_ORDER, TOPICS } from '../data/questions';
import { OpticsDiagram } from './OpticsDiagram';
import { QuizAttemptResult } from '../types/optics';
import { formatArmenianDate } from '../utils/storage';

interface HomeViewProps {
  totalBankQuestions: number;
  lastAttempt: QuizAttemptResult | null;
  onStartQuiz: () => void;
  onOpenLab: () => void;
  onOpenTeacher: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  totalBankQuestions,
  lastAttempt,
  onStartQuiz,
  onOpenLab,
  onOpenTeacher,
}) => {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-sm font-medium text-sky-700">
            8-րդ դասարանի ֆիզիկա · Ինտերակտիվ վարժանք
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.16]">
            Օպտիկայի ինտերակտիվ վարժանք
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
            Ստուգի՛ր գիտելիքներդ լույսի անդրադարձման, բեկման, Սնելի օրենքի,
            հայելիների և բարակ ոսպնյակների թեմաներից։ Ամեն փորձում՝ 10 հարց
            հեշտից բարդ՝ հստակ ծրագրային գնահատմամբ։
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onStartQuiz}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm sm:text-base font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Սկսել վարժանքը
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenLab}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm sm:text-base font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FlaskConical className="w-4 h-4 text-sky-700" />
              Բացել լաբորատորիան
            </button>
          </div>

          {lastAttempt && (
            <p className="text-xs sm:text-sm text-slate-500 pt-1 tabular-nums">
              Վերջին փորձը՝{' '}
              <span className="font-semibold text-slate-800">
                {lastAttempt.score} / {lastAttempt.maxScore} միավոր
              </span>{' '}
              · {lastAttempt.grade.label} ·{' '}
              {formatArmenianDate(lastAttempt.completedAt)}
            </p>
          )}
        </div>

        {/* Live Optical Visual Anchor */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>Բարակ հավաքող ոսպնյակի ճառագայթային սխեմա</span>
              <span className="font-mono text-sky-700">1/F = 1/d + 1/f</span>
            </div>
            <OpticsDiagram
              config={{
                type: 'thin_lens',
                lensType: 'converging',
                focalLength: 20,
                objectDist: 36,
                unitLabel: 'սմ',
              }}
              revealResult={true}
              className="border-0 p-0 bg-transparent"
            />
          </div>
        </div>
      </section>

      {/* Clean KPI strip below hero split */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 py-6 gap-y-6 gap-x-4">
        <div className="sm:pr-4">
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
            {totalBankQuestions}
          </p>
          <p className="text-sm text-slate-600 mt-1">
            Ստուգված հարց հարցաշարում
          </p>
        </div>
        <div className="sm:px-4 lg:border-l lg:border-slate-200">
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
            10
          </p>
          <p className="text-sm text-slate-600 mt-1">
            Հարց ամեն փորձի ժամանակ
          </p>
        </div>
        <div className="sm:px-4 lg:border-l lg:border-slate-200">
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
            20
          </p>
          <p className="text-sm text-slate-600 mt-1">
            Առավելագույն միավոր (2 × 10)
          </p>
        </div>
        <div className="sm:pl-4 lg:border-l lg:border-slate-200">
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
            6
          </p>
          <p className="text-sm text-slate-600 mt-1">
            Օպտիկայի հիմնական թեմա
          </p>
        </div>
      </section>

      {/* Curriculum Topics */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Ընդգրկված թեմաներ և բանաձևեր
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Յուրաքանչյուր փորձը կազմվում է բոլոր 6 թեմաներից՝ բարդության աճող
              կարգով (Հեշտ → Միջին → Բարդ)։
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenTeacher}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900 cursor-pointer whitespace-nowrap shrink-0 self-start"
          >
            <BookOpen className="w-4 h-4" />
            Ուսուցչի բաժին
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOPIC_ORDER.map((topicId, idx) => {
            const topic = TOPICS[topicId];
            return (
              <div
                key={topicId}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-mono text-slate-500 tabular-nums">
                    0{idx + 1}. {topic.formula}
                  </p>
                  <h3 className="text-base font-semibold text-slate-900 mt-1.5">
                    {topic.label}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {topic.studyTip}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

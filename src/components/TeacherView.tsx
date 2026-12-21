import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DiagramType,
  Difficulty,
  Question,
  QuizAttemptResult,
  TopicId,
} from '../types/optics';
import { DIFFICULTY_META, TOPIC_ORDER, TOPICS } from '../data/questions';
import { formatArmenianDate, isValidQuestion } from '../utils/storage';
import { OpticsDiagram } from './OpticsDiagram';

const OPTION_LETTERS = ['Ա', 'Բ', 'Գ', 'Դ'] as const;

interface TeacherViewProps {
  questions: Question[];
  history: QuizAttemptResult[];
  onSaveQuestion: (question: Question, isNew: boolean) => void;
  onDeleteQuestion: (id: string) => void;
  onResetBank: () => void;
  onReplaceBank: (questions: Question[]) => void;
  onClearHistory: () => void;
}

const DIAGRAM_TYPE_LABELS: Record<DiagramType, string> = {
  reflection: 'Լույսի անդրադարձում',
  corner_mirror: 'Ուղիղ անկյան հայելիներ',
  refraction: 'Բեկում / Սնելի օրենք',
  plane_mirror: 'Հարթ հայելի',
  spherical_mirror: 'Գնդաձև հայելի',
  thin_lens: 'Բարակ ոսպնյակ',
};

function createEmptyQuestion(): Question {
  return {
    id: `custom-${Date.now()}`,
    topic: 'reflection',
    difficulty: 'easy',
    prompt: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    formula: '',
    explanation: '',
    diagram: {
      type: 'reflection',
      angleInc: 40,
    },
    isCustom: true,
  };
}

export const TeacherView: React.FC<TeacherViewProps> = ({
  questions,
  history,
  onSaveQuestion,
  onDeleteQuestion,
  onResetBank,
  onReplaceBank,
  onClearHistory,
}) => {
  const [tab, setTab] = useState<'questions' | 'history'>('questions');
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>(
    'all'
  );
  const [editing, setEditing] = useState<{
    question: Question;
    isNew: boolean;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return questions.filter((item) => {
      if (topicFilter !== 'all' && item.topic !== topicFilter) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter)
        return false;
      if (q) {
        const hay =
          `${item.prompt} ${item.explanation} ${item.formula} ${item.options.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [questions, searchQuery, topicFilter, difficultyFilter]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const openEditor = (question: Question, isNew: boolean) => {
    setFormError(null);
    setEditing({
      question: {
        ...question,
        options: [...question.options] as [string, string, string, string],
        diagram: { ...question.diagram },
      },
      isNew,
    });
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const draft = editing.question;

    if (!draft.prompt.trim()) {
      setFormError('Խնդրում ենք մուտքագրել հարցի տեքստը։');
      return;
    }
    if (draft.options.some((opt) => !opt.trim())) {
      setFormError('Բոլոր 4 պատասխանների տարբերակները պետք է լրացված լինեն։');
      return;
    }
    if (!draft.explanation.trim()) {
      setFormError('Խնդրում ենք մուտքագրել բացատրությունը։');
      return;
    }

    const cleaned: Question = {
      ...draft,
      prompt: draft.prompt.trim(),
      options: draft.options.map((o) => o.trim()) as [
        string,
        string,
        string,
        string,
      ],
      formula: draft.formula.trim() || TOPICS[draft.topic].formula,
      explanation: draft.explanation.trim(),
    };

    onSaveQuestion(cleaned, editing.isNew);
    setEditing(null);
    setFormError(null);
    showNotice(
      'success',
      editing.isNew
        ? 'Նոր հարցը հաջողությամբ ավելացվեց հարցաշարին։'
        : 'Հարցի փոփոխությունները պահպանվեցին։'
    );
  };

  const handleDelete = (id: string) => {
    if (questions.length <= 10) {
      showNotice(
        'error',
        'Հարցաշարում պետք է մնա առնվազն 10 հարց՝ լիարժեք վարժանք ապահովելու համար։'
      );
      return;
    }
    onDeleteQuestion(id);
    showNotice('success', 'Հարցը հեռացվեց հարցաշարից։');
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(questions, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'optika-8-harcashar.json';
    a.click();
    URL.revokeObjectURL(url);
    showNotice('success', 'Հարցաշարը ներբեռնվեց JSON ֆայլով։');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          showNotice('error', 'Անվավեր ֆայլի ձևաչափ։ Սպասվում է հարցերի ցուցակ։');
          return;
        }
        const valid = parsed.filter(isValidQuestion);
        if (valid.length < 10) {
          showNotice(
            'error',
            `Ֆայլում գտնվեց միայն ${valid.length} վավեր հարց։ Անհրաժեշտ է առնվազն 10։`
          );
          return;
        }
        onReplaceBank(valid);
        showNotice(
          'success',
          `Հաջողությամբ ներմուծվեց ${valid.length} հարց։`
        );
      } catch {
        showNotice('error', 'Չհաջողվեց կարդալ JSON ֆայլը։');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-sky-700 mb-1">
            Կառավարում և խմբագրում · Պահպանվում է բրաուզերում
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Ուսուցչի բաժին
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1 max-w-2xl">
            Դիտի՛ր բոլոր հարցերը, խմբագրի՛ր պատասխաններն ու բացատրությունները,
            ավելացրու՛ նոր առաջադրանքներ կամ վերանայի՛ր փորձերի պատմությունը։
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setTab('questions')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'questions'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Հարցաշար ({questions.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'history'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Փորձերի պատմություն ({history.length})
          </button>
        </div>
      </div>

      {/* Inline feedback banner */}
      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium flex items-center justify-between ${
            notice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-current opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Փակել ծանուցումը"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {tab === 'questions' ? (
        <div className="space-y-5">
          {/* Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Փնտրել հարց, բանաձև կամ բացատրություն…"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <select
                value={topicFilter}
                onChange={(e) =>
                  setTopicFilter(e.target.value as TopicId | 'all')
                }
                aria-label="Զտել ըստ թեմայի"
                className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-600"
              >
                <option value="all">Բոլոր թեմաները</option>
                {TOPIC_ORDER.map((tid) => (
                  <option key={tid} value={tid}>
                    {TOPICS[tid].label}
                  </option>
                ))}
              </select>

              <select
                value={difficultyFilter}
                onChange={(e) =>
                  setDifficultyFilter(e.target.value as Difficulty | 'all')
                }
                aria-label="Զտել ըստ բարդության"
                className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-600"
              >
                <option value="all">Բոլոր մակարդակները</option>
                <option value="easy">Հեշտ</option>
                <option value="medium">Միջին</option>
                <option value="hard">Բարդ</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEditor(createEmptyQuestion(), true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                Նոր հարց
              </button>
              <button
                type="button"
                onClick={handleExportJSON}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Արտահանել
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                Ներմուծել
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleImportJSON}
              />

              {confirmReset ? (
                <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 text-xs">
                  <span className="text-rose-800 font-medium">Վերականգնե՞լ 20-ը։</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetBank();
                      setConfirmReset(false);
                      showNotice(
                        'success',
                        'Վերականգնվել է սկզբնական 20 ստուգված հարցը։'
                      );
                    }}
                    className="font-semibold text-rose-700 underline cursor-pointer"
                  >
                    Այո
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-slate-600 cursor-pointer"
                  >
                    Ոչ
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Սկզբնականը
                </button>
              )}
            </div>
          </div>

          {/* Question List */}
          {filteredQuestions.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
              Ըստ ընտրված զտիչների հարցեր չեն գտնվել։
            </div>
          ) : (
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white overflow-hidden">
              {filteredQuestions.map((item, idx) => (
                <div key={item.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 flex-1 min-w-[240px]">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-800">
                          {idx + 1}.
                        </span>
                        <span>{TOPICS[item.topic].label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{DIFFICULTY_META[item.difficulty].label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-sky-700">
                          {item.formula}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                        {item.prompt}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditor(item, false)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Խմբագրել
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label="Ջնջել հարցը"
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs sm:text-sm">
                    {item.options.map((opt, oIdx) => {
                      const isCorrect = oIdx === item.correctIndex;
                      return (
                        <div
                          key={oIdx}
                          className={`rounded-lg px-3 py-2 border flex items-start gap-2 ${
                            isCorrect
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-950 font-medium'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="font-mono font-semibold shrink-0">
                            {OPTION_LETTERS[oIdx]}.
                          </span>
                          <span className="flex-1 leading-snug">{opt}</span>
                          {isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <span className="font-medium text-slate-800">
                      Բացատրություն՝
                    </span>{' '}
                    {item.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* History Tab */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Այս սարքում պահպանված վերջին {history.length} փորձերի արդյունքները։
            </p>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="text-xs font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
              >
                Մաքրել պատմությունը
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
              Դեռ ավարտված փորձեր չկան։ Սկսի՛ր վարժանքը՝ արդյունքներն այստեղ
              տեսնելու համար։
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Ամսաթիվ</th>
                    <th className="py-3 px-4 font-semibold">Միավոր</th>
                    <th className="py-3 px-4 font-semibold">Ճիշտ / Սխալ</th>
                    <th className="py-3 px-4 font-semibold">Գնահատական</th>
                    <th className="py-3 px-4 font-semibold">Թույլ թեմաներ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 px-4 text-slate-700 tabular-nums whitespace-nowrap">
                        {formatArmenianDate(item.completedAt)}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {item.score} / {item.maxScore}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">
                        <span className="text-emerald-700">
                          {item.correctCount}
                        </span>{' '}
                        /{' '}
                        <span className="text-rose-700">{item.wrongCount}</span>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 whitespace-nowrap">
                        {item.grade.label} ({item.grade.tenPointEquivalent})
                      </td>
                      <td className="py-3 px-4 text-slate-600 text-xs">
                        {item.weakTopics.length > 0
                          ? item.weakTopics.map((w) => w.label).join(', ')
                          : 'Բոլորը ճիշտ էին'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Question Edit / Create Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editing.isNew ? 'Ավելացնել նոր հարց' : 'Խմբագրել հարցը'}
        >
          <form
            onSubmit={handleSaveEditor}
            className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-xl p-5 sm:p-6 space-y-5 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editing.isNew ? 'Նոր հարցի ավելացում' : 'Հարցի խմբագրում'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Փակել"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Թեմա
                </label>
                <select
                  value={editing.question.topic}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      question: {
                        ...editing.question,
                        topic: e.target.value as TopicId,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {TOPIC_ORDER.map((tid) => (
                    <option key={tid} value={tid}>
                      {TOPICS[tid].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Բարդություն
                </label>
                <select
                  value={editing.question.difficulty}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      question: {
                        ...editing.question,
                        difficulty: e.target.value as Difficulty,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="easy">Հեշտ</option>
                  <option value="medium">Միջին</option>
                  <option value="hard">Բարդ</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Սխեմայի տեսակ
                </label>
                <select
                  value={editing.question.diagram.type}
                  onChange={(e) => {
                    const type = e.target.value as DiagramType;
                    setEditing({
                      ...editing,
                      question: {
                        ...editing.question,
                        diagram: { ...editing.question.diagram, type },
                      },
                    });
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {(Object.keys(DIAGRAM_TYPE_LABELS) as DiagramType[]).map(
                    (dt) => (
                      <option key={dt} value={dt}>
                        {DIAGRAM_TYPE_LABELS[dt]}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Հարցի տեքստը
              </label>
              <textarea
                rows={3}
                value={editing.question.prompt}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    question: { ...editing.question, prompt: e.target.value },
                  })
                }
                placeholder="Մուտքագրիր ֆիզիկայի հարցը…"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-700">
                4 տարբերակներ (նշի՛ր միայն 1 ճիշտ պատասխանը)
              </p>
              {editing.question.options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="correctIndex"
                    checked={editing.question.correctIndex === idx}
                    onChange={() =>
                      setEditing({
                        ...editing,
                        question: {
                          ...editing.question,
                          correctIndex: idx as 0 | 1 | 2 | 3,
                        },
                      })
                    }
                    className="w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
                    aria-label={`Տարբերակ ${OPTION_LETTERS[idx]}-ն ճիշտ է`}
                  />
                  <span className="font-mono text-xs font-semibold text-slate-600 w-4 shrink-0">
                    {OPTION_LETTERS[idx]}.
                  </span>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...editing.question.options] as [
                        string,
                        string,
                        string,
                        string,
                      ];
                      next[idx] = e.target.value;
                      setEditing({
                        ...editing,
                        question: { ...editing.question, options: next },
                      });
                    }}
                    placeholder={`Պատասխան ${OPTION_LETTERS[idx]}`}
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Բանաձև / օրենք
                </label>
                <input
                  type="text"
                  value={editing.question.formula}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      question: {
                        ...editing.question,
                        formula: e.target.value,
                      },
                    })
                  }
                  placeholder="Օրինակ՝ 1/F = 1/d + 1/f"
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Բացատրություն (ցուցադրվում է պատասխանից հետո)
                </label>
                <textarea
                  rows={3}
                  value={editing.question.explanation}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      question: {
                        ...editing.question,
                        explanation: e.target.value,
                      },
                    })
                  }
                  placeholder="Բացատրի՛ր լուծման քայլերը…"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>

            {/* Live diagram preview */}
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1.5">
                Սխեմայի նախադիտում
              </p>
              <OpticsDiagram
                config={editing.question.diagram}
                revealResult={true}
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium cursor-pointer"
              >
                Չեղարկել
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold cursor-pointer"
              >
                Պահպանել հարցը
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};

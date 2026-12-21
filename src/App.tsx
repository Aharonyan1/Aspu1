import { useCallback, useState } from 'react';
import { Menu, X } from 'lucide-react';
import {
  AnswerRecord,
  AppView,
  Question,
  QuizAttemptResult,
} from './types/optics';
import {
  buildAttemptQuestions,
  evaluateAnswer,
  finalizeAttemptResult,
} from './utils/grading';
import {
  clearAttemptHistory,
  loadAttemptHistory,
  loadQuestions,
  resetQuestionsToDefault,
  saveAttemptHistory,
  saveQuestions,
} from './utils/storage';
import { HomeView } from './components/HomeView';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import { OpticsLab } from './components/OpticsLab';
import { TeacherView } from './components/TeacherView';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [questions, setQuestions] = useState<Question[]>(() => loadQuestions());
  const [history, setHistory] = useState<QuizAttemptResult[]>(() =>
    loadAttemptHistory()
  );

  // Active quiz session state
  const [attemptQuestions, setAttemptQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [lastResult, setLastResult] = useState<QuizAttemptResult | null>(() => {
    const existing = loadAttemptHistory();
    return existing[0] ?? null;
  });

  const startNewQuiz = useCallback(
    (sourcePool: Question[] = questions) => {
      const selected = buildAttemptQuestions(sourcePool, 10);
      setAttemptQuestions(selected);
      setCurrentIndex(0);
      setAnswers([]);
      setView('quiz');
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [questions]
  );

  const handleSelectAnswer = useCallback(
    (optionIndex: number) => {
      setAnswers((prev) => {
        if (prev[currentIndex]) return prev;
        const currentQ = attemptQuestions[currentIndex];
        if (!currentQ) return prev;
        const evaluated = evaluateAnswer(currentQ, optionIndex);
        const next = [...prev];
        next[currentIndex] = evaluated;
        return next;
      });
    },
    [attemptQuestions, currentIndex]
  );

  const handleNext = useCallback(() => {
    if (currentIndex < attemptQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const result = finalizeAttemptResult(attemptQuestions, answers);
      setLastResult(result);
      const updatedHistory = [result, ...history].slice(0, 30);
      setHistory(updatedHistory);
      saveAttemptHistory(updatedHistory);
      setView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [attemptQuestions, answers, currentIndex, history]);

  const handleSaveQuestion = (updated: Question, isNew: boolean) => {
    const next = isNew
      ? [...questions, updated]
      : questions.map((q) => (q.id === updated.id ? updated : q));
    setQuestions(next);
    saveQuestions(next);
  };

  const handleDeleteQuestion = (id: string) => {
    const next = questions.filter((q) => q.id !== id);
    setQuestions(next);
    saveQuestions(next);
  };

  const handleResetBank = () => {
    const defaults = resetQuestionsToDefault();
    setQuestions(defaults);
  };

  const handleReplaceBank = (next: Question[]) => {
    setQuestions(next);
    saveQuestions(next);
  };

  const handleClearHistory = () => {
    clearAttemptHistory();
    setHistory([]);
    setLastResult(null);
  };

  const navigateTo = (target: AppView) => {
    if (target === 'quiz' && attemptQuestions.length === 0) {
      startNewQuiz();
      return;
    }
    setView(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Գլխավոր' },
    { id: 'quiz', label: 'Վարժանք' },
    { id: 'lab', label: 'Լաբորատորիա' },
    { id: 'teacher', label: 'Ուսուցիչ' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#0F172A]">
      {/* Strict 3-zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="mx-auto max-w-6xl h-16 px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark only */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Օպտիկա 8
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
            aria-label="Հիմնական նավիգացիա"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  view === item.id ||
                  (item.id === 'quiz' && view === 'results')
                    ? 'border-sky-700 text-slate-900'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => startNewQuiz()}
              className="px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Նոր փորձ
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Բացել մենյուն"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile dropdown navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-2 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                  view === item.id
                    ? 'bg-sky-50 text-sky-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            totalBankQuestions={questions.length}
            lastAttempt={lastResult}
            onStartQuiz={() => startNewQuiz()}
            onOpenLab={() => navigateTo('lab')}
            onOpenTeacher={() => navigateTo('teacher')}
          />
        )}

        {view === 'quiz' && (
          <QuizView
            questions={attemptQuestions}
            currentIndex={currentIndex}
            answers={answers}
            onSelectAnswer={handleSelectAnswer}
            onNext={handleNext}
            onRestart={() => startNewQuiz()}
          />
        )}

        {view === 'results' &&
          (lastResult ? (
            <ResultsView
              result={lastResult}
              onRetry={() => startNewQuiz()}
              onOpenLab={() => navigateTo('lab')}
            />
          ) : (
            <HomeView
              totalBankQuestions={questions.length}
              lastAttempt={lastResult}
              onStartQuiz={() => startNewQuiz()}
              onOpenLab={() => navigateTo('lab')}
              onOpenTeacher={() => navigateTo('teacher')}
            />
          ))}

        {view === 'lab' && <OpticsLab />}

        {view === 'teacher' && (
          <TeacherView
            questions={questions}
            history={history}
            onSaveQuestion={handleSaveQuestion}
            onDeleteQuestion={handleDeleteQuestion}
            onResetBank={handleResetBank}
            onReplaceBank={handleReplaceBank}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>Օպտիկայի ինտերակտիվ վարժանք · 8-րդ դասարանի ֆիզիկա</p>
          <p>Տվյալները պահպանվում են միայն քո բրաուզերում</p>
        </div>
      </footer>
    </div>
  );
}

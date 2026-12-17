import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudCheck,
  FileQuestion,
  LayoutList,
  Loader2,
  RotateCcw,
  Save,
  Send,
  Square,
  XCircle,
} from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';
import {
  SOFTWARE_TESTING_QUESTIONS,
  SOFTWARE_TESTING_QUESTION_TYPES,
  SOFTWARE_TESTING_SETS,
  SOFTWARE_TESTING_TYPE_LABELS,
} from './softwareTestingQuestions';

const TYPE_ORDER = [
  SOFTWARE_TESTING_QUESTION_TYPES.SINGLE_CHOICE,
  SOFTWARE_TESTING_QUESTION_TYPES.MULTIPLE_CHOICE,
  SOFTWARE_TESTING_QUESTION_TYPES.TRUE_FALSE,
  SOFTWARE_TESTING_QUESTION_TYPES.FILL_BLANK,
  SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE,
];
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const formatElapsedTime = (seconds) => {
  const hours = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const minutes = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const remainingSeconds = (seconds % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}:${remainingSeconds}`;
};

const normalizeAnswer = (value) => String(value ?? '').trim();

const arraysEqual = (left = [], right = []) => {
  if (left.length !== right.length) return false;
  const sortedLeft = [...left].sort();
  const sortedRight = [...right].sort();
  return sortedLeft.every((item, index) => item === sortedRight[index]);
};

const getBlankAnswers = (answer, expectedCount) =>
  Array.from({ length: expectedCount }, (_, index) => answer?.[index] ?? '');

const isQuestionAnswered = (question, answer) => {
  if (question.type === SOFTWARE_TESTING_QUESTION_TYPES.MULTIPLE_CHOICE) {
    return Array.isArray(answer) && answer.length > 0;
  }

  if (question.type === SOFTWARE_TESTING_QUESTION_TYPES.FILL_BLANK) {
    return getBlankAnswers(answer, question.answer.length).every(
      (item) => normalizeAnswer(item).length > 0,
    );
  }

  return normalizeAnswer(answer).length > 0;
};

const isObjectiveCorrect = (question, answer) => {
  if (question.type === SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE) return false;
  if (!isQuestionAnswered(question, answer)) return false;

  if (question.type === SOFTWARE_TESTING_QUESTION_TYPES.MULTIPLE_CHOICE) {
    return arraysEqual(answer, question.answer);
  }

  if (question.type === SOFTWARE_TESTING_QUESTION_TYPES.FILL_BLANK) {
    const userAnswers = getBlankAnswers(answer, question.answer.length);
    return question.answer.every(
      (correctAnswer, index) => normalizeAnswer(userAnswers[index]) === normalizeAnswer(correctAnswer),
    );
  }

  return normalizeAnswer(answer) === normalizeAnswer(question.answer);
};

const formatCorrectAnswer = (question) => {
  if (Array.isArray(question.answer)) return question.answer.join('、');
  return question.answer || '题库未提供参考答案';
};

const serializeAnswer = (value) => {
  if (Array.isArray(value)) return value.map((item) => normalizeAnswer(item)).join(',');
  return String(value ?? '');
};

const calculateScore = (correctCount, totalCount) => {
  if (!totalCount) return 0;
  return Number(((correctCount / totalCount) * 100).toFixed(2));
};

const SoftwareTestingSetExam = ({ set }) => {
  const questions = useMemo(
    () => SOFTWARE_TESTING_QUESTIONS.filter((question) => question.setId === set.setId),
    [set.setId],
  );
  const [currentIndex, setCurrentIndex] = useState(() => {
    const practiceQuestionId = sessionStorage.getItem('softwareTestingPracticeQuestionId');
    sessionStorage.removeItem('softwareTestingPracticeQuestionId');
    const practiceIndex = questions.findIndex((question) => question.id === practiceQuestionId);
    return practiceIndex >= 0 ? practiceIndex : 0;
  });
  const [answers, setAnswers] = useState({});
  const [selfAssessments, setSelfAssessments] = useState({});
  const [viewMode, setViewMode] = useState('single');
  const [submitted, setSubmitted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [savingResult, setSavingResult] = useState(false);
  const [saveResult, setSaveResult] = useState(null);
  const [saveError, setSaveError] = useState('');

  const currentQuestion = questions[currentIndex];

  const answeredCount = useMemo(
    () => questions.filter((question) => isQuestionAnswered(question, answers[question.id])).length,
    [answers, questions],
  );

  const objectiveCorrectCount = useMemo(
    () =>
      questions.filter(
        (question) =>
          question.type !== SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE &&
          isObjectiveCorrect(question, answers[question.id]),
      ).length,
    [answers, questions],
  );

  const subjectiveQuestions = useMemo(
    () => questions.filter((question) => question.type === SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE),
    [questions],
  );
  const subjectiveAssessedCount = subjectiveQuestions.filter(
    (question) => typeof selfAssessments[question.id] === 'boolean',
  ).length;
  const subjectiveCorrectCount = subjectiveQuestions.filter(
    (question) => selfAssessments[question.id] === true,
  ).length;
  const correctCount = objectiveCorrectCount + subjectiveCorrectCount;
  const score = calculateScore(correctCount, questions.length);

  const typeStats = useMemo(
    () =>
      TYPE_ORDER.filter((type) => set.typeCounts[type] > 0).map((type) => {
        const typeQuestions = questions.filter((question) => question.type === type);
        return {
          type,
          label: SOFTWARE_TESTING_TYPE_LABELS[type],
          count: typeQuestions.length,
          answered: typeQuestions.filter((question) => isQuestionAnswered(question, answers[question.id]))
            .length,
        };
      }),
    [answers, questions, set.typeCounts],
  );

  const reviewQuestions = useMemo(
    () =>
      submitted
        ? questions.filter((question) => {
            if (question.type === SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE) {
              return selfAssessments[question.id] === false;
            }
            return (
              isQuestionAnswered(question, answers[question.id]) &&
              !isObjectiveCorrect(question, answers[question.id])
            );
          })
        : [],
    [answers, questions, selfAssessments, submitted],
  );

  useEffect(() => {
    if (submitted) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [submitted]);

  const goToQuestion = (index) => {
    const nextIndex = Math.min(questions.length - 1, Math.max(0, index));
    setCurrentIndex(nextIndex);
    if (viewMode === 'preview') {
      window.requestAnimationFrame(() => {
        document
          .getElementById(`software-testing-question-${questions[nextIndex].id}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const updateAnswer = (question, value) => {
    if (submitted) return;
    setAnswers((current) => ({ ...current, [question.id]: value }));
  };

  const handleChoice = (question, letter) => {
    if (submitted) return;

    if (question.type === SOFTWARE_TESTING_QUESTION_TYPES.MULTIPLE_CHOICE) {
      const selected = answers[question.id] ?? [];
      const next = selected.includes(letter)
        ? selected.filter((item) => item !== letter)
        : [...selected, letter].sort();
      updateAnswer(question, next);
      return;
    }

    updateAnswer(question, letter);
  };

  const handleBlankAnswer = (question, blankIndex, value) => {
    const current = getBlankAnswers(answers[question.id], question.answer.length);
    current[blankIndex] = value;
    updateAnswer(question, current);
  };

  const handleSubmit = () => {
    if (!window.confirm(`本卷已答 ${answeredCount} / ${questions.length} 题，确定交卷吗？`)) return;
    setSubmitted(true);
  };

  const handleSelfAssessment = (questionId, correct) => {
    setSelfAssessments((current) => ({ ...current, [questionId]: correct }));
    setSaveResult(null);
    setSaveError('');
  };

  const handleRestart = () => {
    if (!window.confirm('确定重新开始本套练习吗？当前页面中的作答和自评会被清空。')) return;
    setAnswers({});
    setSelfAssessments({});
    setSubmitted(false);
    setElapsedSeconds(0);
    setCurrentIndex(0);
    setSaveResult(null);
    setSaveError('');
  };

  const handleSaveResult = async () => {
    if (subjectiveAssessedCount !== subjectiveQuestions.length) {
      const firstUnassessedIndex = questions.findIndex(
        (question) =>
          question.type === SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE &&
          typeof selfAssessments[question.id] !== 'boolean',
      );
      if (firstUnassessedIndex >= 0) goToQuestion(firstUnassessedIndex);
      alert(`请先完成本套全部简答题自评：${subjectiveAssessedCount} / ${subjectiveQuestions.length}`);
      return;
    }

    setSavingResult(true);
    setSaveError('');
    try {
      const payload = {
        durationSeconds: elapsedSeconds,
        answers: questions.map((question) => {
          const subjective = question.type === SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE;
          const correct = subjective
            ? selfAssessments[question.id] === true
            : isObjectiveCorrect(question, answers[question.id]);
          return {
            questionId: question.id,
            questionNumber: question.globalNumber,
            setId: set.setId,
            setOrder: set.order,
            setTitle: set.title,
            questionType: question.type,
            content: question.stem,
            options: question.options,
            userAnswer: serializeAnswer(answers[question.id]),
            correctAnswer: serializeAnswer(question.answer),
            analysis: question.analysis,
            correct,
            selfAssessed: subjective && typeof selfAssessments[question.id] === 'boolean',
          };
        }),
      };
      const { data } = await axiosInstance.post(
        `/software-testing-exam/sets/${set.setId}/submit`,
        payload,
      );
      setSaveResult(data);
    } catch (error) {
      setSaveError(error.response?.data?.message || error.message || '保存失败，请稍后重试');
    } finally {
      setSavingResult(false);
    }
  };

  const renderAnswerInput = (question) => {
    const answer = answers[question.id];

    if (question.type === SOFTWARE_TESTING_QUESTION_TYPES.FILL_BLANK) {
      const blankAnswers = getBlankAnswers(answer, question.answer.length);
      return (
        <div className="space-y-3">
          {question.answer.map((_, index) => (
            <label key={`${question.id}-blank-${index}`} className="block">
              <span className="mb-1 block text-xs font-semibold text-[#5E5C57]">
                {question.answer.length > 1 ? `第 ${index + 1} 空` : '答案'}
              </span>
              <input
                value={blankAnswers[index]}
                disabled={submitted}
                onChange={(event) => handleBlankAnswer(question, index, event.target.value)}
                className="sf-input text-base"
                placeholder="填写答案"
              />
            </label>
          ))}
        </div>
      );
    }

    if (question.type === SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE) {
      return (
        <textarea
          value={answer ?? ''}
          disabled={submitted}
          maxLength={2000}
          onChange={(event) => updateAnswer(question, event.target.value)}
          rows={8}
          className="sf-textarea resize-y text-base leading-7"
          placeholder="在此填写答案"
        />
      );
    }

    return (
      <div className="space-y-3">
        {question.options.map((option, index) => {
          const letter =
            question.type === SOFTWARE_TESTING_QUESTION_TYPES.TRUE_FALSE
              ? option
              : OPTION_LETTERS[index];
          const selected =
            question.type === SOFTWARE_TESTING_QUESTION_TYPES.MULTIPLE_CHOICE
              ? (answer ?? []).includes(letter)
              : answer === letter;
          const correctAfterSubmit =
            submitted &&
            (question.type === SOFTWARE_TESTING_QUESTION_TYPES.MULTIPLE_CHOICE
              ? question.answer.includes(letter)
              : question.answer === letter);

          return (
            <button
              type="button"
              key={`${question.id}-${letter}`}
              disabled={submitted}
              onClick={() => handleChoice(question, letter)}
              className={`flex w-full items-start gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition disabled:cursor-default ${
                correctAfterSubmit
                  ? 'border-[#7EBA7A] bg-[#E2F0DF]/75 text-[#151514]'
                  : selected
                    ? 'border-[#E0A21B] bg-[#FDF4DC] text-[#151514]'
                    : 'border-[rgba(21,21,20,0.08)] bg-[#FAF9F6] text-[#5E5C57] hover:border-[#E0A21B]/60 hover:bg-[#FDF4DC]/45'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                  correctAfterSubmit
                    ? 'bg-[#356336] text-white'
                    : selected
                      ? 'bg-[#151514] text-white'
                      : 'border border-[rgba(21,21,20,0.12)] bg-white text-[#5E5C57]'
                }`}
              >
                {question.type === SOFTWARE_TESTING_QUESTION_TYPES.TRUE_FALSE
                  ? option
                  : OPTION_LETTERS[index]}
              </span>
              <span className="min-w-0 flex-1 whitespace-pre-wrap leading-7 text-[#151514]">{option}</span>
            </button>
          );
        })}
      </div>
    );
  };

  const renderQuestionResult = (question) => {
    if (!submitted) return null;

    if (question.type === SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE) {
      const assessment = selfAssessments[question.id];
      return (
        <div className="mt-6 space-y-4 rounded-2xl border border-[#F4BF3A]/35 bg-[#FDF4DC] p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5C4308]">
              <FileQuestion className="h-4 w-4" />
              参考答案
            </div>
            <p className="mt-2 whitespace-pre-wrap rounded-2xl bg-white p-3.5 text-sm leading-7 text-[#151514]">
              {formatCorrectAnswer(question)}
            </p>
          </div>
          <div>
            <div className="mb-2 text-xs font-semibold text-[#5C4308]">自评结果</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleSelfAssessment(question.id, true)}
                className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                  assessment === true
                    ? 'border-[#356336] bg-[#356336] text-white'
                    : 'border-[#7EBA7A]/50 bg-white text-[#356336] hover:bg-[#E2F0DF]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                自评正确
              </button>
              <button
                type="button"
                onClick={() => handleSelfAssessment(question.id, false)}
                className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                  assessment === false
                    ? 'border-[#A35433] bg-[#A35433] text-white'
                    : 'border-[#A35433]/35 bg-white text-[#A35433] hover:bg-[#FCECE4]'
                }`}
              >
                <XCircle className="h-4 w-4" />
                自评错误
              </button>
            </div>
          </div>
        </div>
      );
    }

    const correct = isObjectiveCorrect(question, answers[question.id]);
    return (
      <div
        className={`mt-6 rounded-2xl border p-4 ${
          correct ? 'border-[#7EBA7A]/40 bg-[#E2F0DF]/65' : 'border-[#A35433]/30 bg-[#FCECE4]/70'
        }`}
      >
        <div
          className={`mb-2 flex items-center gap-2 font-semibold ${
            correct ? 'text-[#356336]' : 'text-[#A35433]'
          }`}
        >
          {correct ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
          {correct ? '回答正确' : '回答错误'}
        </div>
        <p className="text-sm leading-6 text-[#5E5C57]">
          正确答案：<span className="font-semibold text-[#151514]">{formatCorrectAnswer(question)}</span>
        </p>
        {question.analysis && (
          <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#5E5C57]">
            {question.analysis}
          </p>
        )}
      </div>
    );
  };

  const renderQuestionCard = (question, index) => (
    <div id={`software-testing-question-${question.id}`} key={question.id} className="sf-card scroll-mt-20 p-6 sm:p-7">
      <div className="mb-5 border-b border-[rgba(21,21,20,0.065)] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="sf-pill is-sage is-sm">{SOFTWARE_TESTING_TYPE_LABELS[question.type]}</span>
          <span className="sf-pill is-sm">本卷第 {index + 1} 题</span>
          <span className="sf-pill is-sm">原题号 {question.numberInSet}</span>
        </div>
        <h2 className="mt-4 whitespace-pre-wrap text-lg font-semibold leading-8 text-[#151514] sm:text-xl">
          {index + 1}. {question.stem}
        </h2>
      </div>

      {renderAnswerInput(question)}
      {renderQuestionResult(question)}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="sf-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <Link
              to="/software-testing-exam"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E5C57] hover:text-[#151514]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回套卷选择
            </Link>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="sf-pill is-sage is-sm">
                <BookOpen className="h-3.5 w-3.5" />
                第 {set.order} 套 · 软件测试
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#151514] sm:text-3xl">
              {set.title}
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#FDF4DC] px-4 py-3">
              <div className="text-xs font-medium text-[#5C4308]">已答</div>
              <div className="sf-num mt-1 text-lg font-bold text-[#151514]">
                {answeredCount} / {questions.length}
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAF9F6] px-4 py-3 border border-[rgba(21,21,20,0.065)]">
              <div className="text-xs font-medium text-[#8E8B84]">正确</div>
              <div className="sf-num mt-1 text-lg font-bold text-[#151514]">
                {submitted ? correctCount : '—'}
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAF9F6] px-4 py-3 border border-[rgba(21,21,20,0.065)]">
              <div className="flex items-center gap-1 text-xs font-medium text-[#8E8B84]">
                <Clock className="h-3.5 w-3.5" />
                已用时
              </div>
              <div className="sf-num mt-1 font-mono text-lg font-bold text-[#151514]">
                {formatElapsedTime(elapsedSeconds)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="min-w-0 space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {typeStats.map((item) => (
              <div key={item.type} className="sf-card p-3.5">
                <div className="text-xs font-semibold text-[#5E5C57]">{item.label}</div>
                <div className="mt-2 flex items-end justify-between">
                  <span className="sf-num text-xl font-bold text-[#151514]">{item.count}</span>
                  <span className="sf-num text-xs text-[#8E8B84]">
                    {item.answered}/{item.count}
                  </span>
                </div>
                <div className="sf-prog-track mt-2">
                  <div
                    className="sf-prog-fill is-sage"
                    style={{ width: `${item.count ? (item.answered / item.count) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="sf-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm font-semibold text-[#151514]">答题显示方式</div>
            <div className="sf-segmented">
              <button
                type="button"
                onClick={() => setViewMode('single')}
                className={`sf-segmented-btn ${viewMode === 'single' ? 'is-on' : ''}`}
              >
                <Square className="h-3.5 w-3.5" />
                单题模式
              </button>
              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className={`sf-segmented-btn ${viewMode === 'preview' ? 'is-on' : ''}`}
              >
                <LayoutList className="h-3.5 w-3.5" />
                整卷预览
              </button>
            </div>
          </div>

          {submitted && (
            <div
              data-testid="software-testing-score-report"
              className="sf-card border-[#7EBA7A]/40 bg-[#E2F0DF]/70 p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-lg font-bold text-[#356336]">
                    <Award className="h-5 w-5" />
                    本卷成绩
                  </div>
                  <p className="mt-1 text-sm text-[#356336]">
                    客观题答对 {objectiveCorrectCount} 题；简答题自评 {subjectiveAssessedCount} /{' '}
                    {subjectiveQuestions.length}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[#356336]">当前分数</div>
                  <div data-testid="software-testing-final-score" className="sf-num text-4xl font-bold text-[#151514]">
                    {score}
                  </div>
                </div>
              </div>
              <div className="mt-4 border-t border-[#7EBA7A]/30 pt-4">
                {saveResult ? (
                  <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#356336]">
                    <CloudCheck className="h-4 w-4" />
                    成绩与错题本已保存，记录编号 #{saveResult.recordId}，本次保存错题{' '}
                    {saveResult.wrongQuestionsSaved} 道
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={savingResult || subjectiveAssessedCount !== subjectiveQuestions.length}
                    onClick={handleSaveResult}
                    className="sf-btn-dark"
                  >
                    {savingResult ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {savingResult ? '保存中…' : '保存成绩与错题本'}
                  </button>
                )}
                {saveError && (
                  <p className="mt-2 rounded-2xl bg-[#FCECE4] px-3 py-2 text-sm text-[#A35433]">
                    {saveError}
                  </p>
                )}
              </div>
              {reviewQuestions.length > 0 && (
                <div className="mt-4 rounded-2xl bg-white/90 p-3.5">
                  <div className="mb-2 text-xs font-semibold text-[#5E5C57]">错题回顾</div>
                  <div className="flex flex-wrap gap-2">
                    {reviewQuestions.map((question) => {
                      const index = questions.findIndex((item) => item.id === question.id);
                      return (
                        <button
                          key={question.id}
                          type="button"
                          onClick={() => goToQuestion(index)}
                          className="sf-pill is-sm is-over"
                        >
                          第 {index + 1} 题
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {viewMode === 'single' ? (
            <>
              {renderQuestionCard(currentQuestion, currentIndex)}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => goToQuestion(currentIndex - 1)}
                  disabled={currentIndex === 0}
                  className="sf-btn-soft"
                >
                  <ChevronLeft className="h-4 w-4" />
                  上一题
                </button>
                <button
                  type="button"
                  onClick={() => goToQuestion(currentIndex + 1)}
                  disabled={currentIndex === questions.length - 1}
                  className="sf-btn-soft"
                >
                  下一题
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {questions.map((question, index) => renderQuestionCard(question, index))}
            </div>
          )}

          <div className="sf-card flex flex-col justify-center gap-3 p-4 sm:flex-row">
            <button type="button" onClick={handleRestart} className="sf-btn-soft">
              <RotateCcw className="h-4 w-4" />
              重新开始
            </button>
            {!submitted && (
              <button
                type="button"
                data-action="submit-software-testing-exam"
                onClick={handleSubmit}
                className="sf-btn-dark"
              >
                <Send className="h-4 w-4" />
                交卷
              </button>
            )}
          </div>
        </section>

        <aside className="space-y-4 xl:sticky xl:top-6 xl:max-h-[calc(100vh-4rem)] xl:self-start xl:overflow-y-auto xl:pr-1">
          <div className="sf-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-[#151514]">
                <CheckSquare className="h-4 w-4 text-[#356336]" />
                本卷答题卡
              </div>
              <span className="sf-num text-xs font-semibold text-[#8E8B84]">
                {answeredCount} / {questions.length}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-2 sm:grid-cols-10 xl:grid-cols-7">
              {questions.map((question, index) => {
                const active = index === currentIndex;
                const answered = isQuestionAnswered(question, answers[question.id]);
                const objectiveCorrect =
                  submitted &&
                  question.type !== SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE &&
                  isObjectiveCorrect(question, answers[question.id]);
                const objectiveWrong =
                  submitted &&
                  question.type !== SOFTWARE_TESTING_QUESTION_TYPES.SUBJECTIVE &&
                  answered &&
                  !objectiveCorrect;
                const assessment = selfAssessments[question.id];
                return (
                  <button
                    key={question.id}
                    type="button"
                    title={`本卷第 ${index + 1} 题，原题号 ${question.numberInSet}`}
                    onClick={() => goToQuestion(index)}
                    className={`sf-num aspect-square rounded-xl border text-xs font-bold transition ${
                      active
                        ? 'border-[#151514] bg-[#151514] text-white'
                        : objectiveCorrect || assessment === true
                          ? 'border-[#7EBA7A] bg-[#E2F0DF] text-[#356336]'
                          : objectiveWrong || assessment === false
                            ? 'border-[#A35433]/40 bg-[#FCECE4] text-[#A35433]'
                            : answered
                              ? 'border-[#E0A21B]/50 bg-[#FDF4DC] text-[#5C4308]'
                              : 'border-[rgba(21,21,20,0.08)] bg-[#FAF9F6] text-[#5E5C57] hover:border-[#E0A21B]'
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sf-card is-warm p-5 text-xs leading-6 text-[#5C4308]">
            <div className="mb-1 flex items-center gap-1.5 font-bold text-[#151514]">
              <AlertTriangle className="h-4 w-4 text-[#E0A21B]" />
              评分说明
            </div>
            客观题自动判分；简答题交卷后自评；最终按正确题数 ÷ {questions.length} × 100 计算。
          </div>
        </aside>
      </div>
    </div>
  );
};

const SoftwareTestingExam = () => {
  const { setId } = useParams();
  const set = SOFTWARE_TESTING_SETS.find((item) => item.setId === setId);

  if (!set) {
    return <Navigate to="/software-testing-exam" replace />;
  }

  return <SoftwareTestingSetExam key={set.setId} set={set} />;
};

export default SoftwareTestingExam;

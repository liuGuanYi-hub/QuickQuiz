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
  PROJECT_MANAGEMENT_CHAPTERS,
  PROJECT_MANAGEMENT_QUESTIONS,
  PROJECT_MANAGEMENT_QUESTION_TYPES,
} from './projectManagementQuestions';
import {
  calculateProjectManagementScore,
  isProjectManagementObjectiveCorrect,
  isProjectManagementQuestionAnswered,
} from './projectManagementExamUtils';

const TYPE_LABELS = {
  [PROJECT_MANAGEMENT_QUESTION_TYPES.SINGLE_CHOICE]: '单选题',
  [PROJECT_MANAGEMENT_QUESTION_TYPES.TRUE_FALSE]: '判断题',
  [PROJECT_MANAGEMENT_QUESTION_TYPES.SUBJECTIVE]: '填空 / 简答题',
};
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const formatElapsedTime = (seconds) => {
  const hours = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const minutes = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const remainingSeconds = (seconds % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}:${remainingSeconds}`;
};

const ProjectManagementChapterExam = ({ chapter }) => {
  const questions = useMemo(
    () => PROJECT_MANAGEMENT_QUESTIONS.filter((question) => question.module === chapter.title),
    [chapter.title],
  );
  const [currentIndex, setCurrentIndex] = useState(() => {
    const practiceQuestionId = sessionStorage.getItem('projectManagementPracticeQuestionId');
    sessionStorage.removeItem('projectManagementPracticeQuestionId');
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
    () =>
      questions.filter((question) =>
        isProjectManagementQuestionAnswered(question, answers[question.id]),
      ).length,
    [answers, questions],
  );
  const objectiveCorrectCount = useMemo(
    () =>
      questions.filter(
        (question) =>
          question.type !== PROJECT_MANAGEMENT_QUESTION_TYPES.SUBJECTIVE &&
          isProjectManagementObjectiveCorrect(question, answers[question.id]),
      ).length,
    [answers, questions],
  );
  const subjectiveAssessedCount = useMemo(
    () =>
      questions.filter(
        (question) =>
          question.type === PROJECT_MANAGEMENT_QUESTION_TYPES.SUBJECTIVE &&
          question.scored &&
          typeof selfAssessments[question.id] === 'boolean',
      ).length,
    [questions, selfAssessments],
  );
  const subjectiveCorrectCount = useMemo(
    () => Object.values(selfAssessments).filter((value) => value === true).length,
    [selfAssessments],
  );
  const score = calculateProjectManagementScore(
    objectiveCorrectCount + subjectiveCorrectCount,
    chapter.scoredCount,
  );
  const unscoredCount = chapter.totalCount - chapter.scoredCount;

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
          .getElementById(`pm-question-${questions[nextIndex].id}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const updateAnswer = (question, value) => {
    if (submitted) return;
    setAnswers((current) => ({ ...current, [question.id]: value }));
  };

  const handleSubmit = () => {
    if (
      !window.confirm(
        `本卷已答 ${answeredCount} / ${questions.length} 题，交卷后将进入主观题自评，确定交卷吗？`,
      )
    ) {
      return;
    }
    setSubmitted(true);
  };

  const handleSelfAssessment = (questionId, correct) => {
    setSelfAssessments((current) => ({ ...current, [questionId]: correct }));
    setSaveResult(null);
    setSaveError('');
  };

  const handleRestart = () => {
    if (!window.confirm('确定重新开始本套章节卷吗？当前页面中的作答和自评会被清空。')) return;
    setAnswers({});
    setSelfAssessments({});
    setSubmitted(false);
    setElapsedSeconds(0);
    setCurrentIndex(0);
    setSaveResult(null);
    setSaveError('');
  };

  const handleSaveResult = async () => {
    if (subjectiveAssessedCount !== chapter.subjectiveScoredCount) {
      const firstUnassessedIndex = questions.findIndex(
        (question) =>
          question.type === PROJECT_MANAGEMENT_QUESTION_TYPES.SUBJECTIVE &&
          question.scored &&
          typeof selfAssessments[question.id] !== 'boolean',
      );
      if (firstUnassessedIndex >= 0) goToQuestion(firstUnassessedIndex);
      alert(`请先完成本卷全部主观题自评：${subjectiveAssessedCount} / ${chapter.subjectiveScoredCount}`);
      return;
    }

    setSavingResult(true);
    setSaveError('');
    try {
      const payload = {
        durationSeconds: elapsedSeconds,
        answers: questions.map((question) => {
          const objective = question.type !== PROJECT_MANAGEMENT_QUESTION_TYPES.SUBJECTIVE;
          const correct =
            question.scored &&
            (objective
              ? isProjectManagementObjectiveCorrect(question, answers[question.id])
              : selfAssessments[question.id] === true);
          return {
            questionId: question.id,
            questionNumber: question.number,
            moduleIndex: chapter.chapter,
            moduleTitle: chapter.title,
            questionType: question.type,
            content: question.stem,
            options: question.options,
            userAnswer: String(answers[question.id] ?? ''),
            correctAnswer: question.answer,
            analysis: question.analysis,
            scored: question.scored,
            correct,
            selfAssessed:
              question.type === PROJECT_MANAGEMENT_QUESTION_TYPES.SUBJECTIVE &&
              question.scored &&
              typeof selfAssessments[question.id] === 'boolean',
          };
        }),
      };
      const { data } = await axiosInstance.post(
        `/project-management-exam/chapters/${chapter.chapter}/submit`,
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
    const answer = answers[question.id] ?? '';
    if (question.type === PROJECT_MANAGEMENT_QUESTION_TYPES.SUBJECTIVE) {
      return (
        <textarea
          value={answer}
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
          const value =
            question.type === PROJECT_MANAGEMENT_QUESTION_TYPES.TRUE_FALSE
              ? option
              : OPTION_LETTERS[index];
          const selected = answer === value;
          const correctAfterSubmit = submitted && question.answer === value;
          return (
            <button
              type="button"
              key={`${value}-${option}`}
              disabled={submitted}
              onClick={() => updateAnswer(question, value)}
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
                {question.type === PROJECT_MANAGEMENT_QUESTION_TYPES.TRUE_FALSE
                  ? index === 0
                    ? '对'
                    : '错'
                  : OPTION_LETTERS[index]}
              </span>
              <span className="min-w-0 flex-1 leading-7 text-[#151514]">{option}</span>
            </button>
          );
        })}
      </div>
    );
  };

  const renderQuestionResult = (question) => {
    if (!submitted) return null;

    if (question.type === PROJECT_MANAGEMENT_QUESTION_TYPES.SUBJECTIVE) {
      if (!question.scored) {
        return (
          <div className="mt-6 rounded-2xl bg-[#FAF9F6] p-4 border border-[rgba(21,21,20,0.065)]">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#5E5C57]">
              <FileQuestion className="h-4 w-4" />
              原题库未提供参考答案，本题保留展示但不计分
            </div>
          </div>
        );
      }

      const assessment = selfAssessments[question.id];
      return (
        <div className="mt-6 space-y-4 rounded-2xl border border-[#F4BF3A]/35 bg-[#FDF4DC] p-5">
          <div>
            <div className="text-xs font-semibold text-[#5C4308]">参考答案</div>
            <p className="mt-2 whitespace-pre-wrap rounded-2xl bg-white p-3.5 text-sm leading-7 text-[#151514]">
              {question.answer}
            </p>
          </div>
          {question.analysis && (
            <p className="rounded-2xl bg-white p-3.5 text-sm leading-7 text-[#5E5C57]">
              {question.analysis}
            </p>
          )}
          <div>
            <div className="mb-2 text-xs font-semibold text-[#5C4308]">对照参考答案自评</div>
            <div className="grid grid-cols-2 gap-3">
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

    const answer = answers[question.id] ?? '';
    const correct = isProjectManagementObjectiveCorrect(question, answer);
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
          正确答案：<span className="font-semibold text-[#151514]">{question.answer}</span>
        </p>
        {question.analysis && (
          <p className="mt-2 text-sm leading-7 text-[#5E5C57]">{question.analysis}</p>
        )}
      </div>
    );
  };

  const renderQuestionCard = (question, index) => (
    <div id={`pm-question-${question.id}`} key={question.id} className="sf-card scroll-mt-20 p-6 sm:p-7">
      <div className="mb-5 border-b border-[rgba(21,21,20,0.065)] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="sf-pill is-amber is-sm">{TYPE_LABELS[question.type]}</span>
          <span className="sf-pill is-sm">本卷第 {index + 1} 题</span>
          <span className="sf-pill is-sm">原题号 {question.number}</span>
          {!question.scored && <span className="sf-pill is-sm is-over">不计分</span>}
        </div>
        <h2 className="mt-4 text-lg font-semibold leading-8 text-[#151514] sm:text-xl">
          {index + 1}. {question.stem}
        </h2>
      </div>

      {question.images.length > 0 && (
        <div className="mb-6 grid gap-4">
          {question.images.map((image, imageIndex) => (
            <img
              key={image}
              src={image}
              alt={`原题 ${question.number} 题图 ${imageIndex + 1}`}
              className="max-h-[420px] max-w-full rounded-2xl border border-[rgba(21,21,20,0.08)] bg-white object-contain"
            />
          ))}
        </div>
      )}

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
              to="/project-management-exam"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E5C57] hover:text-[#151514]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回章节选择
            </Link>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="sf-pill is-amber is-sm">
                <BookOpen className="h-3.5 w-3.5" />
                第 {chapter.chapter} 套 · 软件项目管理与 CMMI
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#151514] sm:text-3xl">
              {chapter.title}
            </h1>
            <p className="mt-1 text-xs text-[#8E8B84]">
              本卷 {chapter.totalCount} 题，其中 {chapter.scoredCount} 题计分
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#FDF4DC] px-4 py-3">
              <div className="text-xs font-medium text-[#5C4308]">已答</div>
              <div className="sf-num mt-1 text-lg font-bold text-[#151514]">
                {answeredCount} / {chapter.totalCount}
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAF9F6] px-4 py-3 border border-[rgba(21,21,20,0.065)]">
              <div className="text-xs font-medium text-[#8E8B84]">计分题</div>
              <div className="sf-num mt-1 text-lg font-bold text-[#151514]">{chapter.scoredCount}</div>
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
          {/* Display Mode Bar */}
          <div className="sf-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-sm font-semibold text-[#151514]">答题显示方式</div>
              <p className="mt-0.5 text-xs text-[#8E8B84]">整卷预览可在同一页面连续完成本章所有题目。</p>
            </div>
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
            <div className="sf-card is-warm p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-lg font-bold text-[#151514]">
                    <Award className="h-5 w-5 text-[#E0A21B]" />
                    本章成绩
                  </div>
                  <p className="mt-1 text-sm text-[#5C4308]">
                    客观题答对 {objectiveCorrectCount} / {chapter.objectiveCount}；主观题自评{' '}
                    {subjectiveAssessedCount} / {chapter.subjectiveScoredCount}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-xs text-[#5C4308]">当前分数</div>
                    <div className="sf-num text-4xl font-bold text-[#151514]">{score}</div>
                  </div>
                  {saveResult ? (
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#E2F0DF] px-4 py-2.5 text-sm font-semibold text-[#356336]">
                      <CloudCheck className="h-4 w-4" />
                      已保存 #{saveResult.recordId}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={savingResult || subjectiveAssessedCount !== chapter.subjectiveScoredCount}
                      onClick={handleSaveResult}
                      className="sf-btn-dark"
                    >
                      {savingResult ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      保存成绩
                    </button>
                  )}
                </div>
              </div>
              {saveError && (
                <p className="mt-3 rounded-2xl bg-[#FCECE4] px-3 py-2 text-sm text-[#A35433]">
                  {saveError}
                </p>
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
              <button type="button" onClick={handleSubmit} className="sf-btn-dark">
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
                <CheckSquare className="h-4 w-4 text-[#E0A21B]" />
                本卷答题卡
              </div>
              <span className="sf-num text-xs font-semibold text-[#8E8B84]">
                {answeredCount} / {questions.length}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-2 sm:grid-cols-10 xl:grid-cols-7">
              {questions.map((question, index) => {
                const active = index === currentIndex;
                const answered = isProjectManagementQuestionAnswered(question, answers[question.id]);
                const objectiveCorrect =
                  submitted &&
                  question.type !== PROJECT_MANAGEMENT_QUESTION_TYPES.SUBJECTIVE &&
                  isProjectManagementObjectiveCorrect(question, answers[question.id]);
                const objectiveWrong =
                  submitted &&
                  question.type !== PROJECT_MANAGEMENT_QUESTION_TYPES.SUBJECTIVE &&
                  !objectiveCorrect;
                const assessment = selfAssessments[question.id];
                return (
                  <button
                    key={question.id}
                    type="button"
                    title={`本卷第 ${index + 1} 题，原题号 ${question.number}`}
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
              本章评分说明
            </div>
            客观题自动判分；{chapter.subjectiveScoredCount} 道主观题需在交卷后自评；{unscoredCount}{' '}
            道无参考答案题不计分。最终按正确数 ÷ {chapter.scoredCount} × 100 计算。
          </div>
        </aside>
      </div>
    </div>
  );
};

const ProjectManagementExam = () => {
  const { chapter: chapterParam } = useParams();
  const chapterNumber = Number(chapterParam);
  const chapter = PROJECT_MANAGEMENT_CHAPTERS.find((item) => item.chapter === chapterNumber);

  if (!chapter || String(chapterNumber) !== chapterParam) {
    return <Navigate to="/project-management-exam" replace />;
  }

  return <ProjectManagementChapterExam key={chapter.chapter} chapter={chapter} />;
};

export default ProjectManagementExam;

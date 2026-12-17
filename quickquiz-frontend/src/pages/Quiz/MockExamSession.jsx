import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Send,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';
import { SixDotOrbit } from '../../components/StudioMotion';

const EXAM_DURATION_SECONDS = 30 * 60;

const normalizeExamQuestions = (list) =>
  (list || []).map((q, index) => ({
    ...q,
    examNo: index + 1,
    sessionKey: `${q.id}-${index}`,
    type: q.type || q.questionType || 'SINGLE_CHOICE',
    options: q.options || [],
  }));

const readInjectedPracticeQuestion = () => {
  const practiceQ = sessionStorage.getItem('practiceQuestion');
  if (!practiceQ) return null;
  sessionStorage.removeItem('practiceQuestion');
  try {
    return JSON.parse(practiceQ);
  } catch {
    return null;
  }
};

const MockExamSession = () => {
  const navigate = useNavigate();
  const [initialPractice] = useState(readInjectedPracticeQuestion);
  const [questions, setQuestions] = useState(() =>
    initialPractice ? normalizeExamQuestions([initialPractice]) : [],
  );
  const [loading, setLoading] = useState(() => !initialPractice);
  const [error, setError] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION_SECONDS);
  const [answers, setAnswers] = useState({});
  const [selectedOptions, setSelectedOptions] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);
  const latestRef = useRef({ questions: [], answers: {}, timeLeft: EXAM_DURATION_SECONDS });

  useEffect(() => {
    latestRef.current = { questions, answers, timeLeft };
  }, [questions, answers, timeLeft]);

  useEffect(() => {
    if (initialPractice) return;

    axiosInstance
      .get('/exam/questions', { params: { count: 10 } })
      .then(({ data }) => {
        setQuestions(normalizeExamQuestions(data));
        setLoading(false);
        if (data.length === 0) setError('题库中没有题目，请先添加题目。');
      })
      .catch(() => {
        setError('加载题目失败，请检查网络或开启本地演示模式。');
        setLoading(false);
      });
  }, [initialPractice]);

  const submitExam = useCallback(
    async (auto = false) => {
      const snap = latestRef.current;
      const ansCount = Object.keys(snap.answers).length;
      if (!auto && ansCount === 0) {
        alert('请至少回答一道题后再交卷。');
        return;
      }
      if (!auto && !window.confirm(`已答 ${ansCount} / ${snap.questions.length} 题，确定交卷？`)) {
        return;
      }

      window.clearInterval(timerRef.current);
      setSubmitting(true);

      const payload = {
        answers: snap.questions.map((q) => ({
          questionId: q.id,
          userAnswer: snap.answers[q.id] || '',
        })),
        durationSeconds: EXAM_DURATION_SECONDS - snap.timeLeft,
      };

      try {
        const { data } = await axiosInstance.post('/exam/submit', payload);
        sessionStorage.setItem('examResult', JSON.stringify(data));
        navigate('/exam/report');
      } catch (err) {
        alert(`提交失败：${err.response?.data?.message || err.message}`);
        setSubmitting(false);
      }
    },
    [navigate],
  );

  useEffect(() => {
    if (loading || error) return undefined;
    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerRef.current);
          void submitExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timerRef.current);
  }, [loading, error, submitExam]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const currentQ = questions[currentQIndex];
  const isMultiChoice = (currentQ?.type || currentQ?.questionType) === 'MULTIPLE_CHOICE';
  const isTrueFalse = (currentQ?.type || currentQ?.questionType) === 'TRUE_FALSE';

  const handleOptionClick = (optText, optIdx) => {
    if (!currentQ) return;
    const qId = currentQ.id;
    if (isMultiChoice) {
      setSelectedOptions((prev) => {
        const current = prev[qId] || [];
        const exists = current.includes(optIdx);
        const updated = exists ? current.filter((i) => i !== optIdx) : [...current, optIdx];
        const answerStr = updated.map((i) => String.fromCharCode(65 + i)).join(',');
        setAnswers((a) => ({ ...a, [qId]: answerStr }));
        return { ...prev, [qId]: updated };
      });
    } else {
      const answerStr = isTrueFalse ? optText : String.fromCharCode(65 + optIdx);
      setAnswers((a) => ({ ...a, [qId]: answerStr }));
      setSelectedOptions((prev) => ({ ...prev, [qId]: [optIdx] }));
    }
  };

  const answeredCount = Object.values(answers).filter((v) => String(v ?? '').trim().length > 0).length;

  if (loading) {
    return (
      <div className="flex h-80 items-center justify-center">
        <SixDotOrbit label="正在抽取模拟考卷…" />
      </div>
    );
  }

  if (error || !currentQ) {
    return (
      <div className="sf-card flex h-72 flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FCECE4] text-[#A35433]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <p className="text-sm font-medium text-[#A35433]">{error || '暂无可用题目'}</p>
        <button type="button" onClick={() => navigate('/questions')} className="sf-btn-dark">
          前往题库中心
        </button>
      </div>
    );
  }

  const currentSelected = selectedOptions[currentQ?.id] || [];

  return (
    <div className="space-y-5">
      {/* Studioform Exam Command Bar */}
      <div className="sf-card is-warm flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="sf-pill is-amber is-sm">沉浸式模拟考场</span>
            <span className="sf-num text-xs font-semibold text-[#5C4308]">
              已答 {answeredCount} / {questions.length}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#151514]">综合随机组卷测验</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold sf-num ${
              timeLeft < 300 ? 'bg-[#FCECE4] text-[#A35433]' : 'bg-white text-[#151514] shadow-xs'
            }`}
          >
            <Clock className="h-4 w-4 text-[#E0A21B]" />
            <span>{formatTime(timeLeft)}</span>
          </div>

          <button
            type="button"
            onClick={() => submitExam(false)}
            disabled={submitting}
            className="sf-btn-dark"
          >
            <Send className="h-4 w-4" />
            {submitting ? '提交中…' : '交卷并查看报告'}
          </button>
        </div>
      </div>

      {/* Main Split: Question Workspace + Answer Sheet */}
      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="sf-card order-2 h-fit p-5 lg:order-1 lg:sticky lg:top-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#151514]">
              <CheckSquare className="h-4 w-4 text-[#E0A21B]" />
              答题卡
            </h2>
            <span className="sf-num text-xs font-semibold text-[#8E8B84]">
              {answeredCount}/{questions.length}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const answered = Boolean(answers[q.id]);
              const isCurrent = idx === currentQIndex;
              return (
                <button
                  type="button"
                  key={q.sessionKey || q.id}
                  onClick={() => setCurrentQIndex(idx)}
                  className={`sf-num aspect-square rounded-xl border text-sm font-bold transition ${
                    isCurrent
                      ? 'border-[#151514] bg-[#151514] text-white shadow-sm'
                      : answered
                        ? 'border-[#7EBA7A]/50 bg-[#E2F0DF] text-[#356336]'
                        : 'border-[rgba(21,21,20,0.08)] bg-[#FAF9F6] text-[#5E5C57] hover:border-[#E0A21B]'
                  }`}
                >
                  {q.examNo || idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex items-center gap-4 border-t border-[rgba(21,21,20,0.065)] pt-4 text-xs text-[#8E8B84]">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-3 w-3 rounded bg-[#E2F0DF]" />
              已作答
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-3 w-3 rounded border border-[rgba(21,21,20,0.12)] bg-[#FAF9F6]" />
              未作答
            </span>
          </div>
        </aside>

        <section className="order-1 space-y-4 lg:order-2">
          <div className="sf-card min-h-[380px] p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center gap-2.5 border-b border-[rgba(21,21,20,0.065)] pb-4">
              <span className="sf-pill is-amber is-sm">
                {currentQ.type === 'SINGLE_CHOICE'
                  ? '单选题'
                  : currentQ.type === 'MULTIPLE_CHOICE'
                    ? '多选题'
                    : '判断题'}
              </span>
              <span className="sf-num text-xs font-semibold text-[#8E8B84]">
                第 {currentQ.examNo || currentQIndex + 1} / {questions.length} 题
              </span>
              {isMultiChoice && <span className="sf-pill is-sm is-sage">可多选</span>}
            </div>

            <h2 className="mb-7 text-xl font-semibold leading-8 text-[#151514]">{currentQ.content}</h2>

            <div className="space-y-3">
              {currentQ.options.map((opt, i) => {
                const isSelected = currentSelected.includes(i);
                return (
                  <button
                    type="button"
                    key={i}
                    onClick={() => handleOptionClick(opt, i)}
                    className={`flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition ${
                      isSelected
                        ? 'border-[#E0A21B] bg-[#FDF4DC] text-[#151514]'
                        : 'border-[rgba(21,21,20,0.08)] bg-[#FAF9F6] text-[#5E5C57] hover:border-[#E0A21B]/60 hover:bg-[#FDF4DC]/45'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                        isSelected
                          ? 'bg-[#151514] text-white'
                          : 'border border-[rgba(21,21,20,0.12)] bg-white text-[#5E5C57]'
                      }`}
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="flex-1 text-[15px] font-medium text-[#151514]">{opt}</span>
                    {isSelected && isMultiChoice && (
                      <span className="text-sm font-bold text-[#5C4308]">✓</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentQIndex === 0}
              className="sf-btn-soft"
            >
              <ChevronLeft className="h-4 w-4" />
              上一题
            </button>
            <button
              type="button"
              onClick={() => setCurrentQIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              disabled={currentQIndex === questions.length - 1}
              className="sf-btn-dark"
            >
              下一题
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default MockExamSession;

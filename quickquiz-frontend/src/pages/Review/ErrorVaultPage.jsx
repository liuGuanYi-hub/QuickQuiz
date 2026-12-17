import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  BookX,
  CheckCircle2,
  Flame,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';
import { SOFTWARE_TESTING_QUESTIONS } from '../Quiz/softwareTestingQuestions';
import { CopyButton, SixDotOrbit } from '../../components/StudioMotion';

const TYPE_LABELS = {
  SINGLE_CHOICE: '单选题',
  MULTIPLE_CHOICE: '多选题',
  TRUE_FALSE: '判断题',
  FILL_BLANK: '填空题',
  OPERATION: '操作题',
  SUBJECTIVE: '填空 / 简答题',
};

const SOURCE_META = {
  WEB_EXAM: { label: 'Web 固定卷', cls: 'is-amber' },
  PROJECT_MANAGEMENT_EXAM: { label: '项目管理卷', cls: 'is-sage' },
  SOFTWARE_TESTING_EXAM: { label: '软件测试卷', cls: '' },
  QUESTION_BANK: { label: '题库练习', cls: '' },
};

const ErrorVaultPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [removing, setRemoving] = useState(null);

  const fetchWrongQuestions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await axiosInstance.get('/wrong-questions');
      setItems(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || '错题加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWrongQuestions();
  }, [fetchWrongQuestions]);

  const handleRemove = async (id) => {
    if (!window.confirm('确定从错题本移除这道题吗？')) return;
    setRemoving(id);
    try {
      await axiosInstance.delete(`/wrong-questions/${id}`);
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (requestError) {
      alert(requestError.response?.data?.message || '移除失败');
    } finally {
      setRemoving(null);
    }
  };

  const handlePractice = (wrongQuestion) => {
    if (wrongQuestion.source === 'PROJECT_MANAGEMENT_EXAM') {
      sessionStorage.setItem('projectManagementPracticeQuestionId', wrongQuestion.staticQuestionId);
      navigate(`/project-management-exam/${wrongQuestion.chapter}`);
      return;
    }

    if (wrongQuestion.source === 'WEB_EXAM') {
      sessionStorage.setItem('webExamPracticeQuestionId', wrongQuestion.staticQuestionId);
      navigate('/web-exam');
      return;
    }

    if (wrongQuestion.source === 'SOFTWARE_TESTING_EXAM') {
      const targetQuestion = SOFTWARE_TESTING_QUESTIONS.find(
        (question) => question.id === wrongQuestion.staticQuestionId,
      );
      sessionStorage.setItem('softwareTestingPracticeQuestionId', wrongQuestion.staticQuestionId);
      navigate(`/software-testing-exam/${targetQuestion?.setId || 'practice-1'}`);
      return;
    }

    sessionStorage.setItem(
      'practiceQuestion',
      JSON.stringify({
        id: wrongQuestion.questionId,
        content: wrongQuestion.content,
        type: wrongQuestion.questionType,
        options: wrongQuestion.options,
        answer: wrongQuestion.correctAnswer,
      }),
    );
    navigate('/exam');
  };

  const filtered = useMemo(
    () =>
      items.filter((question) => {
        if (activeTab === 'high_freq') return question.wrongCount >= 3;
        if (activeTab === 'nearly_mastered') {
          return question.consecutiveCorrect >= 2 && !question.mastered;
        }
        return true;
      }),
    [items, activeTab],
  );

  const highFreqCount = items.filter((q) => q.wrongCount >= 3).length;
  const masteredCount = items.filter((q) => q.mastered).length;

  const isCorrectOption = (question, index) => {
    const correctAnswers = String(question.correctAnswer ?? '')
      .split(',')
      .map((answer) => answer.trim().toUpperCase());
    const optionText = String(question.options?.[index] ?? '').trim().toUpperCase();
    return correctAnswers.includes(String.fromCharCode(65 + index)) || correctAnswers.includes(optionText);
  };

  return (
    <div className="space-y-5">
      {/* Studioform Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#151514] sm:text-[34px]">错题本与记忆流</h1>
          <p className="mt-1 text-sm text-[#5E5C57]">
            共 {items.length} 道错题，连续答对 3 次后自动标记为已掌握。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'all', label: `全部 (${items.length})` },
            { key: 'high_freq', label: `高频易错 (${highFreqCount})` },
            { key: 'nearly_mastered', label: '即将掌握' },
          ].map((tab) => (
            <button
              type="button"
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`sf-pill ${activeTab === tab.key ? 'is-amber' : ''}`}
            >
              {tab.label}
            </button>
          ))}
          <button type="button" onClick={fetchWrongQuestions} className="sf-btn-soft">
            <RefreshCw className="h-4 w-4" />
            刷新
          </button>
        </div>
      </div>

      {/* 3-Up KPI */}
      <section className="grid gap-3.5 sm:grid-cols-3">
        <div className="sf-kpi is-warm">
          <div className="sf-kpi-ic">
            <BookX className="h-4 w-4" />
          </div>
          <div>
            <div className="sf-kpi-lbl">错题总收录</div>
            <div className="sf-kpi-val">{items.length}</div>
          </div>
        </div>
        <div className="sf-kpi">
          <div className="sf-kpi-ic">
            <Flame className="h-4 w-4 text-[#A35433]" />
          </div>
          <div>
            <div className="sf-kpi-lbl">高频易错（≥3 次）</div>
            <div className="sf-kpi-val">{highFreqCount}</div>
          </div>
        </div>
        <div className="sf-kpi">
          <div className="sf-kpi-ic">
            <CheckCircle2 className="h-4 w-4 text-[#356336]" />
          </div>
          <div>
            <div className="sf-kpi-lbl">已达成消除</div>
            <div className="sf-kpi-val">{masteredCount}</div>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl bg-[#FCECE4] p-4 text-sm font-medium text-[#A35433]">{error}</div>
      )}

      {loading ? (
        <div className="flex py-20 justify-center">
          <SixDotOrbit label="正在载入记忆流错题…" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="sf-card py-16 text-center">
          <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-[#7EBA7A]" />
          <p className="text-lg font-bold text-[#151514]">当前分类暂无错题</p>
          <p className="mt-1 text-sm text-[#8E8B84]">可前往任一专项考场继续自测巩固</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => navigate('/web-exam')} className="sf-btn-dark">
              开始 Web 前端考试
            </button>
            <button type="button" onClick={() => navigate('/project-management-exam')} className="sf-btn-amber">
              开始项目管理考试
            </button>
            <button type="button" onClick={() => navigate('/software-testing-exam')} className="sf-btn-soft">
              开始软件测试考试
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((question) => {
            const src = SOURCE_META[question.source] || SOURCE_META.QUESTION_BANK;
            const target = question.targetCorrect || 3;
            const pct = Math.min(100, Math.round(((question.consecutiveCorrect || 0) / target) * 100));

            return (
              <article key={`${question.source}-${question.id}`} className="sf-card p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="sf-pill is-sm is-over">做错 {question.wrongCount} 次</span>
                      <span className="sf-pill is-sm">
                        {TYPE_LABELS[question.questionType] || question.questionType}
                      </span>
                      <span className={`sf-pill is-sm ${src.cls}`}>{src.label}</span>
                      {question.chapter && (
                        <span className="sf-pill is-sm is-amber">
                          {question.chapterTitle || `第 ${question.chapter} 章`}
                        </span>
                      )}
                      {question.mastered && (
                        <span className="sf-pill is-sm is-sage">
                          <CheckCircle2 className="h-3 w-3" />
                          已掌握
                        </span>
                      )}
                      {question.lastWrongAt && (
                        <span className="text-xs text-[#8E8B84]">
                          上次做错：{new Date(question.lastWrongAt).toLocaleDateString('zh-CN')}
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg font-semibold leading-7 text-[#151514]">{question.content}</h2>

                    {question.options?.length > 0 && (
                      <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        {question.options.map((option, index) => {
                          const right = isCorrectOption(question, index);
                          return (
                            <div
                              key={`${question.id}-${index}`}
                              className={`rounded-2xl border px-3.5 py-2.5 text-sm ${
                                right
                                  ? 'border-[#7EBA7A]/50 bg-[#E2F0DF]/70 font-semibold text-[#356336]'
                                  : 'border-[rgba(21,21,20,0.08)] bg-[#FAF9F6] text-[#5E5C57]'
                              }`}
                            >
                              {String.fromCharCode(65 + index)}. {option}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      <div className="rounded-2xl bg-[#FCECE4]/55 p-3.5 text-sm">
                        <div className="flex items-center gap-1.5 font-semibold text-[#A35433]">
                          <AlertCircle className="h-4 w-4" />
                          正确答案：{question.correctAnswer || '请查看解析'}
                        </div>
                        {question.lastWrongAnswer && (
                          <div className="mt-1 text-xs text-[#5E5C57]">
                            上次作答：{question.lastWrongAnswer}
                          </div>
                        )}
                      </div>

                      <div className="rounded-2xl bg-[#FDF4DC]/75 p-3.5 text-sm">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#5C4308]">
                          <span>消除进度</span>
                          <span className="sf-num">
                            连续答对 {question.consecutiveCorrect} / {target} 次
                          </span>
                        </div>
                        <div className="sf-prog-track mt-2 bg-white/80">
                          <div
                            className={`sf-prog-fill ${question.mastered ? 'is-sage' : ''}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {question.analysis && (
                      <p className="mt-3 rounded-2xl bg-[#FAF9F6] px-4 py-2.5 text-sm leading-6 text-[#5E5C57]">
                        {question.analysis}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2 lg:w-36 lg:flex-col">
                    <button
                      type="button"
                      onClick={() => handlePractice(question)}
                      className="sf-btn-dark flex-1 lg:w-full"
                    >
                      <BookOpenCheck className="h-4 w-4" />
                      立即复练
                    </button>
                    <CopyButton
                      text={`${question.content}\n正确答案：${question.correctAnswer}\n${question.analysis || ''}`}
                      label="复制错题"
                      className="justify-center lg:w-full"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemove(question.id)}
                      disabled={removing === question.id}
                      className="sf-btn-soft flex-1 text-[#A35433] lg:w-full"
                    >
                      <Trash2 className="h-4 w-4" />
                      {removing === question.id ? '移除中…' : '移除'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ErrorVaultPage;

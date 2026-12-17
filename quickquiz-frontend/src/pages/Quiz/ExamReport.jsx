import { useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Home,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

const readStoredExamResult = () => {
  try {
    const stored = sessionStorage.getItem('examResult');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const ExamReport = () => {
  const [result] = useState(readStoredExamResult);

  if (!result) {
    return (
      <div className="sf-card mx-auto max-w-2xl p-10 text-center">
        <p className="text-base font-medium text-[#5E5C57]">没有找到最近一次的模拟考试记录。</p>
        <Link to="/exam" className="sf-btn-dark mt-5 inline-flex">
          开始模拟测验
        </Link>
      </div>
    );
  }

  const { score, correctCount, questionCount, durationSeconds, results } = result;
  const wrongCount = questionCount - correctCount;
  const percentage = Math.round(score || 0);

  const typeMap = {};
  (results || []).forEach((r) => {
    const label =
      r.questionType === 'SINGLE_CHOICE'
        ? '单选题'
        : r.questionType === 'MULTIPLE_CHOICE'
          ? '多选题'
          : '判断题';
    if (!typeMap[label]) typeMap[label] = { total: 0, correct: 0 };
    typeMap[label].total += 1;
    if (r.isCorrect) typeMap[label].correct += 1;
  });

  const radarData = Object.entries(typeMap).map(([subject, d]) => ({
    subject,
    A: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
    fullMark: 100,
  }));

  const formatDuration = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}分${sec}秒`;
  };

  const answerLabelToIndex = (label) => {
    if (!label || label.length !== 1) return -1;
    if (label.toLowerCase() === 't' || label.toLowerCase() === 'f') return -1;
    return label.toUpperCase().charCodeAt(0) - 65;
  };

  const formatAnswerWithOption = (answer, options = []) => {
    if (!answer) return '(未作答)';
    return answer
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        const index = answerLabelToIndex(item);
        const optionText = index >= 0 ? options[index] : null;
        return optionText ? `${item.toUpperCase()}. ${optionText}` : item;
      })
      .join('，');
  };

  const scoreTier =
    percentage >= 80
      ? { bg: 'bg-[#E2F0DF]', badge: 'is-sage', title: '表现优异' }
      : percentage >= 60
        ? { bg: 'bg-[#FDF4DC]', badge: 'is-amber', title: '稳步掌握' }
        : { bg: 'bg-[#FCECE4]', badge: 'is-over', title: '建议专项复练' };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className={`sf-pill is-sm ${scoreTier.badge}`}>{scoreTier.title}</span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#151514]">模拟测验成绩报告</h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/exam" className="sf-btn-dark">
            <RotateCcw className="h-4 w-4" />
            再练一次
          </Link>
          <Link to="/error-vault" className="sf-btn-amber">
            查看错题本
          </Link>
          <Link to="/analytics" className="sf-btn-soft">
            <Home className="h-4 w-4" />
            返回看板
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className={`sf-card flex flex-col items-center justify-center p-7 text-center ${scoreTier.bg}`}>
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#151514] shadow-xs">
            <Award className="h-6 w-6 text-[#E0A21B]" />
          </div>
          <div className="text-xs font-semibold text-[#5E5C57]">本次综合得分</div>
          <div className="sf-num mt-1 flex items-baseline gap-1.5">
            <span className="text-6xl font-bold tracking-tight text-[#151514]">{percentage}</span>
            <span className="text-lg font-semibold text-[#5E5C57]">/ 100</span>
          </div>

          <div className="mt-6 grid w-full grid-cols-3 gap-2 border-t border-[rgba(21,21,20,0.08)] pt-4 text-xs">
            <div>
              <div className="text-[#8E8B84]">答对</div>
              <div className="sf-num mt-0.5 text-base font-bold text-[#356336]">{correctCount}</div>
            </div>
            <div>
              <div className="text-[#8E8B84]">答错</div>
              <div className="sf-num mt-0.5 text-base font-bold text-[#A35433]">{wrongCount}</div>
            </div>
            <div>
              <div className="text-[#8E8B84]">用时</div>
              <div className="sf-num mt-0.5 text-base font-bold text-[#151514]">{formatDuration(durationSeconds)}</div>
            </div>
          </div>
        </div>

        <div className="sf-card flex flex-col justify-between p-6 md:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[#151514]">
              <Target className="h-5 w-5 text-[#E0A21B]" />
              各题型正确率雷达
            </h2>
            <span className="sf-pill is-sm">维度分析</span>
          </div>

          <div className="my-2 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="#E7E3DB" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#5E5C57', fontSize: 13 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Tooltip formatter={(v) => [`${v}%`, '正确率']} />
                <Radar name="正确率" dataKey="A" stroke="#E0A21B" strokeWidth={2} fill="#F4BF3A" fillOpacity={0.38} isAnimationActive={false} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {wrongCount > 0 && (
            <div className="flex flex-col gap-3 rounded-2xl bg-[#FDF4DC] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-sm text-[#5C4308]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#E0A21B]" />
                <span>
                  本次 <strong>{wrongCount} 道错题</strong> 已自动同步至错题本。
                </span>
              </div>
              <Link to="/error-vault" className="sf-btn-dark h-8 px-4 text-xs">
                进入错题本
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="sf-card p-6">
        <h2 className="mb-4 text-lg font-semibold text-[#151514]">逐题复盘详情</h2>
        <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
          {(results || []).map((r, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border p-4 ${
                r.isCorrect
                  ? 'border-[#7EBA7A]/35 bg-[#E2F0DF]/40'
                  : 'border-[#A35433]/30 bg-[#FCECE4]/50'
              }`}
            >
              <div className="flex items-start gap-3">
                {r.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#356336]" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#A35433]" />
                )}
                <div className="flex-1">
                  <div className="font-medium text-[#151514]">
                    <span className="sf-num mr-2 text-xs text-[#8E8B84]">{idx + 1}.</span>
                    {r.content}
                  </div>
                  {!r.isCorrect && (
                    <div className="mt-2 space-y-1 text-xs">
                      <div className="text-[#A35433]">
                        你的作答：{formatAnswerWithOption(r.userAnswer, r.options)}
                      </div>
                      <div className="font-semibold text-[#356336]">
                        正确答案：{formatAnswerWithOption(r.correctAnswer, r.options)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ExamReport;

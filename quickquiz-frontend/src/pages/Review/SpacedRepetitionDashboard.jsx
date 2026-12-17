import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  Flame,
  RefreshCw,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import axiosInstance from '../../utils/axiosInstance';
import { SixDotOrbit } from '../../components/StudioMotion';

const TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  border: '1px solid rgba(21, 21, 20, 0.1)',
  borderRadius: '14px',
  boxShadow: '0 8px 24px -10px rgba(21, 21, 20, 0.16)',
  color: '#151514',
  fontSize: '12.5px',
};

const SpacedRepetitionDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [dailyStats, setDailyStats] = useState([]);
  const [typeStats, setTypeStats] = useState([]);
  const [records, setRecords] = useState([]);
  const [recordsPage, setRecordsPage] = useState(0);
  const [recordsTotalPages, setRecordsTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    setError(null);
    try {
      const [statsRes, dailyRes, typeRes, recordsRes] = await Promise.all([
        axiosInstance.get('/users/me/stats'),
        axiosInstance.get('/users/me/stats/daily', { params: { days: 7 } }),
        axiosInstance.get('/users/me/stats/types'),
        axiosInstance.get('/users/me/records', { params: { page: recordsPage, size: 5 } }),
      ]);
      setStats(statsRes.data);
      setDailyStats(dailyRes.data || []);
      setTypeStats(typeRes.data || []);
      setRecords(recordsRes.data.content || []);
      setRecordsTotalPages(recordsRes.data.totalPages || 0);
    } catch {
      setError('加载学习数据失败，请检查网络或切换本地演示模式。');
    } finally {
      setLoading(false);
    }
  }, [recordsPage]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const formatDuration = (s) => {
    if (!s) return '0秒';
    if (s < 60) return `${s}秒`;
    if (s < 3600) return `${Math.floor(s / 60)}分${s % 60}秒`;
    return `${Math.floor(s / 3600)}时${Math.floor((s % 3600) / 60)}分`;
  };

  const formatDate = (d) => {
    if (!d) return '';
    const date = new Date(d);
    const now = new Date();
    const diffDays = Math.floor((now - date) / 86400000);
    if (diffDays === 0) {
      return `今天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
    }
    if (diffDays === 1) return '昨天';
    if (diffDays < 7) return `${diffDays}天前`;
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex h-80 items-center justify-center">
        <SixDotOrbit label="正在汇聚学习趋势…" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="sf-card flex h-72 flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FCECE4] text-[#A35433]">
          <AlertCircle className="h-6 w-6" />
        </div>
        <p className="text-sm font-medium text-[#A35433]">{error || '加载失败'}</p>
        <button type="button" onClick={fetchStats} className="sf-btn-dark">
          重新加载
        </button>
      </div>
    );
  }

  const overallAccuracy = Math.min(100, Math.max(0, Number(stats.overallAccuracy || 0)));
  // Semi-circle SVG arc length ≈ pi * 86 = 270.18
  const arcTotal = 270.18;
  const arcFill = (overallAccuracy / 100) * arcTotal;

  return (
    <div className="space-y-5">
      {/* Studioform Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#151514] sm:text-[34px]">学习总览</h1>
          <p className="mt-1 text-sm text-[#5E5C57]">
            追踪刷题节奏、正确率走势与 SM-2 错题消除进度。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={fetchStats} className="sf-pill">
            <RefreshCw className="h-3.5 w-3.5" />
            刷新统计
          </button>
          <button type="button" onClick={() => navigate('/exam')} className="sf-btn-dark">
            开始模拟考场
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Studioform 3-Up KPI Row (First card warm cream #FDF4DC) */}
      <section className="grid gap-3.5 md:grid-cols-3">
        <div className="sf-kpi is-warm">
          <div className="sf-kpi-ic">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <div className="sf-kpi-lbl">今日刷题</div>
            <div className="sf-kpi-val">{stats.todayQuestions || 0} 题</div>
            <p className="mt-1 text-xs font-medium text-[#5C4308]">
              今日正确率 {stats.todayAccuracy || 0}% · 累计 {stats.totalQuestions || 0} 题
            </p>
          </div>
        </div>

        <div className="sf-kpi">
          <div className="sf-kpi-ic">
            <Flame className="h-4 w-4 text-[#E0A21B]" />
          </div>
          <div>
            <div className="sf-kpi-lbl">连续打卡</div>
            <div className="sf-kpi-val">{stats.currentStreak || 0} 天</div>
            <p className="mt-1 text-xs text-[#8E8B84]">
              最长连续 {stats.longestStreak || stats.currentStreak || 0} 天 · 累计 {stats.totalExercises || 0} 次
            </p>
          </div>
        </div>

        <div className="sf-kpi">
          <div className="sf-kpi-ic">
            <Target className="h-4 w-4 text-[#356336]" />
          </div>
          <div>
            <div className="sf-kpi-lbl">综合正确率</div>
            <div className="sf-kpi-val">{overallAccuracy}%</div>
            <p className="mt-1 text-xs text-[#8E8B84]">
              累计答对 {stats.totalCorrect || 0} 题 · 用时 {formatDuration(stats.totalTimeSeconds)}
            </p>
          </div>
        </div>
      </section>

      {/* Studioform Screen 01 Asymmetric Middle Grid (Area Chart + Capacity Gauge & Upcoming) */}
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_336px]">
        <div className="sf-card p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <TrendingUp className="h-5 w-5 text-[#E0A21B]" />
              <h2 className="text-lg font-semibold tracking-tight text-[#151514]">近 7 天正确率趋势</h2>
            </div>
            <span className="sf-pill is-sm">最近 7 日</span>
          </div>

          {dailyStats.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-sm text-[#8E8B84]">
              暂无数据，完成一次练习后即可查看趋势
            </div>
          ) : (
            <div className="h-[264px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyStats} margin={{ top: 10, right: 14, bottom: 0, left: -12 }}>
                  <defs>
                    <linearGradient id="sfAmberArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F4BF3A" stopOpacity={0.38} />
                      <stop offset="100%" stopColor="#F4BF3A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#ECEAE4" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12, fill: '#8E8B84' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => {
                      const d = new Date(v);
                      return `${d.getMonth() + 1}/${d.getDate()}`;
                    }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: '#8E8B84' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    formatter={(v) => [`${v}%`, '正确率']}
                    labelFormatter={(l) => `日期：${l}`}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Area
                    type="monotone"
                    dataKey="accuracy"
                    stroke="#E0A21B"
                    strokeWidth={2.75}
                    fill="url(#sfAmberArea)"
                    isAnimationActive={false}
                    dot={{ r: 3.5, fill: '#E0A21B', strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: '#FFFFFF', stroke: '#E0A21B', strokeWidth: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          {/* Semi-circle Capacity Gauge */}
          <div className="sf-card flex flex-1 flex-col justify-between p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight text-[#151514]">掌握度指标</h2>
              <button
                type="button"
                onClick={() => navigate('/questions')}
                className="sf-arrow-btn"
                aria-label="进入题库"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="my-2 flex flex-col items-center">
              <svg viewBox="0 0 220 124" width="214" height="122" aria-label="综合掌握度仪表盘">
                <path
                  d="M 24 108 A 86 86 0 0 1 196 108"
                  fill="none"
                  stroke="#F5EBCD"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                <path
                  d="M 24 108 A 86 86 0 0 1 196 108"
                  fill="none"
                  stroke="#F4BF3A"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={`${arcFill} ${arcTotal}`}
                />
                <text
                  x="110"
                  y="90"
                  textAnchor="middle"
                  fill="#151514"
                  fontSize="30"
                  fontWeight="700"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {overallAccuracy}%
                </text>
                <text x="110" y="112" textAnchor="middle" fill="#8E8B84" fontSize="12">
                  综合正确率
                </text>
              </svg>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-[rgba(21,21,20,0.065)] pt-3 text-xs">
              <div className="rounded-xl bg-[#E2F0DF]/70 px-3 py-2 text-[#356336]">
                已掌握 <strong className="sf-num ml-1">{stats.masteredCount || 0} 题</strong>
              </div>
              <div className="rounded-xl bg-[#FCECE4]/80 px-3 py-2 text-[#A35433]">
                待消除 <strong className="sf-num ml-1">{stats.wrongCount || 0} 题</strong>
              </div>
            </div>
          </div>

          {/* Upcoming Card */}
          <div className="sf-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight text-[#151514]">待复习提醒</h2>
              <button
                type="button"
                onClick={() => navigate('/review')}
                className="sf-arrow-btn"
                aria-label="进入错题本"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FDF4DC] text-[#5C4308]">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <div className="sf-num text-2xl font-bold leading-none text-[#151514]">
                    {stats.wrongCount || 0} 题
                  </div>
                  <div className="mt-1 text-xs text-[#8E8B84]">待通过连续 3 次答对消除</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/review')}
                className="sf-pill is-amber is-sm"
              >
                今日复练
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Studioform Pulse Banner */}
      <section className="sf-pulse grid gap-5 p-6 lg:grid-cols-[1.2fr_1fr_auto] lg:items-center">
        <div>
          <span className="sf-pill is-amber is-sm">Study Pulse · 记忆流简报</span>
          <h3 className="mt-2.5 text-xl font-bold tracking-tight text-[#151514]">
            保持稳定节奏，优先清空高频易错题
          </h3>
          <p className="mt-1 text-sm text-[#5E5C57]">
            已完成 {stats.totalExercises || 0} 次完整测试，累计投入 {formatDuration(stats.totalTimeSeconds)}。
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs text-[#5E5C57]">
          <div className="flex items-center gap-2 rounded-2xl bg-white/75 px-3.5 py-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FBECC4] text-[#E0A21B]">
              ✓
            </span>
            <span>错题消除目标 3 连对</span>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-white/75 px-3.5 py-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E2F0DF] text-[#356336]">
              ✓
            </span>
            <span>支持专项试卷即时回练</span>
          </div>
        </div>

        <button type="button" onClick={() => navigate('/review')} className="sf-btn-dark">
          前往错题复习
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Volume Bar Chart & Question Type Radar */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="sf-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[#151514]">
              <BarChart3 className="h-5 w-5 text-[#E0A21B]" />
              近 7 天做题量
            </h2>
            <div className="flex items-center gap-3 text-xs text-[#5E5C57]">
              <span className="inline-flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-[#F4BF3A]" />
                做题数
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-[#7EBA7A]" />
                正确数
              </span>
            </div>
          </div>

          {dailyStats.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-sm text-[#8E8B84]">暂无数据</div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyStats} margin={{ top: 6, right: 12, bottom: 0, left: -16 }}>
                  <CartesianGrid stroke="#ECEAE4" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12, fill: '#8E8B84' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => {
                      const d = new Date(v);
                      return `${d.getMonth() + 1}/${d.getDate()}`;
                    }}
                  />
                  <YAxis tick={{ fontSize: 12, fill: '#8E8B84' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    formatter={(v, name) => [v, name]}
                    labelFormatter={(l) => `日期：${l}`}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Bar dataKey="questionsCount" fill="#F4BF3A" name="做题数" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                  <Bar dataKey="correctCount" fill="#7EBA7A" name="正确数" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="sf-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[#151514]">
              <Brain className="h-5 w-5 text-[#E0A21B]" />
              各题型掌握分布
            </h2>
            <span className="sf-pill is-sm">维度雷达</span>
          </div>

          {typeStats.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-sm text-[#8E8B84]">暂无数据</div>
          ) : (
            <div className="grid items-center gap-4 sm:grid-cols-[1fr_210px]">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="72%" data={typeStats}>
                    <PolarGrid stroke="#E7E3DB" />
                    <PolarAngleAxis dataKey="label" tick={{ fill: '#5E5C57', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Tooltip formatter={(v) => [`${v}%`, '正确率']} contentStyle={TOOLTIP_STYLE} />
                    <Radar
                      name="正确率"
                      dataKey="accuracy"
                      stroke="#E0A21B"
                      strokeWidth={2}
                      fill="#F4BF3A"
                      fillOpacity={0.34}
                      isAnimationActive={false}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                {typeStats.map((t) => (
                  <div key={t.type} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#151514]">{t.label}</span>
                      <span className="sf-num font-semibold text-[#5E5C57]">
                        {t.accuracy}% ({t.correct}/{t.total})
                      </span>
                    </div>
                    <div className="sf-prog-track">
                      <div
                        className={`sf-prog-fill ${t.accuracy >= 85 ? 'is-sage' : ''}`}
                        style={{ width: `${t.accuracy}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Studioform Screen 04 Table Style Exercise History */}
      <section className="sf-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#151514]">
            <BookOpen className="h-5 w-5 text-[#E0A21B]" />
            最近练习记录
          </h2>
          <span className="text-xs text-[#8E8B84]">点击「发起模拟考」刷新成绩单</span>
        </div>

        {records.length === 0 ? (
          <div className="py-12 text-center text-[#8E8B84]">
            <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-[#7EBA7A]" />
            <p className="font-medium text-[#151514]">还没有练习记录</p>
            <p className="mt-1 text-xs">完成一次模拟测验后将自动沉淀记录</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="sf-table min-w-[560px]">
              <thead>
                <tr>
                  <th>编号</th>
                  <th>题量与命中</th>
                  <th>用时</th>
                  <th>完成时间</th>
                  <th>评级</th>
                  <th className="text-right">得分</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => {
                  const score = Number(r.score || 0);
                  const pillClass = score >= 80 ? 'is-sage' : score >= 60 ? 'is-amber' : 'is-over';
                  const badgeText = score >= 80 ? '优秀掌握' : score >= 60 ? '稳步巩固' : '建议复练';
                  return (
                    <tr key={r.id}>
                      <td className="sf-num font-semibold">EX-{String(r.id).padStart(4, '0')}</td>
                      <td>
                        <span className="font-medium text-[#151514]">
                          {r.questionCount} 题 · 答对 {r.correctCount} 题
                        </span>
                        {r.source && <span className="ml-2 text-xs text-[#8E8B84]">· {r.source}</span>}
                      </td>
                      <td className="sf-num text-[#5E5C57]">{formatDuration(r.durationSeconds)}</td>
                      <td className="text-[#5E5C57]">{formatDate(r.createdAt)}</td>
                      <td>
                        <span className={`sf-pill is-sm ${pillClass}`}>{badgeText}</span>
                      </td>
                      <td className="sf-num text-right text-base font-bold text-[#151514]">{score}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {recordsTotalPages > 1 && (
          <div className="mt-4 flex justify-end gap-2 border-t border-[rgba(21,21,20,0.065)] pt-4">
            {Array.from({ length: Math.min(recordsTotalPages, 5) }, (_, i) => (
              <button
                type="button"
                key={i}
                onClick={() => setRecordsPage(i)}
                className={`h-8 w-8 rounded-full text-xs font-semibold transition ${
                  recordsPage === i
                    ? 'bg-[#151514] text-white'
                    : 'bg-[#EFECE6] text-[#5E5C57] hover:bg-[#E7E3DB]'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SpacedRepetitionDashboard;

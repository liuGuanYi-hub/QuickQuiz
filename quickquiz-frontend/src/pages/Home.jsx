import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BookX,
  CheckSquare,
  ClipboardCheck,
  FileCheck2,
  Play,
  Sparkles,
  Target,
  UploadCloud,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TextReveal } from '../components/StudioMotion';

const SUITE_CARDS = [
  {
    to: '/web-exam',
    tag: '第 1–14 章 · 41 题',
    title: 'Web 前端综合考场',
    desc: '覆盖 HTML5 / CSS / JS 与操作代码自评，含章节覆盖进度条。',
    progress: 78,
    sage: false,
    icon: CheckSquare,
  },
  {
    to: '/project-management-exam',
    tag: '8 套章节卷 · 391 题',
    title: '软件项目管理与 CMMI',
    desc: '按知识模块拆分 8 套独立计时卷，支持主观题对照解析自评。',
    progress: 64,
    sage: true,
    icon: ClipboardCheck,
  },
  {
    to: '/software-testing-exam',
    tag: '多题型专项 · 实时判分',
    title: '软件测试分套练习',
    desc: '涵盖单选、多选、判断、填空与简答题，自动归档错题本。',
    progress: 85,
    sage: false,
    icon: FileCheck2,
  },
];

const Home = () => {
  const { user, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const loggedIn = Boolean(user);

  const handleStartDemo = () => {
    enterDemoMode();
    navigate('/analytics');
  };

  return (
    <div className="min-h-screen bg-[#F7F6F3] text-[#151514]">
      <div className="mx-auto max-w-[1220px] px-4 py-6 sm:px-8">
        {/* Top Header */}
        <header className="sf-top mb-10">
          <div className="sf-brand">
            <span className="sf-brand-mark">
              <Sparkles className="h-4 w-4" />
            </span>
            <span>QuickQuiz</span>
            <span className="sf-pill is-amber is-sm ml-1 hidden sm:inline-flex">瓷感工坊 · Studioform</span>
          </div>

          <div className="flex items-center gap-2.5">
            {loggedIn ? (
              <>
                <Link to="/analytics" className="sf-btn-soft h-9 px-4 text-xs sm:text-sm">
                  学习看板
                </Link>
                <Link to="/questions" className="sf-btn-dark h-9 px-4 text-xs sm:text-sm">
                  进入工坊
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="sf-btn-soft h-9 px-4 text-xs sm:text-sm">
                  登录
                </Link>
                <Link to="/register" className="sf-btn-dark h-9 px-4 text-xs sm:text-sm">
                  注册账号
                </Link>
              </>
            )}
          </div>
        </header>

        {/* Studioform Warm Porcelain Editorial Hero */}
        <section className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr] lg:items-stretch">
          <div className="sf-card flex flex-col justify-between p-7 sm:p-10">
            <div>
              <span className="sf-pill is-amber is-sm">个人题库 · 智能组卷 · SM-2 记忆流</span>
              <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#151514] sm:text-[42px] sm:leading-[1.15]">
                <TextReveal text="把刷题变成有秩序的掌控感" interactive />
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-7 text-[#5E5C57]">
                QuickQuiz 将个人题库管理、Markdown / AI / OCR 录题、全真模拟考场、三大课程专项真题与错题消除闭环收进同一张温润瓷白工作台。
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {loggedIn ? (
                <>
                  <Link to="/analytics" className="sf-btn-dark">
                    <BarChart3 className="h-4 w-4" />
                    打开学习总览
                  </Link>
                  <Link to="/questions" className="sf-btn-amber">
                    <BookOpen className="h-4 w-4" />
                    管理题库
                  </Link>
                  <Link to="/import" className="sf-btn-soft">
                    <UploadCloud className="h-4 w-4" />
                    智能导入
                  </Link>
                </>
              ) : (
                <>
                  <button type="button" onClick={handleStartDemo} className="sf-btn-amber">
                    <Play className="h-4 w-4" />
                    本地演示预览（免后端）
                  </button>
                  <Link to="/login" className="sf-btn-dark">
                    登录同步题库
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/register" className="sf-btn-soft">
                    创建账号
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Right Studioform Stacked Warm KPI + Feature Preview */}
          <div className="flex flex-col gap-4">
            <div className="sf-kpi is-warm">
              <div className="sf-kpi-ic">
                <Target className="h-4 w-4" />
              </div>
              <div>
                <div className="sf-kpi-lbl">内置课程专项真题库</div>
                <div className="sf-kpi-val">14+ 套</div>
                <p className="mt-1.5 text-xs text-[#5C4308]">
                  Web 前端 · 软件项目管理 · 软件测试，开箱即测
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="sf-kpi flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="sf-kpi-ic h-8 w-8">
                    <BookX className="h-4 w-4" />
                  </div>
                  <span className="sf-kpi-lbl mb-0">记忆流消除</span>
                </div>
                <div className="sf-kpi-val text-2xl">3 次连对</div>
                <span className="text-xs text-[#8E8B84]">错题自动归档并追踪掌握率</span>
              </div>

              <div className="sf-kpi flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="sf-kpi-ic h-8 w-8">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <span className="sf-kpi-lbl mb-0">AI + OCR</span>
                </div>
                <div className="sf-kpi-val text-2xl">秒级解析</div>
                <span className="text-xs text-[#8E8B84]">材料出题、拍照识题批量入库</span>
              </div>
            </div>

            <div className="sf-pulse flex items-center justify-between gap-4 p-5">
              <div>
                <div className="text-sm font-bold text-[#151514]">无后端也能完整体验全部界面</div>
                <p className="mt-1 text-xs leading-5 text-[#5E5C57]">
                  演示数据保存在浏览器本地，支持增删改题、交卷评分与趋势图表实时联动。
                </p>
              </div>
              {!loggedIn && (
                <button
                  type="button"
                  onClick={handleStartDemo}
                  className="sf-arrow-btn shrink-0"
                  aria-label="进入本地演示"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Studioform 3-Column Suite Matrix (Screen 02 Projects style) */}
        <section className="mt-8">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#151514]">专项真题考场矩阵</h2>
              <p className="mt-0.5 text-sm text-[#5E5C57]">点击任意考场即可开始练习（未登录自动切换本地演示）</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {SUITE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.to}
                  onClick={() => {
                    if (!loggedIn) enterDemoMode();
                    navigate(card.to);
                  }}
                  className="sf-card sf-card-interactive flex cursor-pointer flex-col p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF4DC] text-[#5C4308]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="sf-pill is-sm">{card.tag}</span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold tracking-tight text-[#151514]">{card.title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-[#5E5C57]">{card.desc}</p>

                  <div className="mt-5 flex items-center gap-3">
                    <div className="sf-prog-track">
                      <div
                        className={`sf-prog-fill ${card.sage ? 'is-sage' : ''}`}
                        style={{ width: `${card.progress}%` }}
                      />
                    </div>
                    <span className="sf-num text-xs font-semibold text-[#151514]">{card.progress}%</span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[rgba(21,21,20,0.065)] pt-3.5 text-xs font-semibold text-[#5E5C57]">
                    <span>支持错题直达复练</span>
                    <span className="inline-flex items-center gap-1 text-[#151514]">
                      进入 <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;

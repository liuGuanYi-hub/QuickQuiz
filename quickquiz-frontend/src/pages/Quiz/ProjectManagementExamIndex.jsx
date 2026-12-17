import { ArrowRight, BookOpen, CheckCircle2, FileText, Image, Layers3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PROJECT_MANAGEMENT_CHAPTERS } from './projectManagementQuestions';

const ProjectManagementExamIndex = () => (
  <div className="space-y-5">
    {/* Studioform Warm Header Card */}
    <div className="sf-card is-warm p-6 sm:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="sf-pill is-amber is-sm">
            <BookOpen className="h-3.5 w-3.5" />
            软件项目管理与 CMMI
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#151514] sm:text-[34px]">
            项目管理章节考试
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5C4308]">
            题库按知识模块拆分为八套章节卷。每套独立计时、自动判客观题并保存成绩，主观题支持交卷后对照解析自评。
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <span className="sf-pill bg-white/85 text-[#151514]">8 套章节卷</span>
          <span className="sf-pill bg-white/85 text-[#151514]">共 391 题</span>
          <span className="sf-pill is-sage">385 题计分</span>
        </div>
      </div>
    </div>

    {/* Studioform Screen 02 3-Column Card Matrix */}
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {PROJECT_MANAGEMENT_CHAPTERS.map((chapter) => {
        const objectiveRatio = Math.round((chapter.objectiveCount / chapter.totalCount) * 100);
        return (
          <article
            key={chapter.chapter}
            className="sf-card sf-card-interactive group flex flex-col p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="sf-num flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF4DC] text-lg font-bold text-[#5C4308]">
                {chapter.chapter}
              </div>
              <span className="sf-pill is-sm">
                原题 {chapter.startQuestionNumber}–{chapter.endQuestionNumber}
              </span>
            </div>

            <h2 className="mt-4 text-lg font-bold tracking-tight text-[#151514]">{chapter.title}</h2>

            <div className="mt-3 flex items-center gap-3">
              <div className="sf-prog-track">
                <div
                  className={`sf-prog-fill ${chapter.chapter % 2 === 0 ? 'is-sage' : ''}`}
                  style={{ width: `${objectiveRatio}%` }}
                />
              </div>
              <span className="sf-num text-xs font-semibold text-[#5E5C57]">客观 {objectiveRatio}%</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-[#5E5C57]">
              <div className="flex items-center gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2">
                <FileText className="h-3.5 w-3.5 text-[#E0A21B]" />
                {chapter.totalCount} 题
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#356336]" />
                {chapter.scoredCount} 题计分
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2">
                <Layers3 className="h-3.5 w-3.5 text-[#5E5C57]" />
                {chapter.objectiveCount} 客观题
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2">
                <BookOpen className="h-3.5 w-3.5 text-[#A35433]" />
                {chapter.subjectiveCount} 主观题
              </div>
            </div>

            {chapter.imageCount > 0 && (
              <div className="mt-3 flex items-center gap-1.5 text-xs text-[#8E8B84]">
                <Image className="h-3.5 w-3.5" />
                含 {chapter.imageCount} 张题图
              </div>
            )}

            <Link to={`/project-management-exam/${chapter.chapter}`} className="sf-btn-dark mt-5 w-full">
              进入第 {chapter.chapter} 套
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          </article>
        );
      })}
    </div>
  </div>
);

export default ProjectManagementExamIndex;

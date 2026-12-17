import { ArrowRight, BookOpen, CheckCircle2, FileText, Layers3, PencilLine } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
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

const totalQuestionCount = SOFTWARE_TESTING_SETS.reduce((sum, set) => sum + set.totalCount, 0);

const SoftwareTestingExamIndex = () => (
  <div className="space-y-5">
    {/* Header */}
    <div className="sf-card p-6 sm:p-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="sf-pill is-sage is-sm">
            <BookOpen className="h-3.5 w-3.5" />
            软件测试题库
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#151514] sm:text-[34px]">
            软件测试分套考试
          </h1>
          <p className="mt-1.5 text-sm text-[#5E5C57]">
            覆盖等价类、边界值、路径覆盖与白盒/黑盒测试实务题库。
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-sm">
          <div className="rounded-2xl bg-[#FDF4DC] px-4 py-3">
            <div className="text-xs font-medium text-[#5C4308]">套卷</div>
            <div className="sf-num mt-1 text-xl font-bold text-[#151514]">
              {SOFTWARE_TESTING_SETS.length}
            </div>
          </div>
          <div className="rounded-2xl bg-[#FAF9F6] px-4 py-3 border border-[rgba(21,21,20,0.065)]">
            <div className="text-xs font-medium text-[#8E8B84]">题量</div>
            <div className="sf-num mt-1 text-xl font-bold text-[#151514]">{totalQuestionCount}</div>
          </div>
          <div className="rounded-2xl bg-[#FAF9F6] px-4 py-3 border border-[rgba(21,21,20,0.065)]">
            <div className="text-xs font-medium text-[#8E8B84]">题型</div>
            <div className="sf-num mt-1 text-xl font-bold text-[#151514]">{TYPE_ORDER.length}</div>
          </div>
        </div>
      </div>
    </div>

    {/* Studioform 3-Col Grid */}
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {SOFTWARE_TESTING_SETS.map((set) => {
        const objectiveRatio = Math.round((set.objectiveCount / set.totalCount) * 100);
        return (
          <article key={set.setId} className="sf-card sf-card-interactive group flex flex-col p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="sf-num flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E2F0DF] text-lg font-bold text-[#356336]">
                {set.order}
              </div>
              <span className="sf-pill is-sm">{set.totalCount} 题</span>
            </div>

            <h2 className="mt-4 text-lg font-bold tracking-tight text-[#151514]">{set.title}</h2>

            <div className="mt-3 flex items-center gap-3">
              <div className="sf-prog-track">
                <div className="sf-prog-fill is-sage" style={{ width: `${objectiveRatio}%` }} />
              </div>
              <span className="sf-num text-xs font-semibold text-[#5E5C57]">客观 {objectiveRatio}%</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-[#5E5C57]">
              <div className="flex items-center gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2">
                <FileText className="h-3.5 w-3.5 text-[#356336]" />
                {set.totalCount} 道题
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#356336]" />
                {set.objectiveCount} 客观题
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2">
                <Layers3 className="h-3.5 w-3.5 text-[#E0A21B]" />
                {Object.values(set.typeCounts).filter(Boolean).length} 类题型
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2">
                <PencilLine className="h-3.5 w-3.5 text-[#A35433]" />
                {set.subjectiveCount} 简答题
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {TYPE_ORDER.filter((type) => set.typeCounts[type] > 0).map((type) => (
                <span key={type} className="sf-pill is-sm is-amber">
                  {SOFTWARE_TESTING_TYPE_LABELS[type]} {set.typeCounts[type]}
                </span>
              ))}
            </div>

            <Link to={`/software-testing-exam/${set.setId}`} className="sf-btn-dark mt-5 w-full">
              进入第 {set.order} 套
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          </article>
        );
      })}
    </div>
  </div>
);

export default SoftwareTestingExamIndex;

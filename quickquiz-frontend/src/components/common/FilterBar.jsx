import { useState } from 'react';
import { Check, Filter, Search } from 'lucide-react';

const FilterBar = ({ onFilterChange }) => {
  const [activeDifficulty, setActiveDifficulty] = useState('All');
  const [activeTags, setActiveTags] = useState([]);

  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];
  const tags = ['Java', 'React', 'Network', 'Database', 'Spring Boot', 'System Design'];

  const toggleTag = (tag) => {
    setActiveTags((prev) => {
      const next = prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag];
      onFilterChange?.({ difficulty: activeDifficulty, tags: next });
      return next;
    });
  };

  return (
    <div className="sf-card space-y-4 p-4">
      <div className="flex gap-3">
        <div className="sf-search-pill flex-1">
          <Search className="h-4 w-4 text-[#8E8B84]" />
          <input
            type="text"
            placeholder="搜索题目内容、选项或解析…"
            className="w-full bg-transparent text-sm text-[#151514] placeholder-[#8E8B84] focus:outline-none"
          />
        </div>
        <button type="button" className="sf-btn-soft h-[38px]">
          <Filter className="h-4 w-4" />
          更多筛选
        </button>
      </div>

      <div className="h-px bg-[rgba(21,21,20,0.065)]" />

      <div className="flex flex-col gap-3 text-sm lg:flex-row lg:items-center">
        <div className="flex items-center gap-2.5">
          <span className="whitespace-nowrap text-xs font-semibold text-[#8E8B84]">难度等级</span>
          <div className="flex flex-wrap gap-1.5">
            {difficulties.map((diff) => (
              <button
                type="button"
                key={diff}
                onClick={() => {
                  setActiveDifficulty(diff);
                  onFilterChange?.({ difficulty: diff, tags: activeTags });
                }}
                className={`sf-pill is-sm ${activeDifficulty === diff ? 'is-amber' : ''}`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden h-5 w-px bg-[rgba(21,21,20,0.08)] lg:block" />

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="whitespace-nowrap text-xs font-semibold text-[#8E8B84]">知识标签</span>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => {
              const active = activeTags.includes(tag);
              return (
                <button
                  type="button"
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`sf-pill is-sm ${active ? 'bg-[#151514] text-white' : ''}`}
                >
                  {active && <Check className="h-3 w-3" />}
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;

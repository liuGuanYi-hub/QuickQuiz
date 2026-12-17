import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Layers, Pencil, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import { CopyButton, SixDotOrbit } from '../components/StudioMotion';

const PAGE_SIZE = 10;

const QUESTION_TYPES = [
  { value: 'SINGLE_CHOICE', label: '单选题', pill: 'is-sage' },
  { value: 'MULTIPLE_CHOICE', label: '多选题', pill: 'is-amber' },
  { value: 'TRUE_FALSE', label: '判断题', pill: '' },
];

const emptyForm = () => ({
  content: '',
  type: 'SINGLE_CHOICE',
  optionsText: '',
  answer: '',
  difficulty: 3,
});

const QuestionBank = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [search, setSearch] = useState(initialQuery);
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    if (q !== search) {
      setSearch(q);
      setSearchInput(q);
      setPage(0);
    }
  }, [searchParams, search]);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axiosInstance.get('/questions', {
        params: {
          page,
          size: PAGE_SIZE,
          sort: 'id,desc',
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(typeFilter !== 'ALL' ? { type: typeFilter } : {}),
        },
      });
      setItems(data.content ?? []);
      setTotalPages(data.totalPages ?? 0);
      setTotalElements(data.totalElements ?? 0);
    } catch (e) {
      setError(e.response?.data?.message || e.message || '加载失败');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleSearch = (e) => {
    e.preventDefault();
    const next = searchInput.trim();
    setPage(0);
    setSearch(next);
    if (next) {
      setSearchParams({ q: next });
    } else {
      setSearchParams({});
    }
  };

  const parseOptions = (text, type) => {
    const lines = text.split('\n').map((s) => s.trim()).filter(Boolean);
    if (type === 'TRUE_FALSE') return null;
    return lines;
  };

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (q) => {
    setEditId(q.id);
    setForm({
      content: q.content ?? '',
      type: q.type ?? 'SINGLE_CHOICE',
      optionsText: (q.options ?? []).join('\n'),
      answer: q.answer ?? '',
      difficulty: q.difficulty ?? 3,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const { content, type, optionsText, answer, difficulty } = form;
    const options = parseOptions(optionsText, type);
    const body = {
      content,
      type,
      answer,
      difficulty: Number(difficulty),
    };
    if (type !== 'TRUE_FALSE') body.options = options;

    setSaving(true);
    try {
      if (editId) {
        await axiosInstance.put(`/questions/${editId}`, body);
      } else {
        await axiosInstance.post('/questions', body);
      }
      setModalOpen(false);
      setForm(emptyForm());
      setEditId(null);
      await fetchQuestions();
    } catch (err) {
      const msg =
        (err.response?.data?.fields && Object.values(err.response.data.fields).join(' ')) ||
        err.response?.data?.message ||
        '保存失败';
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('确定删除该题目？')) return;
    try {
      await axiosInstance.delete(`/questions/${id}`);
      await fetchQuestions();
    } catch (err) {
      alert(err.response?.data?.message || '删除失败');
    }
  };

  const typeMeta = (t) => QUESTION_TYPES.find((x) => x.value === t) || { label: t, pill: '' };

  const avgDifficulty = useMemo(() => {
    if (!items.length) return '—';
    const sum = items.reduce((acc, q) => acc + Number(q.difficulty || 0), 0);
    return (sum / items.length).toFixed(1);
  }, [items]);

  const formatCopyQuestion = (q) => {
    const opts = (q.options || []).map((o, idx) => `${String.fromCharCode(65 + idx)}. ${o}`).join('\n');
    return `${q.content}${opts ? `\n${opts}` : ''}\n答案：${q.answer}`;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#151514] sm:text-[34px]">题库中心</h1>
          <p className="mt-1 text-sm text-[#5E5C57]">检索、编辑、复制与结构化维护个人刷题资产。</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTypeFilter('ALL');
              setPage(0);
            }}
            className={`sf-pill ${typeFilter === 'ALL' ? 'is-amber' : ''}`}
          >
            全部题型
          </button>
          {QUESTION_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => {
                setTypeFilter(t.value);
                setPage(0);
              }}
              className={`sf-pill ${typeFilter === t.value ? 'is-amber' : ''}`}
            >
              {t.label}
            </button>
          ))}
          <button type="button" onClick={openCreate} className="sf-btn-dark">
            <Plus className="h-4 w-4" />
            新建题目
          </button>
        </div>
      </div>

      {/* 3-Up KPI Row */}
      <section className="grid gap-3.5 sm:grid-cols-3">
        <div className="sf-kpi is-warm">
          <div className="sf-kpi-ic">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <div className="sf-kpi-lbl">题库总条目</div>
            <div className="sf-kpi-val">{totalElements}</div>
          </div>
        </div>
        <div className="sf-kpi">
          <div className="sf-kpi-ic">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <div className="sf-kpi-lbl">当前页展示</div>
            <div className="sf-kpi-val">{items.length} 题</div>
          </div>
        </div>
        <div className="sf-kpi">
          <div className="sf-kpi-ic">
            <Sparkles className="h-4 w-4 text-[#E0A21B]" />
          </div>
          <div>
            <div className="sf-kpi-lbl">当前平均难度</div>
            <div className="sf-kpi-val">{avgDifficulty}</div>
          </div>
        </div>
      </section>

      {/* Search Strip + Porcelain Table */}
      <section className="sf-card overflow-hidden p-5 sm:p-6">
        <form onSubmit={handleSearch} className="mb-5 flex flex-wrap items-center gap-3">
          <div className="sf-search-pill min-w-[240px] flex-1">
            <Search className="h-4 w-4 shrink-0 text-[#8E8B84]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="按题干或选项关键词搜索…"
              className="w-full bg-transparent text-sm text-[#151514] placeholder-[#8E8B84] focus:outline-none"
            />
          </div>
          <button type="submit" className="sf-btn-dark h-[38px]">
            搜索
          </button>
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSearchInput('');
                setSearchParams({});
                setPage(0);
              }}
              className="sf-pill"
            >
              清空筛选
            </button>
          )}
        </form>

        {error && (
          <div className="mb-4 rounded-2xl bg-[#FCECE4] px-4 py-3 text-sm font-medium text-[#A35433]">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="sf-table min-w-[680px]">
            <thead>
              <tr>
                <th className="w-20">编号</th>
                <th>题干内容</th>
                <th className="w-28">题型</th>
                <th className="w-28">难度</th>
                <th className="w-52 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <SixDotOrbit label="正在加载题库…" />
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-sm text-[#8E8B84]">
                    暂无符合条件的题目，点击右上角「新建题目」添加。
                  </td>
                </tr>
              ) : (
                items.map((q) => {
                  const meta = typeMeta(q.type);
                  const diff = Number(q.difficulty || 0);
                  return (
                    <tr key={q.id}>
                      <td className="sf-num font-semibold text-[#5E5C57]">#{q.id}</td>
                      <td className="max-w-lg">
                        <div className="truncate font-medium text-[#151514]" title={q.content}>
                          {q.content}
                        </div>
                        {q.options?.length > 0 && (
                          <div className="mt-1 truncate text-xs text-[#8E8B84]">
                            答案：{q.answer} · 共 {q.options.length} 项
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`sf-pill is-sm ${meta.pill}`}>{meta.label}</span>
                      </td>
                      <td>
                        <div className="flex items-center gap-1" title={`难度 ${diff}/5`}>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <span
                              key={n}
                              className={`h-2 w-2 rounded-full ${
                                n <= diff ? 'bg-[#F4BF3A]' : 'bg-[#EFECE6]'
                              }`}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <CopyButton text={formatCopyQuestion(q)} label="复制" />
                          <button
                            type="button"
                            onClick={() => openEdit(q)}
                            className="sf-pill is-sm"
                          >
                            <Pencil className="h-3 w-3" />
                            编辑
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(q.id)}
                            className="sf-pill is-sm is-over"
                          >
                            <Trash2 className="h-3 w-3" />
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(21,21,20,0.065)] pt-4 text-xs text-[#5E5C57]">
          <span className="sf-num">
            共 {totalElements} 条 · 第 {page + 1} / {Math.max(totalPages, 1)} 页
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 0 || loading}
              onClick={() => setPage((p) => p - 1)}
              className="sf-pill is-sm disabled:opacity-45"
            >
              上一页
            </button>
            <button
              type="button"
              disabled={page >= totalPages - 1 || loading || totalPages === 0}
              onClick={() => setPage((p) => p + 1)}
              className="sf-pill is-sm disabled:opacity-45"
            >
              下一页
            </button>
          </div>
        </div>
      </section>

      {/* Studioform Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#151514]/40 p-4 backdrop-blur-[2px]">
          <div className="sf-card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#151514]">{editId ? '编辑题目' : '新建题目'}</h2>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditId(null);
                }}
                className="sf-ic-btn"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">题型</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                  className="sf-select"
                >
                  {QUESTION_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">题干</label>
                <textarea
                  required
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  rows={3}
                  className="sf-textarea"
                  placeholder="输入题目完整题干…"
                />
              </div>

              {form.type !== 'TRUE_FALSE' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">选项（每行一项）</label>
                  <textarea
                    required
                    value={form.optionsText}
                    onChange={(e) => setForm((f) => ({ ...f, optionsText: e.target.value }))}
                    rows={4}
                    placeholder={'选项 A\n选项 B\n选项 C\n选项 D'}
                    className="sf-textarea font-mono text-xs"
                  />
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">
                    {form.type === 'MULTIPLE_CHOICE' ? '答案（英文逗号分隔）' : '正确答案'}
                  </label>
                  {form.type === 'TRUE_FALSE' ? (
                    <select
                      value={form.answer}
                      onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value }))}
                      className="sf-select"
                      required
                    >
                      <option value="">请选择</option>
                      <option value="True">True</option>
                      <option value="False">False</option>
                    </select>
                  ) : (
                    <input
                      required
                      value={form.answer}
                      onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value }))}
                      className="sf-input"
                      placeholder={form.type === 'MULTIPLE_CHOICE' ? '如 A,B,C' : '如 B'}
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">难度等级 (1–5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    required
                    value={form.difficulty}
                    onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
                    className="sf-input sf-num"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-[rgba(21,21,20,0.065)] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditId(null);
                  }}
                  className="sf-btn-soft"
                >
                  取消
                </button>
                <button type="submit" disabled={saving} className="sf-btn-dark">
                  {saving ? '保存中…' : '保存题目'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionBank;

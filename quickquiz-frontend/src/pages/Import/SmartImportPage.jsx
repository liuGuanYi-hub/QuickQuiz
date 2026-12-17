import { useCallback, useRef, useState } from 'react';
import {
  AlertCircle,
  BrainCircuit,
  Camera,
  CheckCircle2,
  Database,
  Download,
  FileText,
  Image as ImageIcon,
  Sparkles,
  X,
} from 'lucide-react';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import { CopyButton, SixDotOrbit } from '../../components/StudioMotion';

const BATCH_MAX = 200;
const CHUNK_DELAY_MS = 120;
const AI_GENERATE_TIMEOUT_MS = 120000;
const AI_IMPORT_FADE_DELAY_MS = 700;
const AI_IMPORT_REMOVE_DELAY_MS = 1400;

const QUESTION_TYPES = [
  { value: 'SINGLE_CHOICE', label: '单选题' },
  { value: 'MULTIPLE_CHOICE', label: '多选题' },
  { value: 'TRUE_FALSE', label: '判断题' },
];

const AI_PROVIDERS = {
  SILICONFLOW: {
    label: 'SiliconFlow',
    apiUrl: 'https://api.siliconflow.cn/v1/chat/completions',
    model: 'Qwen/Qwen2.5-7B-Instruct',
  },
  DEEPSEEK: {
    label: 'DeepSeek',
    apiUrl: 'https://api.deepseek.com/chat/completions',
    model: 'deepseek-chat',
  },
  MINIMAX: {
    label: 'MiniMax',
    apiUrl: 'https://api.minimaxi.com/v1/chat/completions',
    model: 'MiniMax-M2.7',
  },
};

const TEMPLATE_SAMPLE = 'TCP 三次握手完成后进入哪种状态？#LISTEN#SYN_SENT#ESTABLISHED#TIME_WAIT#C';

const SmartImportPage = () => {
  const { user } = useAuth();
  const [importText, setImportText] = useState('');
  const [parsedQuestions, setParsedQuestions] = useState([]);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ done: 0, total: 0 });
  const [importMessage, setImportMessage] = useState(null);

  // AI 出题状态
  const [aiOpen, setAiOpen] = useState(false);
  const [aiMaterial, setAiMaterial] = useState('');
  const [aiType, setAiType] = useState('SINGLE_CHOICE');
  const [aiCount, setAiCount] = useState(5);
  const [aiProvider, setAiProvider] = useState('DEEPSEEK');
  const [aiApiUrl, setAiApiUrl] = useState(AI_PROVIDERS.DEEPSEEK.apiUrl);
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiModel, setAiModel] = useState(AI_PROVIDERS.DEEPSEEK.model);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [aiResults, setAiResults] = useState([]);
  const [aiImportStates, setAiImportStates] = useState({});

  // OCR 状态
  const [ocrOpen, setOcrOpen] = useState(false);
  const [ocrImage, setOcrImage] = useState(null);
  const [ocrImagePreview, setOcrImagePreview] = useState(null);
  const [ocrRecognizing, setOcrRecognizing] = useState(false);
  const [ocrError, setOcrError] = useState(null);
  const [ocrText, setOcrText] = useState('');
  const ocrFileRef = useRef(null);

  const handleParse = (textOverride) => {
    const raw = typeof textOverride === 'string' ? textOverride : importText;
    if (!raw.trim()) return;
    const lines = raw.split('\n').filter((line) => line.trim() !== '');
    const results = lines.map((line, index) => {
      const parts = line.split('#');
      if (parts.length >= 6) {
        return {
          id: index + 1,
          content: parts[0].trim(),
          options: parts.slice(1, -1).map((opt) => opt.trim()),
          answer: parts[parts.length - 1].trim(),
          difficulty: 3,
          status: 'success',
        };
      }
      return {
        id: index + 1,
        raw: line,
        status: 'error',
        errorMsg: '格式不匹配，需：题目#选项A#选项B#选项C#选项D#答案',
      };
    });
    setParsedQuestions(results);
    setImportMessage(null);
  };

  const handleExportJSON = () => {
    const validQuestions = parsedQuestions.filter((q) => q.status === 'success');
    if (validQuestions.length === 0) return;
    const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(validQuestions, null, 2))}`;
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = 'questions_export.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const toApiPayload = (questions) =>
    questions.map((q) => ({
      content: q.content,
      type: q.type || 'SINGLE_CHOICE',
      options: q.options,
      answer: q.answer,
      difficulty: q.difficulty || 3,
    }));

  const handleImportToServer = async (questionsToImport) => {
    const validQuestions = questionsToImport || parsedQuestions.filter((q) => q.status === 'success');
    if (validQuestions.length === 0) {
      setImportMessage({ type: 'error', text: '没有可导入的题目，请先解析或生成有效题目。' });
      return false;
    }

    setImporting(true);
    setImportMessage(null);
    const payloads = toApiPayload(validQuestions);
    const total = payloads.length;
    let done = 0;

    try {
      for (let i = 0; i < payloads.length; i += BATCH_MAX) {
        const chunk = payloads.slice(i, i + BATCH_MAX);
        await axiosInstance.post('/questions/batch', { questions: chunk });
        done += chunk.length;
        setImportProgress({ done, total });
        if (i + BATCH_MAX < payloads.length) await new Promise((r) => setTimeout(r, CHUNK_DELAY_MS));
      }
      setImportMessage({ type: 'ok', text: `已成功导入 ${total} 道题到题库中心。` });
      return true;
    } catch (err) {
      const msg =
        (err.response?.data?.fields && Object.values(err.response.data.fields).join(' ')) ||
        err.response?.data?.message ||
        err.message ||
        '导入失败';
      setImportMessage({ type: 'error', text: msg });
      return false;
    } finally {
      setImporting(false);
      setImportProgress({ done: 0, total: 0 });
    }
  };

  const handleAiGenerate = async (demoSample = false) => {
    if (!aiMaterial.trim()) {
      setAiError('请输入学习材料内容');
      return;
    }
    if (!demoSample) {
      if (!aiApiUrl.trim()) {
        setAiError('请输入 API URL');
        return;
      }
      if (!aiApiKey.trim()) {
        setAiError('请输入 API Key');
        return;
      }
    }
    setAiGenerating(true);
    setAiError(null);
    try {
      const { data } = await axiosInstance.post(
        '/ai/generate',
        {
          material: aiMaterial,
          count: aiCount,
          type: aiType,
          provider: aiProvider,
          apiUrl: aiApiUrl,
          apiKey: demoSample ? 'demo' : aiApiKey,
          model: aiModel,
        },
        { timeout: AI_GENERATE_TIMEOUT_MS },
      );
      if (data.error) {
        setAiError(data.message || 'AI 生成失败');
      } else {
        setAiImportStates({});
        setAiResults(
          (data.questions || []).map((question, index) => ({
            ...question,
            _clientId: `${Date.now()}-${index}`,
          })),
        );
      }
    } catch (err) {
      const message =
        err.code === 'ECONNABORTED'
          ? 'AI 生成超时，请减少生成数量或学习材料长度后重试。'
          : err.response?.data?.message || err.message || 'AI 生成失败，请检查网络或配置。';
      setAiError(message);
    } finally {
      setAiGenerating(false);
    }
  };

  const handleAiImport = async (question) => {
    const id = question._clientId;
    setAiImportStates((prev) => ({ ...prev, [id]: 'importing' }));
    const success = await handleImportToServer([{ ...question, status: 'success' }]);
    if (!success) {
      setAiImportStates((prev) => ({ ...prev, [id]: 'idle' }));
      return;
    }
    setAiImportStates((prev) => ({ ...prev, [id]: 'imported' }));
    window.setTimeout(() => {
      setAiImportStates((prev) => ({ ...prev, [id]: 'fading' }));
    }, AI_IMPORT_FADE_DELAY_MS);
    window.setTimeout(() => {
      setAiResults((prev) => prev.filter((item) => item._clientId !== id));
      setAiImportStates((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, AI_IMPORT_REMOVE_DELAY_MS);
  };

  const handleAiUseText = (q) => {
    const newLine = `${q.content}#${q.options.join('#')}#${q.answer}`;
    const merged = importText + (importText ? '\n' : '') + newLine;
    setImportText(merged);
    handleParse(merged);
  };

  const handleOcrFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setOcrImage(file);
    const reader = new FileReader();
    reader.onload = (ev) => setOcrImagePreview(ev.target.result);
    reader.readAsDataURL(file);
    setOcrError(null);
    setOcrText('');
  };

  const handleOcrRecognize = async () => {
    if (!ocrImage) {
      setOcrError('请先选择图片');
      return;
    }
    setOcrRecognizing(true);
    setOcrError(null);
    setOcrText('');
    try {
      const formData = new FormData();
      formData.append('image', ocrImage);
      const { data } = await axiosInstance.post('/ocr/recognize', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.error) {
        setOcrError(data.message || '识别失败');
      } else {
        setOcrText(data.text || '(未识别到文字)');
      }
    } catch (err) {
      setOcrError(err.response?.data?.message || err.message || 'OCR 识别失败，请检查网络或配置。');
    } finally {
      setOcrRecognizing(false);
    }
  };

  const handleOcrImportText = () => {
    if (!ocrText.trim()) return;
    const merged = importText + (importText ? '\n' : '') + ocrText;
    setImportText(merged);
    setAiOpen(false);
    setOcrOpen(false);
    handleParse(merged);
  };

  const handleDrop = useCallback((e, target) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (target === 'ocr') {
      setOcrImage(file);
      const reader = new FileReader();
      reader.onload = (ev) => setOcrImagePreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  }, []);

  const allParsed = parsedQuestions.filter((q) => q.status === 'success');

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#151514] sm:text-[34px]">智能录入与解析</h1>
          <p className="mt-1 text-sm text-[#5E5C57]">支持文本批量导入、AI 材料出题与 OCR 拍照识题。</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportJSON}
            disabled={allParsed.length === 0}
            className="sf-btn-soft"
          >
            <Download className="h-4 w-4" />
            导出 JSON
          </button>
          <button
            type="button"
            onClick={() => handleImportToServer()}
            disabled={importing || allParsed.length === 0}
            className="sf-btn-dark"
          >
            <Database className="h-4 w-4" />
            {importing ? `导入中 ${importProgress.done}/${importProgress.total}…` : '导入到题库'}
          </button>
        </div>
      </div>

      {importMessage && (
        <div
          className={`rounded-2xl px-4 py-3 text-sm font-medium ${
            importMessage.type === 'ok'
              ? 'bg-[#E2F0DF] text-[#356336]'
              : 'bg-[#FCECE4] text-[#A35433]'
          }`}
        >
          {importMessage.text}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left Main Area */}
        <div className="space-y-4 lg:col-span-2">
          <div className="sf-card p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-[#151514]">
                <FileText className="h-5 w-5 text-[#E0A21B]" />
                文本 / Markdown 批量解析
              </h2>
              <div className="flex items-center gap-2">
                <CopyButton text={TEMPLATE_SAMPLE} label="复制示例行" />
                <button
                  type="button"
                  onClick={() => {
                    setImportText(TEMPLATE_SAMPLE);
                    handleParse(TEMPLATE_SAMPLE);
                  }}
                  className="sf-pill is-amber is-sm"
                >
                  填入示例
                </button>
              </div>
            </div>

            <p className="mb-3 text-xs text-[#5E5C57]">
              单行结构：
              <code className="ml-1 rounded-lg bg-[#EFECE6] px-2 py-0.5 font-mono text-[#5C4308]">
                题目#选项A#选项B#选项C#选项D#答案
              </code>
            </p>

            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="在此粘贴题目文本，每行一题，支持单选、多选、判断题…"
              className="sf-textarea h-48 resize-y font-mono text-xs leading-6"
            />

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button type="button" onClick={() => handleParse()} className="sf-btn-dark">
                解析文本
              </button>
              {importText && (
                <button
                  type="button"
                  onClick={() => {
                    setImportText('');
                    setParsedQuestions([]);
                  }}
                  className="sf-btn-soft"
                >
                  清空
                </button>
              )}
            </div>
          </div>

          {/* AI + OCR Quick Entries */}
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setAiOpen(true);
                setOcrOpen(false);
              }}
              className="sf-card sf-card-interactive is-warm flex items-center gap-4 p-5 text-left"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F8E5B3] text-[#5C4308]">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-[#151514]">AI 辅助出题</div>
                <div className="mt-0.5 text-xs text-[#5C4308]">粘贴讲义或笔记，一键生成结构化题目</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setOcrOpen(true);
                setAiOpen(false);
              }}
              className="sf-card sf-card-interactive flex items-center gap-4 p-5 text-left"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E2F0DF] text-[#356336]">
                <Camera className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-[#151514]">OCR 拍照识题</div>
                <div className="mt-0.5 text-xs text-[#5E5C57]">上传试卷截图或照片自动提取文字</div>
              </div>
            </button>
          </div>

          {/* Preview Area */}
          {(parsedQuestions.length > 0 || aiResults.length > 0) && (
            <div className="sf-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-[#151514]">
                  预览结果（{allParsed.length + aiResults.length} 道待入库）
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setParsedQuestions([]);
                    setAiResults([]);
                  }}
                  className="sf-pill is-sm"
                >
                  <X className="h-3.5 w-3.5" />
                  清空预览
                </button>
              </div>

              <div className="max-h-88 space-y-3 overflow-y-auto pr-1">
                {aiResults.map((q, idx) => {
                  const importState = aiImportStates[q._clientId];
                  const imported = importState === 'imported' || importState === 'fading';
                  return (
                    <div
                      key={q._clientId || `ai-${idx}`}
                      className={`rounded-2xl border p-4 transition-all duration-700 ${
                        importState === 'fading' ? '-translate-y-1 opacity-0' : 'translate-y-0 opacity-100'
                      } ${
                        imported
                          ? 'border-[#7EBA7A]/40 bg-[#E2F0DF]/45'
                          : 'border-[#F4BF3A]/35 bg-[#FDF4DC]/65'
                      }`}
                    >
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          {imported ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#356336]" />
                          ) : (
                            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#E0A21B]" />
                          )}
                          <span className="text-sm font-semibold text-[#151514]">{q.content}</span>
                        </div>
                        <CopyButton text={`${q.content}\n答案：${q.answer}`} label="复制" />
                      </div>
                      <div className="ml-6 mb-3 grid grid-cols-1 gap-1 text-xs text-[#5E5C57] sm:grid-cols-2">
                        {q.options?.map((opt, i) => (
                          <div key={i} className={opt === q.answer ? 'font-bold text-[#356336]' : ''}>
                            {String.fromCharCode(65 + i)}. {opt}
                          </div>
                        ))}
                      </div>
                      <div className="ml-6 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleAiImport(q)}
                          disabled={importing || importState === 'importing' || imported}
                          className={`sf-pill is-sm ${imported ? 'is-sage' : 'bg-[#151514] text-white'}`}
                        >
                          {importState === 'importing' ? '导入中…' : imported ? '已导入' : '导入此题'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAiUseText(q)}
                          disabled={importState === 'importing' || imported}
                          className="sf-pill is-sm"
                        >
                          追加到文本区
                        </button>
                      </div>
                    </div>
                  );
                })}

                {parsedQuestions.map((q) => (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 ${
                      q.status === 'success'
                        ? 'border-[#7EBA7A]/35 bg-[#E2F0DF]/35'
                        : 'border-[#A35433]/30 bg-[#FCECE4]/70'
                    }`}
                  >
                    {q.status === 'success' ? (
                      <div>
                        <div className="flex items-start gap-2 text-sm font-semibold text-[#151514]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#356336]" />
                          <span>{q.content}</span>
                        </div>
                        <div className="mt-2 ml-6 grid grid-cols-1 gap-1 border-l-2 border-[#7EBA7A]/50 pl-3 text-xs text-[#5E5C57] sm:grid-cols-2">
                          {q.options.map((opt, i) => (
                            <div key={i} className={opt === q.answer ? 'font-bold text-[#356336]' : ''}>
                              {String.fromCharCode(65 + i)}. {opt}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1 text-xs text-[#A35433]">
                        <div className="font-semibold">解析失败（第 {q.id} 行）</div>
                        <code className="block rounded-lg bg-white/70 p-1.5 font-mono">{q.raw}</code>
                        <div>{q.errorMsg}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Contextual Workbench */}
        <div className="space-y-4">
          {aiOpen && (
            <div className="sf-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-[#151514]">
                  <BrainCircuit className="h-5 w-5 text-[#E0A21B]" />
                  AI 辅助出题
                </h2>
                <button type="button" onClick={() => setAiOpen(false)} className="sf-ic-btn">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">题型</label>
                  <div className="flex flex-wrap gap-1.5">
                    {QUESTION_TYPES.map((t) => (
                      <button
                        type="button"
                        key={t.value}
                        onClick={() => setAiType(t.value)}
                        className={`sf-pill is-sm ${aiType === t.value ? 'is-amber' : ''}`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">
                    生成数量：<span className="sf-num font-bold text-[#151514]">{aiCount} 道</span>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={20}
                    value={aiCount}
                    onChange={(e) => setAiCount(Number(e.target.value))}
                    className="w-full accent-[#E0A21B]"
                  />
                </div>

                <div className="space-y-2.5 rounded-2xl bg-[#FAF9F6] p-3.5 border border-[rgba(21,21,20,0.065)]">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5E5C57]">AI 服务商</label>
                    <select
                      value={aiProvider}
                      onChange={(e) => {
                        const next = e.target.value;
                        const preset = AI_PROVIDERS[next];
                        setAiProvider(next);
                        setAiApiUrl(preset.apiUrl);
                        setAiModel(preset.model);
                      }}
                      className="sf-select h-9 text-xs"
                    >
                      {Object.entries(AI_PROVIDERS).map(([value, item]) => (
                        <option key={value} value={value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5E5C57]">API URL</label>
                    <input
                      value={aiApiUrl}
                      onChange={(e) => setAiApiUrl(e.target.value)}
                      className="sf-input h-9 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5E5C57]">API Key</label>
                    <input
                      type="password"
                      value={aiApiKey}
                      onChange={(e) => setAiApiKey(e.target.value)}
                      placeholder="sk-..."
                      className="sf-input h-9 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5E5C57]">模型</label>
                    <input
                      value={aiModel}
                      onChange={(e) => setAiModel(e.target.value)}
                      className="sf-input h-9 font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">学习材料</label>
                  <textarea
                    value={aiMaterial}
                    onChange={(e) => setAiMaterial(e.target.value)}
                    rows={5}
                    placeholder="粘贴教材段落、面试笔记或知识点…"
                    className="sf-textarea text-xs"
                  />
                </div>

                {aiError && (
                  <div className="flex items-start gap-2 rounded-2xl bg-[#FCECE4] p-3 text-xs text-[#A35433]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{aiError}</span>
                  </div>
                )}

                {aiGenerating ? (
                  <div className="flex justify-center py-2">
                    <SixDotOrbit size="sm" label="AI 正在出题…" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleAiGenerate(false)}
                      disabled={!aiMaterial.trim() || !aiApiUrl.trim() || !aiApiKey.trim()}
                      className="sf-btn-dark w-full"
                    >
                      <Sparkles className="h-4 w-4" />
                      生成 {aiCount} 道题目
                    </button>
                    {user?.isDemo && (
                      <button
                        type="button"
                        onClick={() => handleAiGenerate(true)}
                        disabled={!aiMaterial.trim()}
                        className="sf-btn-amber w-full"
                      >
                        使用本地演示样例生成
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {ocrOpen && !aiOpen && (
            <div className="sf-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-[#151514]">
                  <Camera className="h-5 w-5 text-[#356336]" />
                  OCR 拍照识题
                </h2>
                <button type="button" onClick={() => setOcrOpen(false)} className="sf-ic-btn">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                className="cursor-pointer rounded-2xl border-2 border-dashed border-[rgba(21,21,20,0.16)] bg-[#FAF9F6] p-6 text-center transition hover:border-[#E0A21B]"
                onDrop={(e) => handleDrop(e, 'ocr')}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => ocrFileRef.current?.click()}
              >
                {ocrImagePreview ? (
                  <img src={ocrImagePreview} alt="预览" className="mx-auto max-h-48 rounded-xl" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-[#5E5C57]">
                    <ImageIcon className="h-9 w-9 text-[#8E8B84]" />
                    <p className="text-sm font-semibold">点击或拖拽上传题目图片</p>
                    <p className="text-xs text-[#8E8B84]">支持 JPG / PNG / WEBP，最大 5MB</p>
                  </div>
                )}
                <input ref={ocrFileRef} type="file" accept="image/*" className="hidden" onChange={handleOcrFileChange} />
              </div>

              {ocrError && (
                <div className="mt-3 flex items-start gap-2 rounded-2xl bg-[#FCECE4] p-3 text-xs text-[#A35433]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{ocrError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleOcrRecognize}
                disabled={!ocrImage || ocrRecognizing}
                className="sf-btn-dark mt-4 w-full"
              >
                {ocrRecognizing ? <SixDotOrbit size="sm" /> : '开始识别文字'}
              </button>

              {ocrText && (
                <div className="mt-4 space-y-2">
                  <textarea
                    value={ocrText}
                    onChange={(e) => setOcrText(e.target.value)}
                    rows={5}
                    className="sf-textarea font-mono text-xs"
                  />
                  <button type="button" onClick={handleOcrImportText} className="sf-btn-amber w-full">
                    追加到文本解析区
                  </button>
                </div>
              )}
            </div>
          )}

          {!aiOpen && !ocrOpen && (
            <div className="sf-card is-warm p-6">
              <span className="sf-pill is-amber is-sm">录入工作流指南</span>
              <h3 className="mt-3 text-lg font-bold text-[#151514]">三种录题途径任选</h3>
              <ul className="mt-3 space-y-2.5 text-xs leading-5 text-[#5C4308]">
                <li>1. 直接粘贴「#」分隔文本批量入库，或一键填入示例测试。</li>
                <li>2. 打开「AI 辅助出题」根据讲义或源码笔记自动出题。</li>
                <li>3. 上传试卷截图经 OCR 识别后微调入库。</li>
              </ul>
              <button type="button" onClick={() => setAiOpen(true)} className="sf-btn-dark mt-5 w-full">
                <Sparkles className="h-4 w-4" />
                立即打开 AI 出题
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartImportPage;

const DEMO_FLAG_KEY = 'quickquiz_demo_mode';
const DEMO_DB_KEY = 'quickquiz_demo_db_v1';

const isoDaysAgo = (days, hour = 10, minute = 30) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

const dateKeyDaysAgo = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const createSeedDb = () => ({
  nextId: 100,
  questions: [
    {
      id: 12,
      content: '在 HTTP/1.1 协议中，以下哪个状态码表示客户端请求资源需要身份认证且未提供有效凭据？',
      type: 'SINGLE_CHOICE',
      options: ['400 Bad Request', '401 Unauthorized', '403 Forbidden', '404 Not Found'],
      answer: 'B',
      difficulty: 2,
    },
    {
      id: 11,
      content: 'React 中哪几个 Hook 可以用于性能优化或缓存计算结果与回调函数引用？',
      type: 'MULTIPLE_CHOICE',
      options: ['useMemo', 'useCallback', 'useState', 'useEffect'],
      answer: 'A,B',
      difficulty: 3,
    },
    {
      id: 10,
      content: 'MySQL InnoDB 存储引擎默认的事务隔离级别是 REPEATABLE READ（可重复读）。',
      type: 'TRUE_FALSE',
      options: ['True', 'False'],
      answer: 'True',
      difficulty: 2,
    },
    {
      id: 9,
      content: 'Spring Boot 中用于将方法返回值直接序列化为 JSON 写入 HTTP 响应体的组合注解是？',
      type: 'SINGLE_CHOICE',
      options: ['@Controller', '@Service', '@RestController', '@Configuration'],
      answer: 'C',
      difficulty: 1,
    },
    {
      id: 8,
      content: '以下关于 JWT（JSON Web Token）的说法中，正确的有哪些？',
      type: 'MULTIPLE_CHOICE',
      options: [
        '由 Header、Payload、Signature 三部分组成',
        'Payload 默认仅做 Base64Url 编码而非加密',
        '服务端无需存储会话状态即可完成验签',
        'JWT 一旦签发就无法被任何浏览器读取内容',
      ],
      answer: 'A,B,C',
      difficulty: 3,
    },
    {
      id: 7,
      content: 'CSS Grid 布局中，grid-template-columns: 1fr 2fr 表示两列按 1:2 比例分配剩余可用空间。',
      type: 'TRUE_FALSE',
      options: ['True', 'False'],
      answer: 'True',
      difficulty: 1,
    },
    {
      id: 6,
      content: '软件工程中，等价类划分和边界值分析属于哪种测试方法？',
      type: 'SINGLE_CHOICE',
      options: ['白盒测试', '黑盒测试', '静态代码走查', '单元测试覆盖'],
      answer: 'B',
      difficulty: 2,
    },
    {
      id: 5,
      content: '在项目管理挣值分析（EVM）中，SPI（进度绩效指数）小于 1 说明当前进度状态是？',
      type: 'SINGLE_CHOICE',
      options: ['进度超前', '进度落后', '成本节约', '按计划完成'],
      answer: 'B',
      difficulty: 3,
    },
    {
      id: 4,
      content: 'TCP 三次握手过程中，第二次握手服务端发送的报文段中包含哪些标志位？',
      type: 'MULTIPLE_CHOICE',
      options: ['SYN', 'ACK', 'FIN', 'RST'],
      answer: 'A,B',
      difficulty: 2,
    },
    {
      id: 3,
      content: '使用 B+ 树索引时，联合索引 (a, b, c) 在仅查询 WHERE b = 2 AND c = 3 时仍能完整命中最左前缀索引。',
      type: 'TRUE_FALSE',
      options: ['True', 'False'],
      answer: 'False',
      difficulty: 4,
    },
    {
      id: 2,
      content: 'CMMI 能力成熟度模型中，第 3 级对应的是以下哪一项？',
      type: 'SINGLE_CHOICE',
      options: ['已管理级（Managed）', '已定义级（Defined）', '量化管理级（Quantitatively Managed）', '持续优化级（Optimizing）'],
      answer: 'B',
      difficulty: 3,
    },
    {
      id: 1,
      content: 'Java 17 中使用哪个关键字声明不可变数据载体类以自动生成构造器、getter、equals 和 hashCode？',
      type: 'SINGLE_CHOICE',
      options: ['struct', 'record', 'sealed', 'value'],
      answer: 'B',
      difficulty: 2,
    },
  ],
  wrongQuestions: [
    {
      id: 1,
      questionId: 3,
      source: 'QUESTION_BANK',
      content: '使用 B+ 树索引时，联合索引 (a, b, c) 在仅查询 WHERE b = 2 AND c = 3 时仍能完整命中最左前缀索引。',
      questionType: 'TRUE_FALSE',
      options: ['True', 'False'],
      correctAnswer: 'False',
      analysis: '联合索引遵循最左前缀匹配原则，跳过首列 a 直接按 b, c 查询无法直接命中索引树定位。',
      lastWrongAnswer: 'True',
      wrongCount: 3,
      consecutiveCorrect: 2,
      targetCorrect: 3,
      lastWrongAt: isoDaysAgo(1, 20, 15),
      mastered: false,
    },
    {
      id: 2,
      questionId: 8,
      source: 'QUESTION_BANK',
      content: '以下关于 JWT（JSON Web Token）的说法中，正确的有哪些？',
      questionType: 'MULTIPLE_CHOICE',
      options: [
        '由 Header、Payload、Signature 三部分组成',
        'Payload 默认仅做 Base64Url 编码而非加密',
        '服务端无需存储会话状态即可完成验签',
        'JWT 一旦签发就无法被任何浏览器读取内容',
      ],
      correctAnswer: 'A,B,C',
      analysis: 'JWT 的 Payload 是 Base64Url 明文编码，切勿存放密码等敏感字段，签名仅防篡改不防读取。',
      lastWrongAnswer: 'A,C',
      wrongCount: 4,
      consecutiveCorrect: 1,
      targetCorrect: 3,
      lastWrongAt: isoDaysAgo(2, 14, 40),
      mastered: false,
    },
    {
      id: 3,
      questionId: null,
      source: 'WEB_EXAM',
      staticQuestionId: 'single-03',
      chapter: 2,
      chapterTitle: 'HTML 语法',
      content: 'HTML5 文档推荐使用的文档类型声明是？',
      questionType: 'SINGLE_CHOICE',
      options: ['<!DOCTYPE html>', '<doctype css>', '<html5>', '<!HTML>'],
      correctAnswer: 'A',
      analysis: '<!DOCTYPE html> 用于声明当前文档采用 HTML5 标准，触发浏览器标准渲染模式。',
      lastWrongAnswer: 'C',
      wrongCount: 2,
      consecutiveCorrect: 2,
      targetCorrect: 3,
      lastWrongAt: isoDaysAgo(0, 9, 20),
      mastered: false,
    },
    {
      id: 4,
      questionId: null,
      source: 'PROJECT_MANAGEMENT_EXAM',
      staticQuestionId: 'pm-10',
      chapter: 2,
      chapterTitle: '软件过程与生命周期',
      content: '在软件项目管理中，以下哪项最适合需求在早期尚不明确、需要快速交付可运行原型的项目？',
      questionType: 'SINGLE_CHOICE',
      options: ['瀑布模型', '原型 / 迭代模型', '纯文档阶段门模型', '固定范围一次交付'],
      correctAnswer: 'B',
      analysis: '需求不确定时，采用迭代或原型模型有助于尽早收集用户反馈并降低返工成本。',
      lastWrongAnswer: 'A',
      wrongCount: 3,
      consecutiveCorrect: 0,
      targetCorrect: 3,
      lastWrongAt: isoDaysAgo(3, 18, 10),
      mastered: false,
    },
    {
      id: 5,
      questionId: null,
      source: 'SOFTWARE_TESTING_EXAM',
      staticQuestionId: 'st-p1-01',
      chapter: 1,
      chapterTitle: '软件测试基础练习 1',
      content: '以下哪项属于黑盒测试常用的用例设计技术？',
      questionType: 'SINGLE_CHOICE',
      options: ['条件组合覆盖', '基本路径测试', '边界值分析', '语句覆盖'],
      correctAnswer: 'C',
      analysis: '边界值分析基于输入输出规格说明，不依赖内部代码结构，属于黑盒测试技术。',
      lastWrongAnswer: 'B',
      wrongCount: 1,
      consecutiveCorrect: 3,
      targetCorrect: 3,
      lastWrongAt: isoDaysAgo(4, 11, 5),
      mastered: true,
    },
  ],
  records: [
    { id: 206, questionCount: 12, correctCount: 11, score: 91.7, durationSeconds: 268, createdAt: isoDaysAgo(0, 10, 25), source: '模拟考场' },
    { id: 205, questionCount: 10, correctCount: 8, score: 80.0, durationSeconds: 214, createdAt: isoDaysAgo(1, 20, 15), source: '题库综合' },
    { id: 204, questionCount: 15, correctCount: 13, score: 86.7, durationSeconds: 342, createdAt: isoDaysAgo(2, 14, 40), source: 'Web 前端卷' },
    { id: 203, questionCount: 10, correctCount: 7, score: 70.0, durationSeconds: 290, createdAt: isoDaysAgo(3, 18, 10), source: '项目管理卷' },
    { id: 202, questionCount: 14, correctCount: 12, score: 85.7, durationSeconds: 315, createdAt: isoDaysAgo(4, 11, 5), source: '软件测试卷' },
    { id: 201, questionCount: 8, correctCount: 6, score: 75.0, durationSeconds: 185, createdAt: isoDaysAgo(5, 16, 50), source: '题库综合' },
  ],
  dailyOverrides: {
    [dateKeyDaysAgo(6)]: { questionsCount: 9, correctCount: 6, totalTimeSeconds: 210 },
    [dateKeyDaysAgo(5)]: { questionsCount: 8, correctCount: 6, totalTimeSeconds: 185 },
    [dateKeyDaysAgo(4)]: { questionsCount: 14, correctCount: 12, totalTimeSeconds: 315 },
    [dateKeyDaysAgo(3)]: { questionsCount: 10, correctCount: 7, totalTimeSeconds: 290 },
    [dateKeyDaysAgo(2)]: { questionsCount: 15, correctCount: 13, totalTimeSeconds: 342 },
    [dateKeyDaysAgo(1)]: { questionsCount: 10, correctCount: 8, totalTimeSeconds: 214 },
    [dateKeyDaysAgo(0)]: { questionsCount: 12, correctCount: 11, totalTimeSeconds: 268 },
  },
});

export const isDemoMode = () => localStorage.getItem(DEMO_FLAG_KEY) === '1';

export const setDemoMode = (enabled) => {
  if (enabled) {
    localStorage.setItem(DEMO_FLAG_KEY, '1');
    if (!localStorage.getItem(DEMO_DB_KEY)) {
      localStorage.setItem(DEMO_DB_KEY, JSON.stringify(createSeedDb()));
    }
  } else {
    localStorage.removeItem(DEMO_FLAG_KEY);
  }
};

const loadDb = () => {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupt cache
  }
  const seed = createSeedDb();
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seed));
  return seed;
};

const saveDb = (db) => {
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
};

const parseBody = (data) => {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
};

const normalizeAnswerCompare = (userAnswer, correctAnswer) => {
  const norm = (val) =>
    String(val ?? '')
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
      .sort()
      .join(',');
  return norm(userAnswer) === norm(correctAnswer) && norm(correctAnswer) !== '';
};

const computeStats = (db) => {
  const totalExercises = db.records.length;
  const totalQuestions = db.records.reduce((s, r) => s + (r.questionCount || 0), 0);
  const totalCorrect = db.records.reduce((s, r) => s + (r.correctCount || 0), 0);
  const totalTimeSeconds = db.records.reduce((s, r) => s + (r.durationSeconds || 0), 0);
  const overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  const todayKey = dateKeyDaysAgo(0);
  const todayStats = db.dailyOverrides[todayKey] || { questionsCount: 0, correctCount: 0 };
  const todayQuestions = todayStats.questionsCount;
  const todayCorrect = todayStats.correctCount;
  const todayAccuracy = todayQuestions > 0 ? Math.round((todayCorrect / todayQuestions) * 100) : 0;

  const masteredCount = db.wrongQuestions.filter((w) => w.mastered).length;
  const wrongCount = db.wrongQuestions.filter((w) => !w.mastered).length;

  return {
    totalQuestions,
    totalExercises,
    totalCorrect,
    overallAccuracy,
    totalTimeSeconds,
    currentStreak: 7,
    longestStreak: 14,
    masteredCount,
    wrongCount,
    todayQuestions,
    todayCorrect,
    todayAccuracy,
  };
};

const recordDailyContribution = (db, qCount, cCount, durationSeconds) => {
  const key = dateKeyDaysAgo(0);
  const cur = db.dailyOverrides[key] || { questionsCount: 0, correctCount: 0, totalTimeSeconds: 0 };
  db.dailyOverrides[key] = {
    questionsCount: cur.questionsCount + qCount,
    correctCount: cur.correctCount + cCount,
    totalTimeSeconds: cur.totalTimeSeconds + durationSeconds,
  };
};

export const handleDemoRequest = async (config) => {
  const method = (config.method || 'get').toUpperCase();
  const rawUrl = config.url || '';
  const path = rawUrl.replace(/^https?:\/\/[^/]+/, '').replace(/^\/api/, '');
  const params = config.params || {};
  const body = parseBody(config.data);
  const db = loadDb();

  // Questions CRUD
  if (method === 'GET' && path === '/questions') {
    const search = String(params.search || '').trim().toLowerCase();
    const typeFilter = params.type && params.type !== 'ALL' ? params.type : '';
    const diffFilter = params.difficulty && params.difficulty !== 'ALL' ? Number(params.difficulty) : 0;

    let list = [...db.questions];
    if (search) {
      list = list.filter(
        (q) =>
          q.content.toLowerCase().includes(search) ||
          (q.options || []).some((opt) => opt.toLowerCase().includes(search)),
      );
    }
    if (typeFilter) list = list.filter((q) => q.type === typeFilter);
    if (diffFilter) list = list.filter((q) => Number(q.difficulty) === diffFilter);

    const page = Number(params.page || 0);
    const size = Number(params.size || 10);
    const totalElements = list.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / size));
    const content = list.slice(page * size, (page + 1) * size);
    return { data: { content, totalElements, totalPages, number: page, size } };
  }

  if (method === 'POST' && path === '/questions') {
    const id = ++db.nextId;
    const created = {
      id,
      content: body.content,
      type: body.type || 'SINGLE_CHOICE',
      options: body.type === 'TRUE_FALSE' ? ['True', 'False'] : body.options || [],
      answer: body.answer,
      difficulty: Number(body.difficulty || 3),
    };
    db.questions.unshift(created);
    saveDb(db);
    return { data: created };
  }

  if (method === 'PUT' && /^\/questions\/\d+$/.test(path)) {
    const id = Number(path.split('/').pop());
    const idx = db.questions.findIndex((q) => q.id === id);
    if (idx >= 0) {
      db.questions[idx] = {
        ...db.questions[idx],
        content: body.content,
        type: body.type || db.questions[idx].type,
        options: body.type === 'TRUE_FALSE' ? ['True', 'False'] : body.options || [],
        answer: body.answer,
        difficulty: Number(body.difficulty || 3),
      };
      saveDb(db);
      return { data: db.questions[idx] };
    }
  }

  if (method === 'DELETE' && /^\/questions\/\d+$/.test(path)) {
    const id = Number(path.split('/').pop());
    db.questions = db.questions.filter((q) => q.id !== id);
    saveDb(db);
    return { data: { deleted: true } };
  }

  if (method === 'POST' && path === '/questions/batch') {
    const batch = Array.isArray(body.questions) ? body.questions : [];
    const created = batch.map((q) => ({
      id: ++db.nextId,
      content: q.content,
      type: q.type || 'SINGLE_CHOICE',
      options: q.type === 'TRUE_FALSE' ? ['True', 'False'] : q.options || [],
      answer: q.answer,
      difficulty: Number(q.difficulty || 3),
    }));
    db.questions = [...created, ...db.questions];
    saveDb(db);
    return { data: { count: created.length } };
  }

  // Mock Exam
  if (method === 'GET' && path === '/exam/questions') {
    const count = Number(params.count || 10);
    return { data: db.questions.slice(0, count) };
  }

  if (method === 'POST' && path === '/exam/submit') {
    const submittedAnswers = Array.isArray(body.answers) ? body.answers : [];
    const results = submittedAnswers.map((item) => {
      const q = db.questions.find((entry) => entry.id === item.questionId) || {
        id: item.questionId,
        content: '单题错题强化训练',
        type: 'SINGLE_CHOICE',
        options: [],
        answer: item.userAnswer,
      };
      const isCorrect = normalizeAnswerCompare(item.userAnswer, q.answer);
      let addedToWrongBook = false;
      if (!isCorrect) {
        addedToWrongBook = true;
        const existingWrong = db.wrongQuestions.find((w) => w.questionId === q.id);
        if (existingWrong) {
          existingWrong.wrongCount += 1;
          existingWrong.consecutiveCorrect = 0;
          existingWrong.mastered = false;
          existingWrong.lastWrongAnswer = item.userAnswer || '(未作答)';
          existingWrong.lastWrongAt = new Date().toISOString();
        } else {
          db.wrongQuestions.unshift({
            id: ++db.nextId,
            questionId: q.id,
            source: 'QUESTION_BANK',
            content: q.content,
            questionType: q.type,
            options: q.options || [],
            correctAnswer: q.answer,
            analysis: '可在错题本中反复练习，连续答对 3 次自动消除。',
            lastWrongAnswer: item.userAnswer || '(未作答)',
            wrongCount: 1,
            consecutiveCorrect: 0,
            targetCorrect: 3,
            lastWrongAt: new Date().toISOString(),
            mastered: false,
          });
        }
      } else {
        const existingWrong = db.wrongQuestions.find((w) => w.questionId === q.id);
        if (existingWrong) {
          existingWrong.consecutiveCorrect = Math.min(
            existingWrong.targetCorrect,
            existingWrong.consecutiveCorrect + 1,
          );
          if (existingWrong.consecutiveCorrect >= existingWrong.targetCorrect) {
            existingWrong.mastered = true;
          }
        }
      }

      return {
        questionId: q.id,
        content: q.content,
        questionType: q.type,
        options: q.options || [],
        correctAnswer: q.answer,
        userAnswer: item.userAnswer,
        isCorrect,
        addedToWrongBook,
      };
    });

    const questionCount = results.length;
    const correctCount = results.filter((r) => r.isCorrect).length;
    const score = questionCount > 0 ? Math.round((correctCount / questionCount) * 100) : 0;
    const durationSeconds = Number(body.durationSeconds || 60);
    const recordId = ++db.nextId;

    db.records.unshift({
      id: recordId,
      questionCount,
      correctCount,
      score,
      durationSeconds,
      createdAt: new Date().toISOString(),
      source: '模拟考场',
    });
    recordDailyContribution(db, questionCount, correctCount, durationSeconds);
    saveDb(db);

    return {
      data: {
        recordId,
        questionCount,
        correctCount,
        score,
        durationSeconds,
        results,
      },
    };
  }

  // Wrong Questions
  if (method === 'GET' && path === '/wrong-questions') {
    return { data: db.wrongQuestions };
  }

  if (method === 'DELETE' && /^\/wrong-questions\/\d+$/.test(path)) {
    const id = Number(path.split('/').pop());
    db.wrongQuestions = db.wrongQuestions.filter((item) => item.id !== id);
    saveDb(db);
    return { data: { deleted: true } };
  }

  // User Analytics & Records
  if (method === 'GET' && path === '/users/me/stats') {
    return { data: computeStats(db) };
  }

  if (method === 'GET' && path === '/users/me/stats/daily') {
    const days = Number(params.days || 7);
    const list = [];
    for (let i = days - 1; i >= 0; i -= 1) {
      const date = dateKeyDaysAgo(i);
      const entry = db.dailyOverrides[date] || { questionsCount: 0, correctCount: 0, totalTimeSeconds: 0 };
      const accuracy =
        entry.questionsCount > 0 ? Math.round((entry.correctCount / entry.questionsCount) * 100) : 0;
      list.push({
        date,
        questionsCount: entry.questionsCount,
        correctCount: entry.correctCount,
        accuracy,
        totalTimeSeconds: entry.totalTimeSeconds,
      });
    }
    return { data: list };
  }

  if (method === 'GET' && path === '/users/me/stats/types') {
    return {
      data: [
        { type: 'SINGLE_CHOICE', label: '单选题', total: 42, correct: 37, accuracy: 88 },
        { type: 'MULTIPLE_CHOICE', label: '多选题', total: 18, correct: 13, accuracy: 72 },
        { type: 'TRUE_FALSE', label: '判断题', total: 24, correct: 22, accuracy: 92 },
        { type: 'FILL_BLANK', label: '填空题', total: 12, correct: 9, accuracy: 75 },
        { type: 'OPERATION', label: '综合实战', total: 8, correct: 7, accuracy: 88 },
      ],
    };
  }

  if (method === 'GET' && path === '/users/me/records') {
    const page = Number(params.page || 0);
    const size = Number(params.size || 5);
    const totalElements = db.records.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / size));
    return {
      data: {
        content: db.records.slice(page * size, (page + 1) * size),
        totalElements,
        totalPages,
        number: page,
      },
    };
  }

  // Fixed Exam Submissions (Web, PM, Software Testing)
  if (
    method === 'POST' &&
    (path === '/web-exam/submit' ||
      /^\/project-management-exam\/chapters\/\d+\/submit$/.test(path) ||
      /^\/software-testing-exam\/sets\/[^/]+\/submit$/.test(path))
  ) {
    const answers = Array.isArray(body.answers) ? body.answers : [];
    const correctCount = answers.filter((a) => a.correct).length;
    const questionCount = answers.length;
    const score = questionCount > 0 ? Number(((correctCount / questionCount) * 100).toFixed(1)) : 0;
    const durationSeconds = Number(body.durationSeconds || 120);
    const recordId = ++db.nextId;

    let wrongSaved = 0;
    answers.forEach((a) => {
      if (!a.correct && a.scored !== false) {
        wrongSaved += 1;
        db.wrongQuestions.unshift({
          id: ++db.nextId,
          questionId: null,
          source: path.includes('web-exam')
            ? 'WEB_EXAM'
            : path.includes('project-management')
              ? 'PROJECT_MANAGEMENT_EXAM'
              : 'SOFTWARE_TESTING_EXAM',
          staticQuestionId: a.questionId,
          chapter: a.chapter || a.moduleIndex || a.setOrder || 1,
          chapterTitle: a.chapterTitle || a.moduleTitle || a.setTitle || '专项练习',
          content: a.content,
          questionType: a.questionType || 'SINGLE_CHOICE',
          options: a.options || [],
          correctAnswer: a.correctAnswer,
          analysis: a.analysis || '',
          lastWrongAnswer: a.userAnswer || '(未作答)',
          wrongCount: 1,
          consecutiveCorrect: 0,
          targetCorrect: 3,
          lastWrongAt: new Date().toISOString(),
          mastered: false,
        });
      }
    });

    db.records.unshift({
      id: recordId,
      questionCount,
      correctCount,
      score,
      durationSeconds,
      createdAt: new Date().toISOString(),
      source: path.includes('web-exam')
        ? 'Web 前端卷'
        : path.includes('project-management')
          ? '项目管理卷'
          : '软件测试卷',
    });
    recordDailyContribution(db, questionCount, correctCount, durationSeconds);
    saveDb(db);

    return {
      data: {
        recordId,
        questionCount,
        correctCount,
        score,
        durationSeconds,
        wrongQuestionsSaved: wrongSaved,
      },
    };
  }

  // Offline AI generation demo preview
  if (method === 'POST' && path === '/ai/generate') {
    const count = Math.min(Number(body.count || 3), 5);
    const topic = String(body.material || '核心知识点').trim().slice(0, 18);
    const type = body.type || 'SINGLE_CHOICE';
    const samples = Array.from({ length: count }, (_, idx) => {
      if (type === 'TRUE_FALSE') {
        return {
          content: `【本地演示生成 #${idx + 1}】关于「${topic}」的核心机制，在标准工程实践中应优先保证状态一致性与可追溯性。`,
          type,
          options: ['True', 'False'],
          answer: 'True',
          difficulty: 2,
        };
      }
      return {
        content: `【本地演示生成 #${idx + 1}】围绕「${topic}」进行系统设计时，以下哪项做法最符合高内聚低耦合原则？`,
        type,
        options: [
          '将业务逻辑与展示层完全分离并定义清晰接口',
          '在所有页面内重复复制全局请求拦截代码',
          '跳过边界校验直接把用户输入写入存储',
          '关闭全部异常捕获逻辑以减少代码行数',
        ],
        answer: type === 'MULTIPLE_CHOICE' ? 'A' : '将业务逻辑与展示层完全分离并定义清晰接口',
        difficulty: 2 + (idx % 3),
      };
    });
    return { data: { questions: samples } };
  }

  return { data: {} };
};

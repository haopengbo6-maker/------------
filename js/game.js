/**
 * game.js — 游戏状态机 & 计分引擎
 *
 * 调试提示：
 * - GAME_DURATION        修改游戏总时长（秒）
 * - FAST_ANSWER_SECS     修改"首评加成"判定秒数
 * - COMBO_TRIGGER        连续触发热评时刻所需题数
 * - HOT_MOMENT_DURATION  热评时刻持续秒数
 *
 * 暴露的全局对象：GameState（供 ui.js 读写）
 */

/* ─── 可调参数 ─── */
const GAME_DURATION       = 60;   // 单局时长（秒）
const FAST_ANSWER_SECS    = 3;    // 首评加成判定（秒内选择）
const COMBO_TRIGGER       = 3;    // 连续快答多少题触发热评时刻
const HOT_MOMENT_DURATION = 8;    // 热评时刻持续（秒）

/* ─── 游戏状态对象（ui.js 读写此对象） ─── */
const GameState = {
  /* 当前页面状态：'start' | 'playing' | 'result' */
  view: 'playing',

  /* 计分 */
  scores: { teacher: 0, writer: 0, detective: 0, meme: 0, philosopher: 0 },

  /* 元数据 */
  answerCount:    0,
  fastAnswerCount: 0,
  lastPersona:    null,
  maxComboPersona: null,
  avgAnswerTime:  0,
  answerLog:      [],

  /* 连击追踪 */
  _comboPersona:  null,
  _comboCount:    0,
  _maxCombo:      0,
  _totalTime:     0,

  /* 热评时刻 */
  inHotMoment:    false,
  _hotMomentTimer: null,
  _fastComboCount: 0,   // 最近连续快答计数

  /* 题库状态 */
  currentQuestion: null,
  _usedIndexes:   [],
  _questionStartTime: 0,
};

/* ─── 重置一局 ─── */
function resetGame() {
  GameState.scores        = { teacher: 0, writer: 0, detective: 0, meme: 0, philosopher: 0 };
  GameState.answerCount   = 0;
  GameState.fastAnswerCount = 0;
  GameState.lastPersona   = null;
  GameState.maxComboPersona = null;
  GameState.avgAnswerTime = 0;
  GameState.answerLog     = [];
  GameState._comboPersona = null;
  GameState._comboCount   = 0;
  GameState._maxCombo     = 0;
  GameState._totalTime    = 0;
  GameState.inHotMoment   = false;
  GameState._fastComboCount = 0;
  GameState._usedIndexes  = [];
  if (GameState._hotMomentTimer) {
    clearTimeout(GameState._hotMomentTimer);
    GameState._hotMomentTimer = null;
  }
}

/* ─── 随机取题（避免连续重复） ─── */
function getNextQuestion() {
  // 如果全部用完，重置池子
  if (GameState._usedIndexes.length >= questions.length) {
    GameState._usedIndexes = [];
  }
  const pool = questions
    .map((_, i) => i)
    .filter(i => !GameState._usedIndexes.includes(i));
  const idx  = pool[Math.floor(Math.random() * pool.length)];
  GameState._usedIndexes.push(idx);
  GameState.currentQuestion = questions[idx];
  GameState._questionStartTime = Date.now();
  return questions[idx];
}

/* ─── 记录一次选择 ─── */
function recordChoice(personaKey) {
  const elapsed = (Date.now() - GameState._questionStartTime) / 1000;
  const isFast  = elapsed <= FAST_ANSWER_SECS;
  const wasHotMoment = GameState.inHotMoment;

  // 基础权重计算
  let weight = 1;
  if (isFast)                  weight += 1;  // 首评加成
  if (wasHotMoment)            weight += 1;  // 热评时刻加成

  // 写分
  GameState.scores[personaKey] += weight;
  GameState.answerCount++;
  if (isFast) GameState.fastAnswerCount++;

  GameState.answerLog.push({
    questionIndex: questions.indexOf(GameState.currentQuestion),
    title: GameState.currentQuestion ? GameState.currentQuestion.title : '',
    persona: personaKey,
    elapsed: Number(elapsed.toFixed(2)),
    isFast,
    inHotMoment: wasHotMoment,
    weight,
  });

  // 平均时间
  GameState._totalTime += elapsed;
  GameState.avgAnswerTime = GameState._totalTime / GameState.answerCount;

  // 最后选择的人格
  GameState.lastPersona = personaKey;

  // 连击追踪
  if (personaKey === GameState._comboPersona) {
    GameState._comboCount++;
  } else {
    GameState._comboPersona = personaKey;
    GameState._comboCount   = 1;
  }
  if (GameState._comboCount > GameState._maxCombo) {
    GameState._maxCombo      = GameState._comboCount;
    GameState.maxComboPersona = personaKey;
  }

  // 热评时刻检测（连续快答触发）
  if (isFast) {
    GameState._fastComboCount++;
    if (GameState._fastComboCount >= COMBO_TRIGGER && !GameState.inHotMoment) {
      triggerHotMoment();
    }
  } else {
    GameState._fastComboCount = 0;
  }

  return { weight, isFast, comboCount: GameState._comboCount };
}

/* ─── 触发热评时刻 ─── */
function triggerHotMoment() {
  GameState.inHotMoment = true;
  GameState._fastComboCount = 0;
  if (GameState._hotMomentTimer) clearTimeout(GameState._hotMomentTimer);
  GameState._hotMomentTimer = setTimeout(() => {
    GameState.inHotMoment = false;
    GameState._hotMomentTimer = null;
    if (typeof onHotMomentEnd === 'function') onHotMomentEnd();
  }, HOT_MOMENT_DURATION * 1000);
  if (typeof onHotMomentStart === 'function') onHotMomentStart();
}

/* ─── 结果判定 ─── */
function calcResult() {
  const s = GameState.scores;

  // 取最高分
  const maxScore = Math.max(...Object.values(s));
  const topKeys  = Object.keys(s).filter(k => s[k] === maxScore);

  if (topKeys.length === 1) return topKeys[0];

  // 并列：优先 lastPersona
  if (topKeys.includes(GameState.lastPersona)) return GameState.lastPersona;

  // 再看最高连击
  if (topKeys.includes(GameState.maxComboPersona)) return GameState.maxComboPersona;

  // 仍并列：稳定落到基础人格，避免输出没有素材的混合人格
  return topKeys[0];
}

/* ─── 混合人格名称映射 ─── */
const mixedPersonaNames = {
  'teacher+detective':   '评论区刑侦课代表',
  'detective+teacher':   '评论区刑侦课代表',
  'teacher+writer':      '信息流剧本杀',
  'writer+teacher':      '信息流剧本杀',
  'meme+philosopher':    '深夜段子手',
  'philosopher+meme':    '深夜段子手',
  'writer+detective':    '剧情破绽猎人',
  'detective+writer':    '剧情破绽猎人',
  'teacher+meme':        '省流造梗二合一',
  'meme+teacher':        '省流造梗二合一',
  'writer+philosopher':  '赛博脑洞哲人',
  'philosopher+writer':  '赛博脑洞哲人',
};

function getMixedPersonaName(key) {
  return mixedPersonaNames[key] || '评论区综合体';
}

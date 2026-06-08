/**
 * ui.js 鈥?UI 浜や簰閫昏緫锛堝叆鍙ｏ級
 *
 * 璋冭瘯鎻愮ず锛? * - renderOptions()     淇敼璇勮閫夐」鐨勬覆鏌撴柟寮? * - insertMyComment()   淇敼閫夊畬鍚庢彃鍏ヨ瘎璁虹殑鏍峰紡
 * - renderResult()      淇敼缁撴灉鍗＄殑娓叉煋閫昏緫
 * - onHotMomentStart/End 淇敼鐑瘎鏃跺埢鐨?UI 鍙嶉
 *
 * 渚濊禆鍔犺浇椤哄簭锛歞ata.js 鈫?game.js 鈫?ui.js锛坕ndex.html 宸蹭繚璇侊級
 */

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   DOM 鑺傜偣缂撳瓨
鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
const screen     = document.getElementById('dzScreen');
const sheet      = document.getElementById('dzSheet');
const cmtList    = document.getElementById('dzList');
const optsWrap   = document.getElementById('dzOpts');
const answerActions = document.getElementById('dzAnswerActions');
const keepAnswerBtn = document.getElementById('dzKeepAnswering');
const viewNowBtn = document.getElementById('dzViewNow');
const inputBar   = document.querySelector('.dz-inputbar');
const cmtNBadge  = document.getElementById('dzCmtN');
const sheetCmtN  = document.getElementById('dzSheetCmtN');
const likeNBadge = document.getElementById('dzLikeN');
const favNBadge  = document.getElementById('dzFavN');
const shareNBadge = document.getElementById('dzShareN');
const resultEl   = document.getElementById('dzResult');
const msgList    = document.getElementById('dzMsgList');
const msgStatus  = document.getElementById('dzMsgStatus');
const msgActions = document.getElementById('dzMsgActions');
const msgTab     = document.querySelector('.dz-msg-tab');
const homeTab    = document.getElementById('dzHomeTab');
const friendTab  = document.getElementById('dzFriendTab');
const meTab      = document.getElementById('dzMeTab');
const codeModal  = document.getElementById('dzCodeModal');
const friendCodeInput = document.getElementById('dzFriendCode');
const videoEl    = document.querySelector('.dz-video');
const videoStrip = document.querySelector('.dz-vstrip');
const hud        = document.querySelector('.dz-hud');
const avatarEl   = document.querySelector('.dz-avatar');
const discEl     = document.querySelector('.dz-disc');

let touchStartY = 0;
let mouseStartY = 0;
let isPointerDown = false;
let feedIndex = -1;
let lastWheelAt = 0;
let feedHistory = [];
let answerHistory = [];
let feedCursor = -1;
let isFeedTransitioning = false;
let currentAnswer = null;
let closeSheetTimer = null;
let resultTimers = [];
let currentFeatureCode = '';
let pendingResultKey = null;
let savedMyResult = null;
let hasUnreadResult = false;
let descExpanded = false;
const RESULT_UNLOCK_FEED = 10;
const FEATURE_CODE_PREFIX = 'HCP2.';
const LEGACY_FEATURE_CODE_PREFIX = 'HCP1.';
const FEATURE_CODE_VERSION = 1;
const COMPACT_FEATURE_CODE_VERSION = 2;
const FEATURE_CODE_PERSONAS = ['teacher', 'writer', 'detective', 'meme', 'philosopher'];

const videoLooks = Array.from({ length: 30 }, (_, i) => {
  const hue = (i * 37) % 360;
  const hue2 = (hue + 58) % 360;
  const hue3 = (hue + 132) % 360;
  return `
    linear-gradient(90deg, rgba(227,180,220,.55), transparent 5%, transparent 95%, rgba(227,180,220,.55)),
    radial-gradient(circle at ${14 + (i % 5) * 14}% ${18 + (i % 4) * 16}%, hsla(${hue3},70%,74%,.38), transparent 15%),
    linear-gradient(145deg, hsl(${hue},38%,54%) 0%, hsl(${hue2},34%,38%) 42%, hsl(${hue3},32%,30%) 72%, #18231c 100%)
  `;
});

const feedStats = Array.from({ length: 30 }, (_, i) => ({
  like: `${(12.6 + ((i * 7) % 38) / 10).toFixed(1)}万`,
  comment: String(906 + ((i * 347) % 4200)),
  fav: String(1280 + ((i * 593) % 7800)),
  share: `${(0.4 + ((i * 5) % 24) / 10).toFixed(1)}万`,
}));

const avatarLooks = Array.from({ length: 30 }, (_, i) => {
  const hue = (i * 41) % 360;
  const hue2 = (hue + 75) % 360;
  const hue3 = (hue + 150) % 360;
  const styles = [
    `linear-gradient(135deg, hsl(${hue},60%,28%), hsl(${hue2},58%,68%))`,
    `radial-gradient(circle at 34% 32%, #fff 0 8%, transparent 9%), radial-gradient(circle at 62% 64%, hsl(${hue},70%,62%) 0 28%, transparent 29%), #20242b`,
    `conic-gradient(from ${hue}deg, hsl(${hue},70%,62%), hsl(${hue2},68%,54%), hsl(${hue3},66%,46%), hsl(${hue},70%,62%))`,
    `linear-gradient(90deg, hsl(${hue},58%,34%) 0 50%, hsl(${hue2},54%,64%) 50% 100%)`,
    `radial-gradient(circle at 50% 42%, hsl(${hue2},85%,86%) 0 18%, transparent 19%), linear-gradient(160deg, #2b2f3a, hsl(${hue},50%,44%))`,
    `repeating-linear-gradient(135deg, hsl(${hue},58%,38%) 0 8px, hsl(${hue2},58%,58%) 8px 16px)`,
  ];
  return styles[i % styles.length];
});

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   椤甸潰鍒囨崲锛堣皟璇曠敤锛?鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
document.querySelectorAll('.dz-sw').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.dz-sw').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
    if (btn.getAttribute('data-v') === 'result') {
      openMessages();
    } else {
      resultEl.classList.remove('show');
    }
  });
});

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   璇勮鍖烘诞绐楋細寮€ / 鍏?鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
document.getElementById('dzCmtBtn').addEventListener('click', () => {
  sheet.classList.add('open');
});

document.getElementById('dzClose').addEventListener('click', () => {
  sheet.classList.remove('open');
});

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   鐐硅禐锛堝彧鍒囨崲绾㈠績锛屾暟瀛椾笉鍙橈級
鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
let liked = false;
document.getElementById('dzLike').addEventListener('click', () => {
  liked = !liked;
  document.querySelector('#dzLike .dz-heart-fill').classList.toggle('on', liked);
});

document.getElementById('dzReplay').addEventListener('click', restartTest);

document.getElementById('dzMsgBack').addEventListener('click', () => {
  resultEl.classList.remove('show');
});

if (msgTab) {
  msgTab.addEventListener('click', () => openMessages('message'));
}

if (homeTab) homeTab.addEventListener('click', openHome);
if (friendTab) friendTab.addEventListener('click', openFriendPanel);
if (meTab) meTab.addEventListener('click', openMePoster);

if (keepAnswerBtn) {
  keepAnswerBtn.addEventListener('click', () => {
    hideAnswerActions();
    sheet.classList.remove('open');
    if (isAtFinalQuestion()) {
      openMessages('message');
      return;
    }
    loadNextQuestion('next');
  });
}

if (viewNowBtn) {
  viewNowBtn.addEventListener('click', () => {
    hideAnswerActions();
    sheet.classList.remove('open');
    openMessages('message');
  });
}

document.getElementById('dzCopyShare').addEventListener('click', () => {
  if (!savedMyResult) {
    showFastToast('先完成测试');
    return;
  }
  currentFeatureCode = savedMyResult.code;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(currentFeatureCode).then(() => showFastToast('特征码已复制'));
  } else {
    showFastToast('可长按复制特征码');
  }
});

document.getElementById('dzPasteCode').addEventListener('click', () => {
  openFriendPanel();
});

document.getElementById('dzCodeCancel').addEventListener('click', closeCodeModal);

document.getElementById('dzCodeSubmit').addEventListener('click', () => {
  const friendCode = friendCodeInput ? friendCodeInput.value : '';
  if (!friendCode.trim()) {
    showFastToast('先粘贴特征码');
    return;
  }
  closeCodeModal();
  handleFriendFeatureCode(friendCode);
});

if (codeModal) {
  codeModal.addEventListener('click', e => {
    if (e.target === codeModal) closeCodeModal();
  });
}
/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   棰樼洰绠＄悊
鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
function loadNextQuestion(direction = 'next') {
  hideAnswerActions();
  clearCurrentAnswerState();
  descExpanded = false;
  let q;
  if (feedCursor < feedHistory.length - 1) {
    feedCursor++;
    q = feedHistory[feedCursor];
    GameState.currentQuestion = q;
    GameState._questionStartTime = Date.now();
  } else {
    if (feedHistory.length >= questions.length) {
      showFastToast('没有下一题了，快去查看结果');
      return;
    }
    q = getNextQuestion();
    feedHistory.push(q);
    feedCursor = feedHistory.length - 1;
  }
  feedIndex = (feedIndex + 1) % videoLooks.length;
  renderFeedQuestion(q, direction);
}

function loadPrevQuestion(direction = 'prev') {
  if (feedCursor <= 0) {
    showFastToast('已经是第一题');
    return;
  }
  hideAnswerActions();
  clearCurrentAnswerState();
  descExpanded = false;
  feedCursor--;
  const q = feedHistory[feedCursor];
  GameState.currentQuestion = q;
  GameState._questionStartTime = Date.now();
  feedIndex = (feedIndex - 1 + videoLooks.length) % videoLooks.length;
  renderFeedQuestion(q, direction);
}

function renderFeedQuestion(q, direction = 'next') {
  animateFeedSwap(direction);
  updateVideoLook(q, direction);
  renderCaption(q);
  const displayIndex = getFeedDisplayIndex();
  const authorEl = document.getElementById('dzAuthor');
  if (authorEl) {
    authorEl.textContent = shortText(q.title, 16);
  }
  const pickTagEl = document.querySelector('.dz-pick-tag');
  if (pickTagEl) {
    pickTagEl.textContent = `🔥 热搜第 ${displayIndex} 位 · 抖音精选`;
  }
  renderOptions();
}

function getFeedDisplayIndex() {
  return Math.max(1, feedCursor + 1);
}

function renderCaption(q) {
  const descEl = document.getElementById('dzDesc');
  if (!descEl) return;
  descEl.classList.toggle('expanded', descExpanded);
  const fullText = q.summaryFull || q.summary || '';
  const displayText = descExpanded ? fullText : shortText(fullText, 34);
  const toggleText = descExpanded ? '收起' : '展开';
  descEl.innerHTML = `
    <span class="dz-desc-text">${escapeHtml(displayText)}</span>
    <span class="hot">#热点话题</span>
    <button class="dz-expand-btn" type="button">${toggleText}</button>
  `;
  const btn = descEl.querySelector('.dz-expand-btn');
  if (btn) {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      descExpanded = !descExpanded;
      renderCaption(GameState.currentQuestion || q);
    });
  }
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shortText(text, maxLen) {
  if (!text || text.length <= maxLen) return text || '';
  return text.slice(0, maxLen).replace(/[，。！？；、：,.!?;:]$/, '') + '...';
}

function updateVideoLook(q, direction = 'next') {
  const imageBg = q.image ? `url("${q.image}")` : '';
  if (videoEl) {
    videoEl.dataset.image = q.image || '';
    videoEl.style.background = q.image
      ? `linear-gradient(180deg, rgba(6,9,12,.82) 0%, rgba(6,9,12,.22) 34%, rgba(6,9,12,.82) 100%), ${imageBg} center / cover no-repeat`
      : '';
  }
  if (videoStrip) {
    videoStrip.classList.remove('landscape');
    if (q.image) {
      videoStrip.style.backgroundImage = imageBg;
      videoStrip.style.backgroundPosition = 'center';
      videoStrip.style.backgroundSize = 'cover';
      videoStrip.style.backgroundRepeat = 'no-repeat';
    } else {
      videoStrip.style.background = videoLooks[feedIndex];
    }
    videoStrip.classList.toggle('has-image', Boolean(q.image));
    videoStrip.classList.remove('swiping', 'next', 'prev');
    void videoStrip.offsetWidth;
    videoStrip.classList.add('swiping', direction === 'prev' ? 'prev' : 'next');
    videoStrip.setAttribute('data-title', q.title);
    videoStrip.setAttribute('data-index', String(getFeedDisplayIndex()).padStart(2, '0'));
  }
  updateImageFit(q.image);
  if (hud) {
    hud.textContent = `视频 ${String(getFeedDisplayIndex()).padStart(2, '0')}`;
  }
  updateAvatarLook();
  updateFeedStats();
}

function animateFeedSwap(direction) {
  if (!screen || !videoStrip) return;
  const dir = direction === 'prev' ? 'prev' : 'next';
  document.querySelectorAll('.dz-vstrip-ghost').forEach(el => el.remove());
  const ghost = videoStrip.cloneNode(false);
  ghost.classList.remove('swiping', 'next', 'prev');
  ghost.classList.add('dz-vstrip-ghost', dir);
  ghost.style.cssText = videoStrip.style.cssText;
  ghost.setAttribute('data-title', videoStrip.getAttribute('data-title') || '');
  ghost.setAttribute('data-index', videoStrip.getAttribute('data-index') || '');
  videoStrip.parentNode.insertBefore(ghost, videoStrip.nextSibling);
  screen.classList.remove('feed-next', 'feed-prev');
  void screen.offsetWidth;
  screen.classList.add(dir === 'prev' ? 'feed-prev' : 'feed-next');
  setTimeout(() => ghost.remove(), 520);
  setTimeout(() => screen.classList.remove('feed-next', 'feed-prev'), 480);
}

function updateImageFit(imageSrc) {
  if (!imageSrc || !videoStrip) return;
  const img = new Image();
  img.onload = () => {
    if (videoEl && videoEl.dataset.image !== imageSrc) return;
    const isLandscape = img.naturalWidth > img.naturalHeight;
    videoStrip.classList.toggle('landscape', isLandscape);
    videoStrip.style.backgroundSize = isLandscape ? 'contain' : 'cover';
    videoStrip.style.backgroundRepeat = 'no-repeat';
    videoStrip.style.backgroundPosition = 'center';
    if (videoEl && isLandscape) {
      videoEl.style.background = '#000';
    }
  };
  img.src = imageSrc;
}

function updateAvatarLook() {
  const avatar = avatarLooks[feedIndex];
  if (avatarEl) avatarEl.style.background = avatar;
  if (discEl) discEl.style.background = avatar;
}

function updateFeedStats() {
  const stats = feedStats[feedIndex];
  liked = false;
  const heart = document.querySelector('#dzLike .dz-heart-fill');
  if (heart) heart.classList.remove('on');
  if (likeNBadge) likeNBadge.textContent = stats.like;
  if (cmtNBadge) cmtNBadge.textContent = stats.comment;
  if (sheetCmtN) sheetCmtN.textContent = stats.comment;
  if (favNBadge) favNBadge.textContent = stats.fav;
  if (shareNBadge) shareNBadge.textContent = stats.share;
  cmtCount = Number(stats.comment);
}

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   娓叉煋璇勮閫夐」
   鈿狅笍 鍙睍绀?text锛岀粷涓嶆毚闇?persona key
鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
function renderOptions() {
  const q = GameState.currentQuestion || getNextQuestion();
  optsWrap.innerHTML = '';

  q.options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'dz-opt';
    const shortComment = shortText(opt.text, 28);
    btn.textContent = shortComment;
    btn.dataset.persona = opt.persona;
    btn.addEventListener('click', () => onOptionClick(opt.persona, shortComment, btn));
    optsWrap.appendChild(btn);
  });
  restoreAnswerForCurrentQuestion();
}

function clearCurrentAnswerState() {
  currentAnswer = null;
  if (closeSheetTimer) {
    clearTimeout(closeSheetTimer);
    closeSheetTimer = null;
  }
}

function restoreAnswerForCurrentQuestion() {
  const saved = answerHistory[feedCursor];
  if (!saved) return;
  const pickedBtn = Array.from(optsWrap.querySelectorAll('.dz-opt'))
    .find(btn => btn.dataset.persona === saved.personaKey);
  if (!pickedBtn) return;

  currentAnswer = { ...saved, btnEl: pickedBtn, locked: true };
  optsWrap.querySelectorAll('.dz-opt').forEach(btn => {
    btn.disabled = btn !== pickedBtn;
  });
  pickedBtn.classList.add('picked');
  showAnswerActions(GameState.answerCount >= RESULT_UNLOCK_FEED, isAtFinalQuestion());
}

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   閫夐」鐐瑰嚮澶勭悊
鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
function onOptionClick(personaKey, text, btnEl) {
  if (currentAnswer) {
    if (currentAnswer.btnEl === btnEl && !currentAnswer.locked) {
      cancelCurrentAnswer();
    }
    return;
  }
  const snapshot = takeAnswerSnapshot();
  const { weight, isFast, comboCount } = recordChoice(personaKey);
  const commentEl = insertMyComment(personaKey, text);
  if (comboCount >= 2) {
    showComboToast(personaKey, comboCount);
  }
  if (isFast) {
    showFastToast(weight);
  }
  const resultUnlocked = GameState.answerCount >= RESULT_UNLOCK_FEED;
  if (resultUnlocked) {
    queueResultMessage(calcResult());
  }
  currentAnswer = { btnEl, commentEl, snapshot, personaKey, text, locked: false };
  answerHistory[feedCursor] = currentAnswer;
  optsWrap.querySelectorAll('.dz-opt').forEach(btn => {
    btn.disabled = btn !== btnEl;
  });
  btnEl.classList.add('picked');
  showAnswerActions(resultUnlocked, isAtFinalQuestion());
}

function takeAnswerSnapshot() {
  return {
    scores: { ...GameState.scores },
    answerCount: GameState.answerCount,
    fastAnswerCount: GameState.fastAnswerCount,
    avgAnswerTime: GameState.avgAnswerTime,
    answerLog: GameState.answerLog.slice(),
    lastPersona: GameState.lastPersona,
    maxComboPersona: GameState.maxComboPersona,
    comboPersona: GameState._comboPersona,
    comboCount: GameState._comboCount,
    maxCombo: GameState._maxCombo,
    totalTime: GameState._totalTime,
    fastComboCount: GameState._fastComboCount,
    inHotMoment: GameState.inHotMoment,
    hotMomentTimer: GameState._hotMomentTimer,
    cmtCount,
    pendingResultKey,
    savedMyResult,
    currentFeatureCode,
    hasUnreadResult,
  };
}

function restoreAnswerSnapshot(snapshot) {
  const wasHotMoment = GameState.inHotMoment;
  if (GameState._hotMomentTimer && GameState._hotMomentTimer !== snapshot.hotMomentTimer) {
    clearTimeout(GameState._hotMomentTimer);
  }
  GameState.scores = { ...snapshot.scores };
  GameState.answerCount = snapshot.answerCount;
  GameState.fastAnswerCount = snapshot.fastAnswerCount;
  GameState.avgAnswerTime = snapshot.avgAnswerTime;
  GameState.answerLog = snapshot.answerLog.slice();
  GameState.lastPersona = snapshot.lastPersona;
  GameState.maxComboPersona = snapshot.maxComboPersona;
  GameState._comboPersona = snapshot.comboPersona;
  GameState._comboCount = snapshot.comboCount;
  GameState._maxCombo = snapshot.maxCombo;
  GameState._totalTime = snapshot.totalTime;
  GameState._fastComboCount = snapshot.fastComboCount;
  GameState.inHotMoment = snapshot.inHotMoment;
  GameState._hotMomentTimer = snapshot.hotMomentTimer;
  cmtCount = snapshot.cmtCount;
  pendingResultKey = snapshot.pendingResultKey;
  savedMyResult = snapshot.savedMyResult;
  currentFeatureCode = snapshot.currentFeatureCode;
  hasUnreadResult = snapshot.hasUnreadResult;
  if (wasHotMoment && !snapshot.inHotMoment && typeof onHotMomentEnd === 'function') {
    onHotMomentEnd();
  }
}

function cancelCurrentAnswer() {
  if (!currentAnswer) return;
  if (currentAnswer.locked) return;
  if (closeSheetTimer) {
    clearTimeout(closeSheetTimer);
    closeSheetTimer = null;
  }
  if (currentAnswer.commentEl) currentAnswer.commentEl.remove();
  restoreAnswerSnapshot(currentAnswer.snapshot);
  updateCommentCountDisplay();
  hideAnswerActions();
  optsWrap.querySelectorAll('.dz-opt').forEach(btn => {
    btn.disabled = false;
    btn.classList.remove('picked');
  });
  if (msgTab) msgTab.classList.toggle('has-report', hasUnreadResult);
  delete answerHistory[feedCursor];
  currentAnswer = null;
  showFastToast('已取消选择');
}

let cmtCount = 1411;

function insertMyComment(personaKey, text) {
  const p = personas[personaKey];
  const el = document.createElement('div');
  el.className = 'dz-cmt';
  el.innerHTML = `
    <div class="dz-av" style="background:${p.color}">我</div>
    <div class="dz-cb">
      <div class="dz-cn">我 <span class="dz-top-badge">刚刚冲上热评</span></div>
      <div class="dz-ct">${text}</div>
      <div class="dz-cmeta">
        <span class="dz-loc">刚刚 · 北京 · 回复</span>
        <span class="dz-clk">♥ ${randomLikes()}</span>
      </div>
    </div>
  `;
  cmtList.insertBefore(el, cmtList.firstChild);
  cmtList.scrollTop = 0;
  cmtCount++;
  cmtNBadge.textContent  = cmtCount;
  sheetCmtN.textContent  = cmtCount;
  const shHead = document.querySelector('.dz-sh-head .ct');
  if (shHead) shHead.innerHTML = `评论 <b>${cmtCount}</b>`;
  return el;
}

function updateCommentCountDisplay() {
  cmtNBadge.textContent = cmtCount;
  sheetCmtN.textContent = cmtCount;
  const shHead = document.querySelector('.dz-sh-head .ct');
  if (shHead) shHead.innerHTML = `评论 <b>${cmtCount}</b>`;
}

function randomLikes() {
  return `${Math.floor(Math.random() * 8) + 2}.${Math.floor(Math.random() * 9)}万`;
}

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   Toast锛氶璇勫姞鎴?鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
function showFastToast(weight) {
  const t = document.createElement('div');
  t.style.cssText = `
    position:absolute;top:120px;left:50%;transform:translateX(-50%);
    background:rgba(254,44,85,.85);color:#fff;font-size:12px;font-weight:600;
    padding:6px 14px;border-radius:999px;z-index:20;
    animation:rise .3s ease both;pointer-events:none;
  `;
  t.textContent = typeof weight === 'number' ? `首评加成 +${weight}` : weight;
  screen.appendChild(t);
  setTimeout(() => t.remove(), 1500);
}

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   Toast锛氫汉鏍艰繛鍑?鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
const comboMessages = {
  teacher: '省流模板正在排版中',
  writer: '连续剧已经更新到下一集',
  detective: '细节雷达正在放大',
  meme: '热评已经开始排队',
  philosopher: '深度含量正在上升',
};

function showComboToast(personaKey, count) {
  if (count < 2) return;
  const p = personas[personaKey];
  document.querySelectorAll('.dz-combo-toast').forEach(el => el.remove());
  const t = document.createElement('div');
  t.className = 'dz-combo-toast';
  t.style.setProperty('--combo-color', p.color);
  t.innerHTML = `
    <span class="dz-combo-badge">x${count}</span>
    <span class="dz-combo-text">${comboMessages[personaKey] || `${p.name} 连击 ${count}`}</span>
  `;
  screen.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   鐑瘎鏃跺埢 UI 鍥炶皟锛坓ame.js 浼氳皟鐢級
鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
function onHotMomentStart() {
  screen.classList.add('hot-moment');
  showHotMomentBanner();
  launchHotMomentFloats();
}

function onHotMomentEnd() {
  screen.classList.remove('hot-moment');
  document.querySelectorAll('.dz-hot-banner').forEach(el => el.remove());
  document.querySelectorAll('.dz-hot-float').forEach(el => el.remove());
}

function showHotMomentBanner() {
  document.querySelectorAll('.dz-hot-banner').forEach(el => el.remove());
  const banner = document.createElement('div');
  banner.className = 'dz-hot-banner';
  banner.innerHTML = '<span class="dz-hot-chip">HOT</span><span>热评时刻 · 评论加权中</span>';
  screen.appendChild(banner);
  setTimeout(() => banner.remove(), 2600);
}

function launchHotMomentFloats() {
  const labels = ['热评冲榜', '+点赞', '+评论', '首评加成', '+曝光'];
  labels.forEach((label, i) => {
    setTimeout(() => {
      const item = document.createElement('div');
      item.className = 'dz-hot-float';
      item.textContent = label;
      item.style.right = `${46 + (i % 3) * 16}px`;
      item.style.bottom = `${150 + i * 22}px`;
      item.style.background = i % 2 ? 'rgba(37,244,238,.86)' : 'rgba(254,44,85,.9)';
      screen.appendChild(item);
      setTimeout(() => item.remove(), 1900);
    }, i * 170);
  });
}

const personaRivals = {
  teacher: '无情造梗机器',
  writer: '显微镜列文虎克',
  detective: '野生脑洞编剧',
  meme: '情感共鸣型',
  philosopher: '情感共鸣型',
};

const relationRoles = {
  teacher: { short: '共鸣', job: '接住情绪', vibe: '温柔兜底' },
  writer: { short: '编剧', job: '续写剧情', vibe: '脑洞开场' },
  detective: { short: '细节', job: '发现破绽', vibe: '精准放大' },
  meme: { short: '造梗', job: '点燃气氛', vibe: '热评爆点' },
  philosopher: { short: '哲学', job: '升华意义', vibe: '深夜复盘' },
};

const relationNames = {
  'teacher+teacher': '同频共鸣树洞',
  'teacher+writer': '情绪剧本搭子',
  'teacher+detective': '温柔破案二人组',
  'teacher+meme': '一笑一哭热评搭子',
  'teacher+philosopher': '深夜互相接住联盟',
  'writer+writer': '连续剧联合编剧室',
  'writer+detective': '细节破案编剧组',
  'writer+meme': '爆梗短剧制作组',
  'writer+philosopher': '赛博寓言创作组',
  'detective+detective': '显微镜双侦探',
  'detective+meme': '破梗现场鉴定科',
  'detective+philosopher': '细节哲学研究所',
  'meme+meme': '热评弹药库',
  'meme+philosopher': '笑着升华组合',
  'philosopher+philosopher': '深夜赛博茶话会',
};

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   娓叉煋缁撴灉鍗?鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/
function getResultProfile(personaKey) {
  const isMixed = personaKey.includes('+');
  let displayName, displayColor, displayDef, displayFriend, displayRival, displayQuote, displayBars, imageKey;

  if (isMixed) {
    const mixName = getMixedPersonaName(personaKey);
    const keys    = personaKey.split('+');
    const p1      = personas[keys[0]];
    const p2      = personas[keys[1]];
    displayName   = mixName;
    displayColor  = p1.color;
    displayDef    = `${p1.def.slice(0, -1)}，也${p2.def.slice(p2.def.indexOf('，') + 1)}`;
    displayFriend = p2.friend;
    displayRival  = personaRivals[keys[1]];
    displayQuote  = p1.quote;
    displayBars   = p1.bars;
    imageKey       = keys[0];
  } else {
    const p       = personas[personaKey];
    displayName   = p.name;
    displayColor  = p.color;
    displayDef    = p.def;
    displayFriend = p.friend;
    displayRival  = personaRivals[personaKey];
    displayQuote  = p.quote;
    displayBars   = p.bars;
    imageKey       = personaKey;
  }

  return {
    key: imageKey,
    name: displayName,
    color: displayColor,
    def: displayDef,
    friend: displayFriend,
    rival: displayRival,
    quote: displayQuote,
    bars: displayBars,
    image: `assets/personas/${imageKey}.png`,
  };
}

function normalizePersonaKey(personaKey) {
  return String(personaKey || '').split('+')[0];
}

function getRelationshipProfile(fromKey, toKey) {
  const aKey = normalizePersonaKey(fromKey);
  const bKey = normalizePersonaKey(toKey);
  const a = personas[aKey];
  const b = personas[bKey];
  const ar = relationRoles[aKey];
  const br = relationRoles[bKey];
  const pair = [aKey, bKey].sort().join('+');
  const same = aKey === bKey;
  const scoreSeed = (aKey.length * 17 + bKey.length * 23 + (same ? 19 : 31)) % 12;
  const score = same ? 94 : 84 + scoreSeed;

  return {
    name: relationNames[pair] || `${ar.short}${br.short}热评搭子`,
    score,
    color: b.color,
    fromName: a.name,
    toName: b.name,
    desc: same
      ? `你们都擅长${ar.job}，刷到同一个热点时，很容易在同一条评论下同时点头。`
      : `你负责${br.job}，朋友负责${ar.job}。一个把评论推向前台，一个把情绪和意义补齐。`,
    bars: [
      ['默契指数', score],
      ['互补浓度', same ? 82 : Math.min(98, score + 4)],
      ['聊天续航', same ? 90 : Math.max(78, score - 3)],
    ],
    quote: same ? `你们的评论区暗号是：${ar.vibe}。` : `你们的评论区分工是：TA ${ar.vibe}，你 ${br.vibe}。`,
  };
}

function createFeaturePayload(personaKey) {
  const resultKey = personaKey || calcResult();
  return {
    v: FEATURE_CODE_VERSION,
    app: 'hot-comment-persona',
    result: resultKey,
    resultBase: normalizePersonaKey(resultKey),
    answerCount: GameState.answerCount || 0,
    fastAnswerCount: GameState.fastAnswerCount || 0,
    avgAnswerTime: Number((GameState.avgAnswerTime || 0).toFixed(2)),
    scores: { ...GameState.scores },
    rules: {
      base: 1,
      fastBonus: 1,
      hotMomentBonus: 1,
      fastAnswerSecs: FAST_ANSWER_SECS,
      result: 'highest_score_tie_break_by_last_choice_then_max_combo',
    },
    answers: (GameState.answerLog || []).map(item => ({
      q: item.questionIndex,
      p: item.persona,
      w: item.weight,
      f: item.isFast ? 1 : 0,
      h: item.inHotMoment ? 1 : 0,
      t: Number((item.elapsed || 0).toFixed(2)),
    })),
  };
}

function encodeBase64Url(text) {
  if (window.TextEncoder) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    bytes.forEach(byte => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }
  return btoa(unescape(encodeURIComponent(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64Url(text) {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  const binary = atob(padded);
  if (window.TextDecoder) {
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  return decodeURIComponent(escape(binary));
}

function getPersonaIndex(personaKey) {
  return FEATURE_CODE_PERSONAS.indexOf(normalizePersonaKey(personaKey));
}

function createCompactFeaturePayload(payload) {
  return [
    COMPACT_FEATURE_CODE_VERSION,
    getPersonaIndex(payload.resultBase || payload.result),
    Number(payload.answerCount || 0),
    Number(payload.fastAnswerCount || 0),
    Math.round(Number(payload.avgAnswerTime || 0) * 100),
    FEATURE_CODE_PERSONAS.map(key => Number((payload.scores || {})[key] || 0)),
    (payload.answers || [])
      .map(item => [
        Number(item.q || 0),
        getPersonaIndex(item.p),
        Number(item.w || 0),
        Number(item.f || 0),
        Number(item.h || 0),
        Math.round(Number(item.t || 0) * 100),
      ])
      .filter(item => item[1] >= 0),
  ];
}

function expandCompactFeaturePayload(compact) {
  if (!Array.isArray(compact) || compact[0] !== COMPACT_FEATURE_CODE_VERSION) {
    throw new Error('bad_version');
  }
  const resultBase = FEATURE_CODE_PERSONAS[compact[1]];
  if (!personas[resultBase]) {
    throw new Error('bad_result');
  }
  const scoresArr = Array.isArray(compact[5]) ? compact[5] : [];
  const scores = {};
  FEATURE_CODE_PERSONAS.forEach((key, i) => {
    scores[key] = Number(scoresArr[i] || 0);
  });
  const answers = (Array.isArray(compact[6]) ? compact[6] : [])
    .map(item => {
      const persona = FEATURE_CODE_PERSONAS[item && item[1]];
      if (!persona) return null;
      const questionIndex = Number(item[0]);
      return {
        q: questionIndex,
        p: persona,
        w: Number(item[2] || 0),
        f: Number(item[3] || 0),
        h: Number(item[4] || 0),
        t: Number(item[5] || 0) / 100,
      };
    })
    .filter(item => item && Number.isInteger(item.q));

  return normalizeFeaturePayload({
    v: FEATURE_CODE_VERSION,
    app: 'hot-comment-persona',
    result: resultBase,
    resultBase,
    answerCount: Number(compact[2] || 0),
    fastAnswerCount: Number(compact[3] || 0),
    avgAnswerTime: Number(compact[4] || 0) / 100,
    scores,
    rules: {
      base: 1,
      fastBonus: 1,
      hotMomentBonus: 1,
      fastAnswerSecs: FAST_ANSWER_SECS,
      result: 'highest_score_tie_break_by_last_choice_then_max_combo',
    },
    answers,
  });
}

function normalizeFeaturePayload(payload) {
  if (!payload || payload.v !== FEATURE_CODE_VERSION || payload.app !== 'hot-comment-persona') {
    throw new Error('bad_version');
  }
  const baseKey = normalizePersonaKey(payload.result || payload.resultBase);
  if (!personas[baseKey]) {
    throw new Error('bad_result');
  }
  payload.result = payload.result || baseKey;
  payload.resultBase = baseKey;
  payload.answerCount = Number(payload.answerCount || 0);
  payload.fastAnswerCount = Number(payload.fastAnswerCount || 0);
  payload.avgAnswerTime = Number(payload.avgAnswerTime || 0);
  payload.scores = payload.scores || {};
  FEATURE_CODE_PERSONAS.forEach(key => {
    payload.scores[key] = Number(payload.scores[key] || 0);
  });
  payload.answers = Array.isArray(payload.answers)
    ? payload.answers
        .map(item => ({
          q: Number(item.q),
          p: item.p,
          w: Number(item.w || 0),
          f: Number(item.f || 0),
          h: Number(item.h || 0),
          t: Number(item.t || 0),
        }))
        .filter(item => personas[item.p] && Number.isInteger(item.q))
    : [];
  return payload;
}

function createFeatureCode(personaKey) {
  const payload = createFeaturePayload(personaKey);
  return FEATURE_CODE_PREFIX + encodeBase64Url(JSON.stringify(createCompactFeaturePayload(payload)));
}

function decodeFeatureCode(code) {
  const raw = String(code || '').trim();
  if (raw.startsWith(FEATURE_CODE_PREFIX)) {
    return expandCompactFeaturePayload(JSON.parse(decodeBase64Url(raw.slice(FEATURE_CODE_PREFIX.length))));
  }
  if (raw.startsWith(LEGACY_FEATURE_CODE_PREFIX)) {
    return normalizeFeaturePayload(JSON.parse(decodeBase64Url(raw.slice(LEGACY_FEATURE_CODE_PREFIX.length))));
  }
  throw new Error('bad_prefix');
}

function clampScore(value) {
  return Math.max(0, Math.min(99, Math.round(value)));
}

function getScoreVectorSimilarity(aScores, bScores) {
  const keys = Object.keys(personas);
  let dot = 0;
  let aMag = 0;
  let bMag = 0;
  keys.forEach(key => {
    const av = Number(aScores[key] || 0);
    const bv = Number(bScores[key] || 0);
    dot += av * bv;
    aMag += av * av;
    bMag += bv * bv;
  });
  if (!aMag || !bMag) return 0;
  return (dot / (Math.sqrt(aMag) * Math.sqrt(bMag))) * 100;
}

function getSharedChoiceStats(friendPayload, myPayload) {
  const friendByQuestion = new Map();
  friendPayload.answers.forEach(item => {
    if (Number.isInteger(item.q)) friendByQuestion.set(item.q, item);
  });

  let shared = 0;
  let same = 0;
  const sameWeights = {};
  const pairWeights = {};

  myPayload.answers.forEach(own => {
    const friend = friendByQuestion.get(own.q);
    if (!friend) return;
    shared++;
    if (friend.p === own.p) {
      same++;
      sameWeights[own.p] = (sameWeights[own.p] || 0) + Number(own.w || 1) + Number(friend.w || 1);
    } else {
      pairWeights[own.p] = (pairWeights[own.p] || 0) + Number(own.w || 1);
      pairWeights[friend.p] = (pairWeights[friend.p] || 0) + Number(friend.w || 1);
    }
  });

  const strongestSame = Object.entries(sameWeights).sort((a, b) => b[1] - a[1])[0];
  const strongestPair = Object.entries(pairWeights).sort((a, b) => b[1] - a[1])[0];
  const topKey = strongestSame ? strongestSame[0] : (strongestPair ? strongestPair[0] : myPayload.resultBase);

  return {
    shared,
    same,
    sameRate: shared ? (same / shared) * 100 : 0,
    topKey,
  };
}

function getCodeRelationshipProfile(friendPayload, myPayload) {
  const aKey = friendPayload.resultBase;
  const bKey = myPayload.resultBase;
  const base = getRelationshipProfile(aKey, bKey);
  const sharedStats = getSharedChoiceStats(friendPayload, myPayload);
  const vectorScore = getScoreVectorSimilarity(friendPayload.scores, myPayload.scores);
  const paceGap = Math.abs(Number(friendPayload.avgAnswerTime || 0) - Number(myPayload.avgAnswerTime || 0));
  const paceScore = clampScore(100 - Math.min(1, paceGap / 6) * 44);
  const fastGap = Math.abs(Number(friendPayload.fastAnswerCount || 0) - Number(myPayload.fastAnswerCount || 0));
  const fastScore = clampScore(100 - Math.min(1, fastGap / 8) * 30);
  const personaScore = base.score || 86;
  const choiceScore = sharedStats.shared ? sharedStats.sameRate : vectorScore;
  const totalScore = clampScore(choiceScore * .36 + vectorScore * .26 + paceScore * .16 + fastScore * .08 + personaScore * .14);
  const topPersona = personas[sharedStats.topKey] || personas[bKey];

  return {
    ...base,
    score: totalScore,
    color: personas[bKey].color,
    name: totalScore >= 92 ? `高浓度${base.name}` : base.name,
    desc: sharedStats.shared
      ? `你们有 ${sharedStats.shared} 道题刷到同一热点，其中 ${sharedStats.same} 次选了同一种评论姿势。${base.desc}`
      : `你们题目轨迹不完全重合，所以我主要用人格分布、出手速度和加权规则来比对。${base.desc}`,
    bars: [
      ['默契指数', totalScore],
      ['同题同选', clampScore(choiceScore)],
      ['人格相似', clampScore(vectorScore)],
      ['节奏同步', clampScore((paceScore + fastScore) / 2)],
    ],
    stats: [
      ['共同题数', `${sharedStats.shared}`],
      ['同选次数', `${sharedStats.same}`],
      ['共同倾向', topPersona.name],
    ],
    quote: sharedStats.shared
      ? `你们的隐藏暗号是：看到「${topPersona.name}」式评论，会同时停住手指。`
      : base.quote,
  };
}

function clearResultTimers() {
  resultTimers.forEach(timer => clearTimeout(timer));
  resultTimers = [];
}

function queueResultMessage(personaKey) {
  pendingResultKey = personaKey;
  saveMyResult(personaKey);
  hasUnreadResult = true;
  if (msgTab) msgTab.classList.add('has-report');
}

function saveMyResult(personaKey) {
  const resultKey = personaKey || calcResult();
  savedMyResult = {
    key: resultKey,
    payload: createFeaturePayload(resultKey),
    code: createFeatureCode(resultKey),
    savedAt: new Date(),
  };
  currentFeatureCode = savedMyResult.code;
}

function clearUnreadResult() {
  hasUnreadResult = false;
  if (msgTab) msgTab.classList.remove('has-report');
}

function isAtFinalQuestion() {
  return feedCursor >= questions.length - 1 && feedHistory.length >= questions.length;
}

function showAnswerActions(resultUnlocked = false, isFinalQuestion = false) {
  if (keepAnswerBtn) {
    keepAnswerBtn.textContent = isFinalQuestion ? '没有下一题了，快去查看结果' : '继续答题';
  }
  if (viewNowBtn) {
    viewNowBtn.hidden = isFinalQuestion || !resultUnlocked;
  }
  if (answerActions) answerActions.classList.add('show');
  if (inputBar) inputBar.classList.add('has-actions');
}

function hideAnswerActions() {
  if (keepAnswerBtn) {
    keepAnswerBtn.textContent = '继续答题';
  }
  if (viewNowBtn) {
    viewNowBtn.hidden = true;
  }
  if (answerActions) answerActions.classList.remove('show');
  if (inputBar) inputBar.classList.remove('has-actions');
}

function setActiveNav(tab) {
  [homeTab, friendTab, meTab].forEach(btn => {
    if (btn) btn.classList.toggle('active', btn === tab);
  });
}

function openHome() {
  clearResultTimers();
  resultEl.classList.remove('show');
  sheet.classList.remove('open');
  closeCodeModal();
  setActiveNav(homeTab);
}

function restartTest() {
  clearResultTimers();
  resultEl.classList.remove('show');
  clearUnreadResult();
  pendingResultKey = null;
  currentFeatureCode = savedMyResult ? savedMyResult.code : '';
  sheet.classList.remove('open');
  hideAnswerActions();
  closeCodeModal();
  cmtList.innerHTML = '';
  cmtCount = 1411;
  cmtNBadge.textContent = cmtCount;
  sheetCmtN.textContent = cmtCount;
  resetGame();
  feedIndex = -1;
  feedHistory = [];
  answerHistory = [];
  feedCursor = -1;
  loadNextQuestion();
  setActiveNav(homeTab);
}

function openFriendPanel() {
  sheet.classList.remove('open');
  if (!savedMyResult) {
    resultEl.classList.add('show');
    setActiveNav(friendTab);
    renderFriendEmpty();
    return;
  }
  openMessages('friend');
  openCodeModal();
}

function openCodeModal() {
  if (!codeModal) return;
  codeModal.classList.add('show');
  codeModal.setAttribute('aria-hidden', 'false');
  if (friendCodeInput) {
    friendCodeInput.value = '';
    setTimeout(() => friendCodeInput.focus(), 60);
  }
}

function closeCodeModal() {
  if (!codeModal) return;
  codeModal.classList.remove('show');
  codeModal.setAttribute('aria-hidden', 'true');
}

function openMePoster() {
  sheet.classList.remove('open');
  resultEl.classList.add('show');
  setActiveNav(meTab);
  if (savedMyResult || pendingResultKey) {
    renderMyPoster(savedMyResult ? savedMyResult.key : pendingResultKey);
  } else {
    renderEmptyPoster();
  }
  clearUnreadResult();
}

function openMessages(mode = 'message') {
  sheet.classList.remove('open');
  resultEl.classList.add('show');
  setActiveNav(mode === 'friend' ? friendTab : null);
  if (mode === 'friend') {
    renderFriendPanel();
  } else if (pendingResultKey || savedMyResult) {
    renderResultMessages(pendingResultKey || savedMyResult.key);
  } else {
    renderEmptyMessages();
  }
  clearUnreadResult();
}

function scheduleResult(fn, delay) {
  const timer = setTimeout(fn, delay);
  resultTimers.push(timer);
}

function scrollMsgToBottom() {
  if (msgList) msgList.scrollTop = msgList.scrollHeight;
}

function addMessage(text, type = 'ai') {
  const el = document.createElement('div');
  el.className = `dz-bubble ${type}`;
  el.textContent = text;
  msgList.appendChild(el);
  scrollMsgToBottom();
  return el;
}

function addTyping() {
  const el = document.createElement('div');
  el.className = 'dz-typing';
  el.innerHTML = '<i></i><i></i><i></i>';
  msgList.appendChild(el);
  scrollMsgToBottom();
  return el;
}

function addResultBubble(profile) {
  const el = document.createElement('div');
  el.className = 'dz-bubble result';
  el.innerHTML = `
    <div class="dz-persona-art" data-label="${profile.name}">
      <img src="${profile.image}" alt="${profile.name}">
    </div>
    <div>你的评论区人格是</div>
    <div class="dz-persona-name">${profile.name}</div>
    <div class="dz-persona-def">${profile.def}</div>
    <div class="dz-msg-bars">
      ${profile.bars.map(([label, val]) => `
        <div class="dz-msg-bar">
          <span>${label}</span>
          <div class="dz-msg-track"><div class="dz-msg-fill" data-val="${val}"></div></div>
          <span>${val}%</span>
        </div>
      `).join('')}
    </div>
  `;
  msgList.appendChild(el);
  attachPersonaImageFallback(el);
  requestAnimationFrame(() => {
    el.querySelectorAll('.dz-msg-fill').forEach(fill => {
      fill.style.width = `${fill.dataset.val}%`;
    });
  });
  scrollMsgToBottom();
}

function renderPoster(profile, saved) {
  const answered = saved ? saved.payload.answerCount : 0;
  const fast = saved ? saved.payload.fastAnswerCount : 0;
  const avg = saved ? Number(saved.payload.avgAnswerTime || 0).toFixed(1) : '0.0';
  const codeTail = saved ? saved.code.slice(-8).toUpperCase() : '--------';
  const posterLines = {
    teacher: '把真实生活里的酸甜苦辣，翻译成一句有人接住的评论。',
    writer: '你不是在刷热点，你是在给全网续写下一集。',
    detective: '别人划走的一秒钟，你能放大成三层线索。',
    meme: '气氛到你手里会自动压缩成一个能传播的梗。',
    philosopher: '你总能从热闹里听见一点深夜才会响起的问题。',
  };
  const posterKey = profile.key || 'teacher';
  msgList.innerHTML = `
    <section class="dz-poster poster-${posterKey}">
      <img class="dz-poster-bg-persona" src="${profile.image}" alt="">
      <div class="dz-poster-top">
        <span>热评人格档案</span>
        <b>HCP1</b>
      </div>
      <div class="dz-poster-label">你的评论区人格是</div>
      <div class="dz-poster-name">${profile.name}</div>
      <div class="dz-poster-def">${posterLines[posterKey] || profile.def}</div>
      <div class="dz-poster-stats">
        <div><b>${answered}</b><span>评论数</span></div>
        <div><b>${fast}</b><span>首评速度</span></div>
        <div><b>${avg}s</b><span>平均出手</span></div>
      </div>
      <div class="dz-poster-bars">
        ${profile.bars.map(([label, val]) => `
          <div class="dz-poster-bar">
            <span>${label}</span>
            <div><i style="width:${val}%"></i></div>
            <b>${val}%</b>
          </div>
        `).join('')}
      </div>
      <div class="dz-poster-quote">${profile.quote}</div>
      <div class="dz-poster-code">特征码尾号 ${codeTail}</div>
    </section>
  `;
  attachPersonaImageFallback(msgList);
}

function attachPersonaImageFallback(scope) {
  scope.querySelectorAll('.dz-persona-art img, .dz-poster-bg-persona').forEach(img => {
    const markAsMissing = () => {
      const holder = img.closest('.dz-persona-art') || img.closest('.dz-poster');
      if (holder) holder.classList.add('no-image');
      img.hidden = true;
    };
    img.addEventListener('error', markAsMissing, { once: true });
    if (img.complete && !img.naturalWidth) markAsMissing();
  });
}

function renderPosterEmpty() {
  msgList.innerHTML = `
    <section class="dz-poster empty">
      <div class="dz-poster-top">
        <span>热评人格档案</span>
        <b>未生成</b>
      </div>
      <div class="dz-poster-empty-mark">评</div>
      <div class="dz-poster-name">还没有人格海报</div>
      <div class="dz-poster-def">继续刷热点并完成 ${RESULT_UNLOCK_FEED} 道评论选择后，这里会保存你的最新结果。</div>
    </section>
  `;
}

function addRelationshipBubble(profile) {
  const el = document.createElement('div');
  el.className = 'dz-bubble result relationship';
  el.innerHTML = `
    <div class="dz-relation-mark">双人热评关系</div>
    <div class="dz-persona-name">${profile.name}</div>
    <div class="dz-persona-def">${profile.desc}</div>
    <div class="dz-relation-pair">
      <span>${profile.fromName}</span>
      <b>×</b>
      <span>${profile.toName}</span>
    </div>
    ${profile.stats ? `
      <div class="dz-relation-stats">
        ${profile.stats.map(([label, val]) => `
          <div><span>${label}</span><b>${val}</b></div>
        `).join('')}
      </div>
    ` : ''}
    <div class="dz-msg-bars">
      ${profile.bars.map(([label, val]) => `
        <div class="dz-msg-bar">
          <span>${label}</span>
          <div class="dz-msg-track"><div class="dz-msg-fill" data-val="${val}"></div></div>
          <span>${val}%</span>
        </div>
      `).join('')}
    </div>
  `;
  msgList.appendChild(el);
  requestAnimationFrame(() => {
    el.querySelectorAll('.dz-msg-fill').forEach(fill => {
      fill.style.width = `${fill.dataset.val}%`;
    });
  });
  scrollMsgToBottom();
}

function handleFriendFeatureCode(code) {
  if (!savedMyResult) {
    showFastToast('先完成测试');
    return;
  }
  let friendPayload;
  try {
    friendPayload = decodeFeatureCode(code);
  } catch (err) {
    showFastToast('特征码无效');
    return;
  }

  const myPayload = savedMyResult.payload;
  const profile = getCodeRelationshipProfile(friendPayload, myPayload);
  clearResultTimers();
  screen.style.setProperty('--persona-color', profile.color);
  msgStatus.textContent = '朋友 · 正在比对双人关系';
  msgActions.classList.remove('show');
  resultEl.classList.add('show');
  setActiveNav(friendTab);

  addMessage('收到好友特征码。', 'me');
  addMessage('我开始比对你们每一道题的评论选择、加权分和出手节奏。', 'persona');

  let typing;
  scheduleResult(() => {
    typing = addTyping();
  }, 350);
  scheduleResult(() => {
    if (typing) typing.remove();
    addRelationshipBubble(profile);
  }, 1050);
  scheduleResult(() => addMessage(profile.quote, 'persona'), 1750);
  scheduleResult(() => {
    msgStatus.textContent = '朋友 · 关系报告完成';
    msgActions.classList.add('show');
    scrollMsgToBottom();
  }, 2250);
}

function renderEmptyPoster() {
  clearResultTimers();
  msgActions.classList.remove('show');
  msgStatus.textContent = `我 · 答完第 ${RESULT_UNLOCK_FEED} 题后生成海报`;
  renderPosterEmpty();
  msgActions.classList.add('show');
}

function renderEmptyMessages() {
  clearResultTimers();
  msgList.innerHTML = '';
  msgActions.classList.remove('show');
  msgStatus.textContent = `在线 · 答完第 ${RESULT_UNLOCK_FEED} 题后生成诊断`;

  const time = document.createElement('div');
  time.className = 'dz-msg-time';
  time.textContent = '刚刚';
  msgList.appendChild(time);

  addMessage(`还没收到你的完整人格诊断。`, 'ai');
  addMessage(`继续刷热点，答完第 ${RESULT_UNLOCK_FEED} 题后，我会把结果卡发到这里。`, 'ai');
}

function renderFriendEmpty() {
  clearResultTimers();
  msgList.innerHTML = '';
  msgActions.classList.remove('show');
  msgStatus.textContent = '朋友 · 需要先完成我的测试';

  const time = document.createElement('div');
  time.className = 'dz-msg-time';
  time.textContent = '刚刚';
  msgList.appendChild(time);

  addMessage('先完成一次热评人格测试，我才能拿你的当前结果去比对好友特征码。', 'ai');
  addMessage(`答完第 ${RESULT_UNLOCK_FEED} 题后，点底部「朋友」就能粘贴 TA 的特征码。`, 'ai');
  msgActions.classList.add('show');
}

function renderFriendPanel() {
  clearResultTimers();
  msgList.innerHTML = '';
  msgActions.classList.remove('show');
  msgStatus.textContent = savedMyResult ? '朋友 · 可粘贴好友特征码' : '朋友 · 需要先完成我的测试';

  const time = document.createElement('div');
  time.className = 'dz-msg-time';
  time.textContent = '刚刚';
  msgList.appendChild(time);

  if (!savedMyResult) {
    renderFriendEmpty();
    return;
  }

  const profile = getResultProfile(savedMyResult.key);
  screen.style.setProperty('--persona-color', profile.color);
  addMessage(`当前用于比对的是你最近一次结果：${profile.name}。`, 'persona');
  addMessage('把好友发来的 HCP1. 特征码粘贴进来，我会按人格分布、同题选择和出手节奏评判关系。', 'ai');
  msgActions.classList.add('show');
}

function renderMyPoster(personaKey) {
  clearResultTimers();
  const profile = getResultProfile(personaKey);
  screen.style.setProperty('--persona-color', profile.color);
  msgActions.classList.remove('show');
  msgStatus.textContent = '我 · 最新人格海报';
  if (!savedMyResult || savedMyResult.key !== personaKey) {
    saveMyResult(personaKey);
  } else {
    currentFeatureCode = savedMyResult.code;
  }
  renderPoster(profile, savedMyResult);
  msgActions.classList.add('show');
  scrollMsgToBottom();
}

function renderResultMessages(personaKey) {
  clearResultTimers();
  const profile = getResultProfile(personaKey);
  screen.style.setProperty('--persona-color', profile.color);
  msgList.innerHTML = '';
  msgActions.classList.remove('show');
  msgStatus.textContent = '在线 · 正在分析评论记录';
  if (!savedMyResult || savedMyResult.key !== personaKey) {
    saveMyResult(personaKey);
  } else {
    currentFeatureCode = savedMyResult.code;
  }

  const answered = savedMyResult ? savedMyResult.payload.answerCount : (GameState.answerCount || 0);
  const fast = savedMyResult ? savedMyResult.payload.fastAnswerCount : (GameState.fastAnswerCount || 0);
  const avg = savedMyResult ? Number(savedMyResult.payload.avgAnswerTime || 0).toFixed(1) : (answered ? GameState.avgAnswerTime.toFixed(1) : '0.0');

  const time = document.createElement('div');
  time.className = 'dz-msg-time';
  time.textContent = '刚刚';
  msgList.appendChild(time);

  addMessage('刚看完你这轮评论记录。', 'persona');
  addMessage('别装路过了，你的发言习惯已经很明显。', 'persona');

  scheduleResult(() => addMessage(`你一共发出 ${answered} 条评论，其中 ${fast} 条属于首评速度。`, 'persona'), 650);
  scheduleResult(() => addMessage(`平均出手 ${avg} 秒，属于评论区里很会抢位置的那一类。`, 'persona'), 1350);

  let typing;
  scheduleResult(() => {
    typing = addTyping();
  }, 2050);
  scheduleResult(() => {
    if (typing) typing.remove();
    addResultBubble(profile);
  }, 2850);

  scheduleResult(() => addMessage(`经典发言像这样：${profile.quote}`, 'persona'), 3650);
  scheduleResult(() => addMessage(`最合拍：${profile.friend}。死对头：${profile.rival}。`, 'persona'), 4350);
  scheduleResult(() => {
    msgStatus.textContent = '诊断完成 · 可复制特征码';
    msgActions.classList.add('show');
    scrollMsgToBottom();
  }, 5050);
}

/* 鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?   鍒濆鍖?鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺愨晲鈺?*/

function swipeToQuestion(direction) {
  if (resultEl.classList.contains('show')) return;
  if (isFeedTransitioning) return;
  if (direction === 'next' && isAtFinalQuestion()) {
    showFastToast('没有下一题了，快去查看结果');
    return;
  }
  isFeedTransitioning = true;
  sheet.classList.remove('open');
  if (direction === 'prev') {
    const beforeCursor = feedCursor;
    loadPrevQuestion('prev');
    if (feedCursor === beforeCursor) {
      isFeedTransitioning = false;
      return;
    }
  } else {
    loadNextQuestion('next');
  }
  setTimeout(() => {
    isFeedTransitioning = false;
  }, 500);
}

function bindSwipeFeed() {
  screen.addEventListener('touchstart', e => {
    if (isCaptionScrollTarget(e.target)) return;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  screen.addEventListener('touchend', e => {
    if (isCaptionScrollTarget(e.target)) return;
    const endY = e.changedTouches[0].clientY;
    const deltaY = endY - touchStartY;
    if (Math.abs(deltaY) > 54) swipeToQuestion(deltaY > 0 ? 'prev' : 'next');
  }, { passive: true });
  screen.addEventListener('mousedown', e => {
    if (isCaptionScrollTarget(e.target)) return;
    isPointerDown = true;
    mouseStartY = e.clientY;
  });
  screen.addEventListener('mouseup', e => {
    if (isCaptionScrollTarget(e.target)) return;
    if (!isPointerDown) return;
    isPointerDown = false;
    const deltaY = e.clientY - mouseStartY;
    if (Math.abs(deltaY) > 54) swipeToQuestion(deltaY > 0 ? 'prev' : 'next');
  });
  screen.addEventListener('wheel', e => {
    if (isCaptionScrollTarget(e.target)) return;
    if (sheet.classList.contains('open')) return;
    const now = Date.now();
    if (Math.abs(e.deltaY) > 32 && now - lastWheelAt > 520) {
      lastWheelAt = now;
      swipeToQuestion(e.deltaY < 0 ? 'prev' : 'next');
    }
  }, { passive: true });
}

function isCaptionScrollTarget(target) {
  return descExpanded && Boolean(target.closest && target.closest('.dz-desc'));
}

(function init() {
  resetGame();
  loadNextQuestion();
  resultEl.classList.remove('show');
  bindSwipeFeed();
})();

// ═══════════════════════ STATE ═══════════════════════
let state = {
  currentUser: null,
  quiz: { questions:[], current:0, correct:0, wrong:0, skipped:0, answers:[], settings:{} },
  timer: null,
  timerValue: 0,
  lifelines: { used5050: false, usedSkip: false },
  answered: false
};

// ═══════════════════════ INIT ═══════════════════════
document.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('gkmaster_session');
  if (saved) {
    state.currentUser = JSON.parse(saved);
    updateNavForUser();
  }
  animateStats();
  createParticles();
  renderLeaderboard();
  setupOptionGroups();
});

// ═══════════════════════ PARTICLES ═══════════════════════
function createParticles() {
  const el = document.getElementById('particles');
  for (let i = 0; i < 18; i++) {
    const d = document.createElement('div');
    Object.assign(d.style, {
      position:'absolute', borderRadius:'50%',
      width: (Math.random()*4+2)+'px', height: (Math.random()*4+2)+'px',
      background: `rgba(108,99,255,${Math.random()*0.4+0.1})`,
      left: Math.random()*100+'%', top: Math.random()*100+'%',
      animation: `floatDot ${Math.random()*12+8}s ease-in-out infinite`,
      animationDelay: Math.random()*6+'s'
    });
    el.appendChild(d);
  }
  const style = document.createElement('style');
  style.textContent = `@keyframes floatDot{0%,100%{transform:translateY(0) translateX(0);opacity:.4}50%{transform:translateY(-30px) translateX(15px);opacity:.9}}`;
  document.head.appendChild(style);
}

// ═══════════════════════ SCREEN ROUTER ═══════════════════════
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (id === 'leaderboardScreen') renderLeaderboard();
}

// ═══════════════════════ STAT COUNTER ANIMATION ═══════════════════════
function animateStats() {
  document.querySelectorAll('.stat-number[data-target]').forEach(el => {
    const target = +el.dataset.target;
    let cur = 0;
    const step = Math.ceil(target / 50);
    const iv = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = cur + (target === 3 ? '' : '+');
      if (cur >= target) clearInterval(iv);
    }, 30);
  });
}

// ═══════════════════════ NAV ═══════════════════════
function updateNavForUser() {
  const u = state.currentUser;
  if (!u) { document.getElementById('navAuth').classList.remove('hidden'); document.getElementById('navUser').classList.add('hidden'); return; }
  document.getElementById('navAuth').classList.add('hidden');
  document.getElementById('navUser').classList.remove('hidden');
  document.getElementById('userName').textContent = u.name;
  document.getElementById('userAvatar').textContent = u.name[0].toUpperCase();
}

// ═══════════════════════ AUTH — REGISTER ═══════════════════════
function registerUser() {
  const name = document.getElementById('regName').value.trim();
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirm = document.getElementById('regConfirm').value;
  const msg = document.getElementById('registerMsg');

  if (!name || !username || !password || !confirm) return showMsg(msg, 'All fields are required.', 'error');
  if (password.length < 4) return showMsg(msg, 'Password must be at least 4 characters.', 'error');
  if (password !== confirm) return showMsg(msg, 'Passwords do not match.', 'error');

  const users = getUsers();
  if (users.find(u => u.username === username)) return showMsg(msg, 'Username already taken. Try another.', 'error');

  users.push({ name, username, password });
  localStorage.setItem('gkmaster_users', JSON.stringify(users));
  showMsg(msg, '✅ Account created! Redirecting to login...', 'success');
  setTimeout(() => { clearForm('register'); showScreen('loginScreen'); }, 1200);
}

// ═══════════════════════ AUTH — LOGIN ═══════════════════════
function loginUser() {
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const msg = document.getElementById('loginMsg');

  if (!username || !password) return showMsg(msg, 'Please enter username and password.', 'error');

  const users = getUsers();
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return showMsg(msg, '❌ Invalid username or password.', 'error');

  state.currentUser = { name: user.name, username: user.username };
  localStorage.setItem('gkmaster_session', JSON.stringify(state.currentUser));
  updateNavForUser();
  showMsg(msg, `✅ Welcome back, ${user.name}!`, 'success');
  setTimeout(() => { clearForm('login'); showScreen('homeScreen'); }, 1000);
}

// ═══════════════════════ AUTH — LOGOUT ═══════════════════════
function logoutUser() {
  state.currentUser = null;
  localStorage.removeItem('gkmaster_session');
  updateNavForUser();
  showScreen('homeScreen');
}

// ═══════════════════════ HELPERS ═══════════════════════
function getUsers() { return JSON.parse(localStorage.getItem('gkmaster_users') || '[]'); }

function showMsg(el, text, type) {
  el.textContent = text;
  el.className = `form-msg ${type}`;
  el.classList.remove('hidden');
}

function clearForm(type) {
  if (type === 'login') { document.getElementById('loginUsername').value=''; document.getElementById('loginPassword').value=''; document.getElementById('loginMsg').classList.add('hidden'); }
  if (type === 'register') { ['regName','regUsername','regPassword','regConfirm'].forEach(id => document.getElementById(id).value=''); document.getElementById('registerMsg').classList.add('hidden'); }
}

// ═══════════════════════ HANDLE START QUIZ ═══════════════════════
function handleStartQuiz() {
  if (!state.currentUser) { showScreen('loginScreen'); return; }
  showScreen('setupScreen');
}

function quickStart(cat) {
  if (!state.currentUser) { showScreen('loginScreen'); return; }
  setActiveOpt('setupCategory', cat);
  showScreen('setupScreen');
}

// ═══════════════════════ SETUP OPTIONS ═══════════════════════
function setupOptionGroups() {
  ['setupCategory','setupDifficulty','setupCount','setupTimer'].forEach(groupId => {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.querySelectorAll('.setup-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        group.querySelectorAll('.setup-opt').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
      });
    });
  });
}

function setActiveOpt(groupId, value) {
  const group = document.getElementById(groupId);
  if (!group) return;
  group.querySelectorAll('.setup-opt').forEach(opt => {
    opt.classList.toggle('active', opt.dataset.value === value);
  });
}

function getSetupValue(groupId) {
  const active = document.querySelector(`#${groupId} .setup-opt.active`);
  return active ? active.dataset.value : null;
}

// ═══════════════════════ START QUIZ ═══════════════════════
function startQuiz() {
  const settings = {
    category: getSetupValue('setupCategory') || 'mixed',
    difficulty: getSetupValue('setupDifficulty') || 'all',
    count: parseInt(getSetupValue('setupCount') || '10'),
    timer: parseInt(getSetupValue('setupTimer') || '15'),
  };

  let pool = [...QUESTIONS];
  if (settings.category !== 'mixed') pool = pool.filter(q => q.category === settings.category);
  if (settings.difficulty !== 'all') pool = pool.filter(q => q.difficulty === settings.difficulty);

  if (pool.length === 0) { alert('No questions found for selected filters. Try different options.'); return; }

  pool = shuffle(pool).slice(0, Math.min(settings.count, pool.length));

  state.quiz = { questions: pool, current: 0, correct: 0, wrong: 0, skipped: 0, answers: [], settings };
  state.lifelines = { used5050: false, usedSkip: false };

  document.getElementById('quizCatLabel').textContent = capitalize(settings.category);
  document.getElementById('quizDiffLabel').textContent = capitalize(settings.difficulty);
  document.getElementById('btn5050').disabled = false;
  document.getElementById('btnSkip').disabled = false;

  showScreen('quizScreen');
  loadQuestion();
}

// ═══════════════════════ LOAD QUESTION ═══════════════════════
function loadQuestion() {
  const { questions, current } = state.quiz;
  const q = questions[current];
  state.answered = false;

  document.getElementById('qNumber').textContent = `Question ${current + 1}`;
  document.getElementById('questionText').textContent = q.question;
  document.getElementById('questionCount').textContent = `${current + 1} / ${questions.length}`;
  document.getElementById('progressFill').style.width = `${(current / questions.length) * 100}%`;

  const letters = ['A. ','B. ','C. ','D. '];
  [0,1,2,3].forEach(i => {
    const btn = document.getElementById(`opt${i}`);
    btn.textContent = letters[i] + (q.options[i] || '');
    btn.className = 'option-btn';
    btn.disabled = false;
    btn.style.display = q.options[i] ? '' : 'none';
  });

  document.getElementById('nextBtn').classList.add('hidden');
  startTimer();
}

// ═══════════════════════ TIMER ═══════════════════════
function startTimer() {
  clearInterval(state.timer);
  const seconds = state.quiz.settings.timer;
  if (!seconds) { document.querySelector('.quiz-timer-wrap').style.opacity = '0'; return; }
  document.querySelector('.quiz-timer-wrap').style.opacity = '1';
  state.timerValue = seconds;
  updateTimerUI(seconds, seconds);
  state.timer = setInterval(() => {
    state.timerValue--;
    updateTimerUI(state.timerValue, seconds);
    if (state.timerValue <= 0) { clearInterval(state.timer); autoTimeOut(); }
  }, 1000);
}

function updateTimerUI(val, max) {
  document.getElementById('timerText').textContent = val;
  const circle = document.getElementById('timerCircle');
  const circumference = 163;
  const offset = circumference - (val / max) * circumference;
  circle.style.strokeDashoffset = offset;
  circle.style.stroke = val <= 5 ? '#ff5252' : val <= 10 ? '#ffd740' : '#6c63ff';
}

function autoTimeOut() {
  if (state.answered) return;
  state.answered = true;
  const q = state.quiz.questions[state.quiz.current];
  document.getElementById(`opt${q.answer}`).classList.add('correct');
  [0,1,2,3].forEach(i => document.getElementById(`opt${i}`).disabled = true);
  state.quiz.wrong++;
  state.quiz.answers.push({ q: q.question, userAnswer: -1, correct: q.answer, options: q.options, status: 'timeout' });
  document.getElementById('nextBtn').classList.remove('hidden');
}

// ═══════════════════════ ANSWER ═══════════════════════
function selectAnswer(index) {
  if (state.answered) return;
  state.answered = true;
  clearInterval(state.timer);

  const q = state.quiz.questions[state.quiz.current];
  [0,1,2,3].forEach(i => document.getElementById(`opt${i}`).disabled = true);

  if (index === q.answer) {
    document.getElementById(`opt${index}`).classList.add('correct');
    state.quiz.correct++;
    state.quiz.answers.push({ q: q.question, userAnswer: index, correct: q.answer, options: q.options, status: 'correct' });
  } else {
    document.getElementById(`opt${index}`).classList.add('wrong');
    document.getElementById(`opt${q.answer}`).classList.add('correct');
    state.quiz.wrong++;
    state.quiz.answers.push({ q: q.question, userAnswer: index, correct: q.answer, options: q.options, status: 'wrong' });
  }

  document.getElementById('nextBtn').classList.remove('hidden');
}

// ═══════════════════════ LIFELINES ═══════════════════════
function use5050() {
  if (state.lifelines.used5050 || state.answered) return;
  state.lifelines.used5050 = true;
  document.getElementById('btn5050').disabled = true;

  const q = state.quiz.questions[state.quiz.current];
  let wrong = [0,1,2,3].filter(i => i !== q.answer);
  wrong = shuffle(wrong).slice(0,2);
  wrong.forEach(i => { document.getElementById(`opt${i}`).style.opacity = '0.2'; document.getElementById(`opt${i}`).disabled = true; });
}

function useSkip() {
  if (state.lifelines.usedSkip || state.answered) return;
  state.lifelines.usedSkip = true;
  document.getElementById('btnSkip').disabled = true;
  clearInterval(state.timer);
  state.answered = true;

  const q = state.quiz.questions[state.quiz.current];
  state.quiz.skipped++;
  state.quiz.answers.push({ q: q.question, userAnswer: -2, correct: q.answer, options: q.options, status: 'skipped' });
  document.getElementById('nextBtn').classList.remove('hidden');
}

// ═══════════════════════ NEXT QUESTION ═══════════════════════
function nextQuestion() {
  state.quiz.current++;
  if (state.quiz.current >= state.quiz.questions.length) { endQuiz(); return; }
  [0,1,2,3].forEach(i => { const b = document.getElementById(`opt${i}`); b.style.opacity=''; b.disabled=false; });
  loadQuestion();
}

// ═══════════════════════ END QUIZ ═══════════════════════
function endQuiz() {
  clearInterval(state.timer);
  const { correct, wrong, skipped, questions } = state.quiz;
  const total = questions.length;
  const pct = Math.round((correct / total) * 100);

  let emoji='📘', grade='Needs Practice', msg='Keep learning and try again!';
  if (pct >= 90) { emoji='🏆'; grade='Expert!'; msg='Outstanding performance! You\'re a GK Master!'; }
  else if (pct >= 70) { emoji='⭐'; grade='Great Job!'; msg='You did really well! Keep it up!'; }
  else if (pct >= 50) { emoji='👍'; grade='Good Effort!'; msg='Decent score! A little more practice will do wonders.'; }

  document.getElementById('resultEmoji').textContent = emoji;
  document.getElementById('resultGrade').textContent = grade;
  document.getElementById('resultMsg').textContent = msg;
  document.getElementById('scorePercent').textContent = pct + '%';
  document.getElementById('scoreFraction').textContent = `${correct}/${total}`;
  document.getElementById('resCorrect').textContent = correct;
  document.getElementById('resWrong').textContent = wrong;
  document.getElementById('resSkipped').textContent = skipped;

  // Animate score ring
  setTimeout(() => {
    const circumference = 326;
    const offset = circumference - (pct / 100) * circumference;
    document.getElementById('scoreRingFill').style.strokeDashoffset = offset;
  }, 200);

  // Review table
  const reviewTable = document.getElementById('reviewTable');
  reviewTable.innerHTML = state.quiz.answers.map((a, i) => {
    const statusClass = a.status === 'correct' ? 'ok' : a.status === 'skipped' ? 'sk' : 'no';
    const statusIcon = a.status === 'correct' ? '✓' : a.status === 'skipped' ? '⏭' : '✗';
    const yourAns = a.userAnswer >= 0 ? a.options[a.userAnswer] : (a.status === 'skipped' ? 'Skipped' : 'Time Out');
    const correctAns = a.options[a.correct];
    const isSame = a.userAnswer === a.correct;
    return `<div class="review-item">
      <div class="review-num ${statusClass}">${statusIcon}</div>
      <div class="review-q">
        <div class="review-q-text">${i+1}. ${a.q}</div>
        <div class="review-ans">
          Your answer: <span class="${isSame?'correct-ans':'wrong-ans'}">${yourAns}</span> &nbsp;|&nbsp;
          Correct: <span class="correct-ans">${correctAns}</span>
        </div>
      </div>
    </div>`;
  }).join('');

  saveScore(pct);
  showScreen('resultScreen');
}

// ═══════════════════════ RETRY ═══════════════════════
function retryQuiz() { startQuiz(); }

// ═══════════════════════ LEADERBOARD ═══════════════════════
function saveScore(pct) {
  if (!state.currentUser) return;
  const scores = getScores();
  scores.push({
    name: state.currentUser.name,
    username: state.currentUser.username,
    category: capitalize(state.quiz.settings.category),
    score: pct,
    date: new Date().toLocaleDateString('en-IN')
  });
  scores.sort((a,b) => b.score - a.score);
  localStorage.setItem('gkmaster_scores', JSON.stringify(scores.slice(0, 50)));
}

function getScores() { return JSON.parse(localStorage.getItem('gkmaster_scores') || '[]'); }

function renderLeaderboard() {
  const scores = getScores().slice(0, 10);
  const container = document.getElementById('lbRows');
  if (!container) return;
  if (!scores.length) { container.innerHTML = '<div class="lb-empty">🏆 No scores yet. Be the first to complete a quiz!</div>'; return; }

  const rankClass = ['gold','silver','bronze'];
  const scoreColor = s => s >= 80 ? 'style="background:rgba(0,230,118,.15);color:#00e676"' : s >= 60 ? 'style="background:rgba(255,215,64,.15);color:#ffd740"' : 'style="background:rgba(255,82,82,.15);color:#ff5252"';

  container.innerHTML = scores.map((s,i) => `
    <div class="lb-row">
      <div class="lb-col lb-rank ${rankClass[i]||''}">${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</div>
      <div class="lb-col">${s.name}</div>
      <div class="lb-col">${s.category}</div>
      <div class="lb-col"><span class="lb-score-badge" ${scoreColor(s.score)}>${s.score}%</span></div>
      <div class="lb-col">${s.date}</div>
    </div>`).join('');
}

// ═══════════════════════ UTILITIES ═══════════════════════
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}

function capitalize(str) { return str ? str.charAt(0).toUpperCase() + str.slice(1) : ''; }

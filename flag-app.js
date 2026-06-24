// ═══════════════════════ FLAG APP STATE ═══════════════════════
let fState = {
  currentUser: null,
  quiz: { questions:[], current:0, correct:0, wrong:0, skipped:0, answers:[], settings:{} },
  timer: null, timerValue: 0,
  lifelines: { used5050:false, usedSkip:false },
  answered: false
};

// ═══════════════════════ INIT ═══════════════════════
document.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('gkmaster_session');
  if (saved) { fState.currentUser = JSON.parse(saved); updateNav(); }
  createParticles();
  renderFlagPreviews();
  renderLeaderboard();
  setupSetupGroups();
  animateStats();
});

// ═══════════════════════ PARTICLES ═══════════════════════
function createParticles() {
  const el = document.getElementById('particles');
  for (let i = 0; i < 18; i++) {
    const d = document.createElement('div');
    Object.assign(d.style, {
      position:'absolute', borderRadius:'50%',
      width:(Math.random()*4+2)+'px', height:(Math.random()*4+2)+'px',
      background:`rgba(245,158,11,${Math.random()*0.35+0.1})`,
      left:Math.random()*100+'%', top:Math.random()*100+'%',
      animation:`floatDot ${Math.random()*12+8}s ease-in-out infinite`,
      animationDelay:Math.random()*6+'s'
    });
    el.appendChild(d);
  }
  const style = document.createElement('style');
  style.textContent = `@keyframes floatDot{0%,100%{transform:translateY(0) translateX(0);opacity:.4}50%{transform:translateY(-30px) translateX(15px);opacity:.9}}`;
  document.head.appendChild(style);
}

// ═══════════════════════ FLAG PREVIEWS ON HOME ═══════════════════════
function renderFlagPreviews() {
  const featured = ['us','gb','in','cn','jp','br','fr','de','au','ca','sa','za'];
  const container = document.getElementById('flagPreviewGrid');
  if (!container) return;
  container.innerHTML = featured.map(code => `
    <div class="flag-preview-card" title="${code.toUpperCase()}">
      <img src="https://flagcdn.com/w160/${code}.png" alt="${code} flag" loading="lazy" onerror="this.src='https://flagcdn.com/w80/${code}.png'"/>
    </div>`).join('');
}

// ═══════════════════════ STAT ANIMATION ═══════════════════════
function animateStats() {
  document.querySelectorAll('.stat-number[data-target]').forEach(el => {
    const target = +el.dataset.target;
    let cur = 0;
    const step = Math.ceil(target/50);
    const iv = setInterval(() => {
      cur = Math.min(cur+step, target);
      el.textContent = cur + (target > 10 ? '+' : '');
      if (cur >= target) clearInterval(iv);
    }, 30);
  });
}

// ═══════════════════════ SCREEN ROUTER ═══════════════════════
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
  if (id === 'leaderboardScreen') renderLeaderboard();
}

// ═══════════════════════ NAV ═══════════════════════
function updateNav() {
  const u = fState.currentUser;
  if (!u) { document.getElementById('navAuth').classList.remove('hidden'); document.getElementById('navUser').classList.add('hidden'); return; }
  document.getElementById('navAuth').classList.add('hidden');
  document.getElementById('navUser').classList.remove('hidden');
  document.getElementById('userName').textContent = u.name;
  document.getElementById('userAvatar').textContent = u.name[0].toUpperCase();
}

// ═══════════════════════ AUTH ═══════════════════════
function getUsers() { return JSON.parse(localStorage.getItem('gkmaster_users') || '[]'); }

function loginUser() {
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const msg = document.getElementById('loginMsg');
  if (!username || !password) return showMsg(msg,'Please enter username and password.','error');
  const user = getUsers().find(u => u.username===username && u.password===password);
  if (!user) return showMsg(msg,'❌ Invalid username or password.','error');
  fState.currentUser = {name:user.name, username:user.username};
  localStorage.setItem('gkmaster_session', JSON.stringify(fState.currentUser));
  updateNav();
  showMsg(msg,`✅ Welcome, ${user.name}!`,'success');
  setTimeout(() => { clearLoginForm(); showScreen('homeScreen'); }, 1000);
}

function registerUser() {
  const name = document.getElementById('regName').value.trim();
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirm = document.getElementById('regConfirm').value;
  const msg = document.getElementById('registerMsg');
  if (!name||!username||!password||!confirm) return showMsg(msg,'All fields required.','error');
  if (password.length<4) return showMsg(msg,'Password needs 4+ characters.','error');
  if (password!==confirm) return showMsg(msg,'Passwords do not match.','error');
  const users = getUsers();
  if (users.find(u => u.username===username)) return showMsg(msg,'Username taken.','error');
  users.push({name,username,password});
  localStorage.setItem('gkmaster_users',JSON.stringify(users));
  showMsg(msg,'✅ Account created! Redirecting...','success');
  setTimeout(() => showScreen('loginScreen'), 1200);
}

function logoutUser() {
  fState.currentUser = null;
  localStorage.removeItem('gkmaster_session');
  updateNav();
  showScreen('homeScreen');
}

function showMsg(el,text,type) {
  el.textContent=text; el.className=`form-msg ${type}`; el.classList.remove('hidden');
}
function clearLoginForm() {
  document.getElementById('loginUsername').value='';
  document.getElementById('loginPassword').value='';
  document.getElementById('loginMsg').classList.add('hidden');
}

// ═══════════════════════ START FLOW ═══════════════════════
function handleStartQuiz() {
  if (!fState.currentUser) { showScreen('loginScreen'); return; }
  showScreen('setupScreen');
}

// ═══════════════════════ SETUP ═══════════════════════
function setupSetupGroups() {
  ['setupDifficulty','setupCount','setupTimer'].forEach(groupId => {
    const g = document.getElementById(groupId);
    if (!g) return;
    g.querySelectorAll('.setup-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        g.querySelectorAll('.setup-opt').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
      });
    });
  });
}

function getSetupValue(groupId) {
  const a = document.querySelector(`#${groupId} .setup-opt.active`);
  return a ? a.dataset.value : null;
}

function startQuiz() {
  const settings = {
    difficulty: getSetupValue('setupDifficulty') || 'all',
    count: parseInt(getSetupValue('setupCount') || '10'),
    timer: parseInt(getSetupValue('setupTimer') || '15'),
  };

  let pool = [...FLAG_QUESTIONS];
  if (settings.difficulty !== 'all') pool = pool.filter(q => q.difficulty === settings.difficulty);
  if (!pool.length) { alert('No flags for selected difficulty. Try another.'); return; }

  pool = shuffle(pool).slice(0, Math.min(settings.count, pool.length));
  fState.quiz = { questions:pool, current:0, correct:0, wrong:0, skipped:0, answers:[], settings };
  fState.lifelines = { used5050:false, usedSkip:false };

  document.getElementById('quizDiffLabel').textContent = capitalize(settings.difficulty);
  document.getElementById('btn5050').disabled = false;
  document.getElementById('btnSkip').disabled = false;

  showScreen('quizScreen');
  loadQuestion();
}

// ═══════════════════════ LOAD QUESTION ═══════════════════════
function loadQuestion() {
  const { questions, current } = fState.quiz;
  const q = questions[current];
  fState.answered = false;

  document.getElementById('qNumber').textContent = `Flag ${current+1}`;
  document.getElementById('questionCount').textContent = `${current+1} / ${questions.length}`;
  document.getElementById('progressFill').style.width = `${(current/questions.length)*100}%`;

  // Flag image
  const img = document.getElementById('flagImage');
  img.src = `https://flagcdn.com/w320/${q.code}.png`;
  img.alt = 'Identify this flag';
  img.className = 'flag-img loading';
  img.onload = () => img.classList.remove('loading');
  img.onerror = () => { img.src = `https://flagcdn.com/w160/${q.code}.png`; };

  // Shuffle and display options
  const shuffledOptions = shuffle([...q.options]);
  ['A','B','C','D'].forEach((letter, i) => {
    const btn = document.getElementById(`opt${i}`);
    btn.textContent = `${letter}. ${shuffledOptions[i]}`;
    btn.dataset.value = shuffledOptions[i];
    btn.className = 'option-btn';
    btn.disabled = false;
    btn.style.opacity = '';
  });

  // Store the shuffled correct index
  fState.quiz.questions[current]._shuffledOptions = shuffledOptions;
  document.getElementById('nextBtn').classList.add('hidden');
  startTimer();
}

// ═══════════════════════ TIMER ═══════════════════════
function startTimer() {
  clearInterval(fState.timer);
  const seconds = fState.quiz.settings.timer;
  if (!seconds) { document.querySelector('.quiz-timer-wrap').style.opacity='0'; return; }
  document.querySelector('.quiz-timer-wrap').style.opacity='1';
  fState.timerValue = seconds;
  updateTimerUI(seconds, seconds);
  fState.timer = setInterval(() => {
    fState.timerValue--;
    updateTimerUI(fState.timerValue, seconds);
    if (fState.timerValue<=0) { clearInterval(fState.timer); autoTimeout(); }
  }, 1000);
}

function updateTimerUI(val, max) {
  document.getElementById('timerText').textContent = val;
  const c = document.getElementById('timerCircle');
  const offset = 163 - (val/max)*163;
  c.style.strokeDashoffset = offset;
  c.style.stroke = val<=5 ? '#ff5252' : val<=10 ? '#ffd740' : '#f59e0b';
}

function autoTimeout() {
  if (fState.answered) return;
  fState.answered = true;
  const q = fState.quiz.questions[fState.quiz.current];
  const opts = q._shuffledOptions;
  [0,1,2,3].forEach(i => {
    const btn = document.getElementById(`opt${i}`);
    btn.disabled = true;
    if (btn.dataset.value === q.country) btn.classList.add('correct');
  });
  fState.quiz.wrong++;
  fState.quiz.answers.push({ code:q.code, country:q.country, userAnswer:'Time Out', status:'timeout' });
  document.getElementById('nextBtn').classList.remove('hidden');
}

// ═══════════════════════ SELECT ANSWER ═══════════════════════
function selectAnswer(index) {
  if (fState.answered) return;
  fState.answered = true;
  clearInterval(fState.timer);

  const q = fState.quiz.questions[fState.quiz.current];
  const btn = document.getElementById(`opt${index}`);
  const selected = btn.dataset.value;

  [0,1,2,3].forEach(i => {
    document.getElementById(`opt${i}`).disabled = true;
    if (document.getElementById(`opt${i}`).dataset.value === q.country) document.getElementById(`opt${i}`).classList.add('correct');
  });

  if (selected === q.country) {
    fState.quiz.correct++;
    fState.quiz.answers.push({ code:q.code, country:q.country, userAnswer:selected, status:'correct' });
  } else {
    btn.classList.add('wrong');
    fState.quiz.wrong++;
    fState.quiz.answers.push({ code:q.code, country:q.country, userAnswer:selected, status:'wrong' });
  }

  document.getElementById('nextBtn').classList.remove('hidden');
}

// ═══════════════════════ LIFELINES ═══════════════════════
function use5050() {
  if (fState.lifelines.used5050 || fState.answered) return;
  fState.lifelines.used5050 = true;
  document.getElementById('btn5050').disabled = true;
  const q = fState.quiz.questions[fState.quiz.current];
  let wrongIdxs = [0,1,2,3].filter(i => document.getElementById(`opt${i}`).dataset.value !== q.country);
  shuffle(wrongIdxs).slice(0,2).forEach(i => {
    document.getElementById(`opt${i}`).style.opacity = '0.2';
    document.getElementById(`opt${i}`).disabled = true;
  });
}

function useSkip() {
  if (fState.lifelines.usedSkip || fState.answered) return;
  fState.lifelines.usedSkip = true;
  document.getElementById('btnSkip').disabled = true;
  clearInterval(fState.timer);
  fState.answered = true;
  const q = fState.quiz.questions[fState.quiz.current];
  fState.quiz.skipped++;
  fState.quiz.answers.push({ code:q.code, country:q.country, userAnswer:'Skipped', status:'skipped' });
  document.getElementById('nextBtn').classList.remove('hidden');
}

// ═══════════════════════ NEXT ═══════════════════════
function nextQuestion() {
  fState.quiz.current++;
  if (fState.quiz.current >= fState.quiz.questions.length) { endQuiz(); return; }
  [0,1,2,3].forEach(i => { const b=document.getElementById(`opt${i}`); b.style.opacity=''; b.disabled=false; });
  loadQuestion();
}

// ═══════════════════════ END QUIZ ═══════════════════════
function endQuiz() {
  clearInterval(fState.timer);
  const { correct, wrong, skipped, questions } = fState.quiz;
  const total = questions.length;
  const pct = Math.round((correct/total)*100);

  let emoji='📘', grade='Needs Practice', msg='Keep exploring world flags!';
  if (pct>=90) { emoji='🌍'; grade='Flag Expert!'; msg='Incredible! You know your world flags!'; }
  else if (pct>=70) { emoji='⭐'; grade='Flag Enthusiast!'; msg='Great job! You know most flags well!'; }
  else if (pct>=50) { emoji='👍'; grade='Good Effort!'; msg='Decent score! Keep practising flags!'; }

  document.getElementById('resultEmoji').textContent = emoji;
  document.getElementById('resultGrade').textContent = grade;
  document.getElementById('resultMsg').textContent = msg;
  document.getElementById('scorePercent').textContent = pct+'%';
  document.getElementById('scoreFraction').textContent = `${correct}/${total}`;
  document.getElementById('resCorrect').textContent = correct;
  document.getElementById('resWrong').textContent = wrong;
  document.getElementById('resSkipped').textContent = skipped;

  setTimeout(() => {
    document.getElementById('scoreRingFill').style.strokeDashoffset = 326 - (pct/100)*326;
  }, 200);

  // Review table with flag images
  document.getElementById('reviewTable').innerHTML = fState.quiz.answers.map((a,i) => {
    const sc = a.status==='correct'?'ok':a.status==='skipped'?'sk':'no';
    const si = a.status==='correct'?'✓':a.status==='skipped'?'⏭':'✗';
    const yourClass = a.status==='correct'?'correct-ans':'wrong-ans';
    return `<div class="review-item">
      <div class="review-num ${sc}">${si}</div>
      <img src="https://flagcdn.com/w80/${a.code}.png" alt="${a.country}" class="review-flag-img" />
      <div class="review-q">
        <div class="review-q-text">${i+1}. Which country's flag is this?</div>
        <div class="review-ans">
          Your answer: <span class="${yourClass}">${a.userAnswer}</span> &nbsp;|&nbsp;
          Correct: <span class="correct-ans">${a.country}</span>
        </div>
      </div>
    </div>`;
  }).join('');

  saveScore(pct);
  showScreen('resultScreen');
}

function retryQuiz() { startQuiz(); }

// ═══════════════════════ LEADERBOARD ═══════════════════════
function saveScore(pct) {
  if (!fState.currentUser) return;
  const scores = getScores();
  scores.push({
    name: fState.currentUser.name,
    username: fState.currentUser.username,
    category: 'Flag Quiz',
    score: pct,
    date: new Date().toLocaleDateString('en-IN')
  });
  scores.sort((a,b) => b.score-a.score);
  localStorage.setItem('gkmaster_flag_scores', JSON.stringify(scores.slice(0,50)));
}

function getScores() { return JSON.parse(localStorage.getItem('gkmaster_flag_scores')||'[]'); }

function renderLeaderboard() {
  const scores = getScores().slice(0,10);
  const container = document.getElementById('lbRows');
  if (!container) return;
  if (!scores.length) { container.innerHTML='<div class="lb-empty">🌍 No scores yet. Be the first to complete a Flag Quiz!</div>'; return; }
  const rankClass = ['gold','silver','bronze'];
  const scoreColor = s => s>=80?'style="background:rgba(0,230,118,.15);color:#00e676"':s>=60?'style="background:rgba(255,215,64,.15);color:#ffd740"':'style="background:rgba(255,82,82,.15);color:#ff5252"';
  container.innerHTML = scores.map((s,i) => `
    <div class="lb-row">
      <div class="lb-col lb-rank ${rankClass[i]||''}">${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</div>
      <div class="lb-col">${s.name}</div>
      <div class="lb-col">Flag Quiz</div>
      <div class="lb-col"><span class="lb-score-badge" ${scoreColor(s.score)}>${s.score}%</span></div>
      <div class="lb-col">${s.date}</div>
    </div>`).join('');
}

// ═══════════════════════ UTILS ═══════════════════════
function shuffle(arr) {
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function capitalize(str) { return str?str.charAt(0).toUpperCase()+str.slice(1):''; }

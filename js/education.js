/* ══════════════════════════════════════════════════════════════
   education.js — Educational Module Section
   · Lesson navigation (sidebar + next buttons)
   · Progress tracking
   · Pixel demo builder (raster lesson)
   · Waveform canvas animation (audio lesson)
   · FPS slider (video lesson)
   · Quiz engine (5 questions, scoring, results)
══════════════════════════════════════════════════════════════ */

'use strict';

(function initEducation() {

  /* ── State ── */
  let currentLesson  = 0;
  const totalLessons = 5;
  const completed    = new Set([0]); // lesson 0 starts visible

  const lessons   = document.querySelectorAll('.lesson');
  const navItems  = document.querySelectorAll('.edu-nav-item');
  const progFill  = document.getElementById('eduProgressFill');
  const progPct   = document.getElementById('eduProgressPct');

  /* ── Go to lesson ── */
  function goToLesson(index) {
    if (index < 0 || index >= totalLessons) return;

    lessons[currentLesson].classList.remove('active');
    navItems[currentLesson].classList.remove('active');

    currentLesson = index;
    completed.add(index);

    lessons[currentLesson].classList.add('active');
    navItems[currentLesson].classList.add('active');

    // Update all statuses
    navItems.forEach((item, i) => {
      const status = document.getElementById('ls' + i);
      if (i === index) {
        item.classList.add('active');
        item.classList.remove('completed');
        if (status) status.textContent = '[•]';
      } else if (completed.has(i)) {
        item.classList.add('completed');
        if (status) status.textContent = '[✓]';
      } else {
        if (status) status.textContent = '[ ]';
      }
    });

    // Update progress
    const pct = Math.round((completed.size / totalLessons) * 100);
    progFill.style.width = pct + '%';
    progPct.textContent  = pct + '%';

    // Special setup for lessons
    if (index === 1) buildPixelDemo();
    if (index === 2) setupWaveCanvas();
    if (index === 3) setupFpsSlider();
    if (index === 4) startQuiz();
  }

  /* ── Sidebar nav ── */
  navItems.forEach((item, i) => {
    item.addEventListener('click', () => goToLesson(i));
  });

  /* ── Lesson Next buttons ── */
  document.querySelectorAll('.lesson-next-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = parseInt(btn.dataset.next, 10);
      goToLesson(next);
    });
  });

  /* init */
  goToLesson(0);

  /* ══════════════════════════════════════════════
     LESSON 1 — Pixel Demo (Raster art)
  ══════════════════════════════════════════════ */
  function buildPixelDemo() {
    const demo = document.getElementById('pixelDemo');
    if (!demo || demo.dataset.built) return;
    demo.dataset.built = '1';

    // Simple 8×8 pixel face
    const pixels = [
      0,0,1,1,1,1,0,0,
      0,1,1,1,1,1,1,0,
      1,1,2,1,1,2,1,1,
      1,1,1,1,1,1,1,1,
      1,1,3,1,1,3,1,1,
      1,1,1,3,3,1,1,1,
      0,1,1,1,1,1,1,0,
      0,0,1,1,1,1,0,0,
    ];
    const palette = ['transparent', '#003153', '#F0E3CE', '#E85D35'];

    pixels.forEach(v => {
      const px = document.createElement('div');
      px.style.width  = '12px';
      px.style.height = '12px';
      px.style.background = palette[v];
      px.style.borderRadius = '1px';
      px.style.transition = 'transform 0.2s';
      px.addEventListener('mouseenter', () => px.style.transform = 'scale(1.4)');
      px.addEventListener('mouseleave', () => px.style.transform = '');
      demo.appendChild(px);
    });
  }

  /* ══════════════════════════════════════════════
     LESSON 2 — Waveform Canvas Animation
  ══════════════════════════════════════════════ */
  let waveRaf = null;
  let waveRunning = false;

  function setupWaveCanvas() {
    const canvas  = document.getElementById('waveCanvas');
    const playBtn = document.getElementById('wavePlayBtn');
    if (!canvas || !playBtn) return;

    const ctx = canvas.getContext('2d');
    const W   = canvas.width;
    const H   = canvas.height;
    let t = 0;

    function drawWave() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#003153';
      ctx.fillRect(0, 0, W, H);

      const waves = [
        { freq: 0.025, amp: 28, phase: 0,    color: '#E85D35', lw: 3 },
        { freq: 0.040, amp: 18, phase: 1.5,  color: '#CC7722', lw: 2 },
        { freq: 0.015, amp: 16, phase: 3.0,  color: '#F0E3CE', lw: 1.5 },
      ];

      waves.forEach(w => {
        ctx.beginPath();
        ctx.strokeStyle = w.color;
        ctx.lineWidth   = w.lw;
        for (let x = 0; x <= W; x++) {
          const y = H / 2 + Math.sin(x * w.freq + t + w.phase) * w.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      t += 0.05;
      if (waveRunning) waveRaf = requestAnimationFrame(drawWave);
    }

    // Draw static initial frame
    t = 0;
    waveRunning = false;
    drawWave();

    playBtn.addEventListener('click', () => {
      if (!waveRunning) {
        waveRunning = true;
        playBtn.innerHTML = '<svg class="icon" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> Stop Waveform';
        drawWave();
      } else {
        waveRunning = false;
        cancelAnimationFrame(waveRaf);
        playBtn.innerHTML = '<svg class="icon" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg> Animate Waveform';
      }
    });
  }

  /* ══════════════════════════════════════════════
     LESSON 3 — FPS Slider
  ══════════════════════════════════════════════ */
  let fpsRaf = null;

  function setupFpsSlider() {
    const slider   = document.getElementById('fpsSlider');
    const label    = document.getElementById('fpsLabel');
    const ball     = document.getElementById('fpsBall');
    const descEl   = document.getElementById('fpsDesc');
    if (!slider) return;

    const descriptions = {
      1:  'Very choppy — barely visible motion.',
      12: 'Minimum for perceiving motion.',
      24: 'Cinema standard — smooth motion.',
      30: 'TV broadcast and game default.',
      60: 'High-refresh screens — ultra-smooth.',
    };

    function getDesc(val) {
      const keys = Object.keys(descriptions).map(Number).sort((a,b)=>a-b);
      let desc = descriptions[keys[0]];
      for (const k of keys) { if (val >= k) desc = descriptions[k]; }
      return desc;
    }

    let pos = 0;
    let dir = 1;
    let lastTime = 0;

    function animateBall(ts) {
      const fps = parseInt(slider.value, 10);
      const interval = 1000 / fps;

      if (ts - lastTime >= interval) {
        pos += dir * (200 / fps + 2);
        const preview = document.getElementById('fpsPreview');
        const maxX    = preview ? preview.clientWidth - 36 : 200;
        if (pos > maxX) { pos = maxX; dir = -1; }
        if (pos < 0)    { pos = 0;    dir =  1; }
        ball.style.left = pos + 'px';
        lastTime = ts;
      }
      fpsRaf = requestAnimationFrame(animateBall);
    }

    slider.addEventListener('input', () => {
      const val = parseInt(slider.value, 10);
      label.textContent  = val;
      descEl.textContent = getDesc(val);
    });

    if (fpsRaf) cancelAnimationFrame(fpsRaf);
    requestAnimationFrame(animateBall);
  }

  /* ══════════════════════════════════════════════
     LESSON 4 — QUIZ ENGINE
  ══════════════════════════════════════════════ */
  const questions = [
    {
      q: 'What does "multimedia" refer to?',
      options: [
        'Using multiple programming languages',
        'Combining text, images, audio, video and animation',
        'A type of database storage',
        'Only digital text documents'
      ],
      answer: 1,
      explanation: 'Multimedia is the integration of multiple content forms — text, images, audio, video, and animation.'
    },
    {
      q: 'Which image format uses lossless compression and supports transparency?',
      options: ['JPEG', 'MP3', 'PNG', 'MP4'],
      answer: 2,
      explanation: 'PNG (Portable Network Graphics) is lossless and supports alpha (transparency) channels.'
    },
    {
      q: 'What is the standard audio sample rate for CD-quality audio?',
      options: ['8,000 Hz', '22,050 Hz', '44,100 Hz', '192,000 Hz'],
      answer: 2,
      explanation: '44.1 kHz (44,100 samples per second) is the standard CD-audio sample rate.'
    },
    {
      q: 'At what frame rate does the human eye typically perceive smooth motion?',
      options: ['6 fps', '12 fps', '24 fps', '1 fps'],
      answer: 2,
      explanation: '24 fps is the cinema standard — fast enough for the brain to perceive smooth motion.'
    },
    {
      q: 'Which format is a scalable vector graphics standard for the web?',
      options: ['PNG', 'SVG', 'GIF', 'BMP'],
      answer: 1,
      explanation: 'SVG (Scalable Vector Graphics) is an XML-based vector format that scales infinitely without quality loss.'
    },
  ];

  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  function startQuiz() {
    quizIndex    = 0;
    quizScore    = 0;
    quizAnswered = false;
    renderQuestion();
    document.getElementById('quizResult').style.display = 'none';
    document.getElementById('quizArea').style.display   = '';
    document.getElementById('quizQNum').style.display   = '';
    document.getElementById('quizScoreFill').parentElement.style.display = '';
  }

  function renderQuestion() {
    const q = questions[quizIndex];
    const area = document.getElementById('quizArea');
    if (!area) return;
    quizAnswered = false;

    document.getElementById('quizQNum').textContent = `Question ${quizIndex + 1} of ${questions.length}`;
    document.getElementById('quizScoreFill').style.width = (quizScore / questions.length * 100) + '%';

    area.innerHTML = `
      <p class="quiz-q-text">${q.q}</p>
      <div class="quiz-options">
        ${q.options.map((opt, i) => `
          <button class="quiz-option" data-index="${i}">${opt}</button>
        `).join('')}
      </div>
    `;

    area.querySelectorAll('.quiz-option').forEach(btn => {
      btn.addEventListener('click', () => handleAnswer(parseInt(btn.dataset.index, 10)));
    });
  }

  function handleAnswer(chosen) {
    if (quizAnswered) return;
    quizAnswered = true;

    const q = questions[quizIndex];
    const options = document.querySelectorAll('.quiz-option');
    options.forEach(btn => btn.disabled = true);

    const isCorrect = chosen === q.answer;
    if (isCorrect) quizScore++;

    options[q.answer].classList.add('correct');
    if (!isCorrect) options[chosen].classList.add('wrong');

    // Feedback
    const fb = document.createElement('div');
    fb.className = 'quiz-feedback ' + (isCorrect ? 'ok' : 'bad');
    fb.textContent = (isCorrect ? '✓ Correct! ' : '✗ Not quite. ') + q.explanation;
    document.querySelector('.quiz-options').after(fb);

    // Next / Finish button
    const nextBtn = document.createElement('button');
    nextBtn.className = 'quiz-next-btn';
    nextBtn.textContent = quizIndex < questions.length - 1 ? 'Next Question →' : 'See Results';
    fb.after(nextBtn);

    nextBtn.addEventListener('click', () => {
      quizIndex++;
      if (quizIndex < questions.length) {
        renderQuestion();
      } else {
        showResult();
      }
    });
  }

  function showResult() {
    const area     = document.getElementById('quizArea');
    const result   = document.getElementById('quizResult');
    const header   = document.getElementById('quizQNum');
    const scorebar = document.getElementById('quizScoreFill').parentElement;

    area.style.display    = 'none';
    header.style.display  = 'none';
    scorebar.style.display = 'none';
    result.style.display  = 'block';

    const pct = Math.round((quizScore / questions.length) * 100);
    const msg = pct >= 80 ? 'Mastery achieved!' : pct >= 60 ? 'Solid foundation!' : 'Review the plates and try again.';

    // Mark all lessons done
    document.querySelectorAll('.lesson-status').forEach(el => el.textContent = '[✓]');
    progFill.style.width = '100%';
    progPct.textContent  = '100%';

    result.innerHTML = `
      <span class="result-icon">
        <svg class="icon icon-lg" viewBox="0 0 24 24"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
      </span>
      <div class="result-score">${quizScore}/${questions.length}</div>
      <div class="result-label">${msg} You scored ${pct}%</div>
      <button class="result-restart" id="restartQuiz">
        <svg class="icon" viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
        Retake Quiz
      </button>
    `;

    document.getElementById('restartQuiz').addEventListener('click', startQuiz);
    showToast('Quiz complete — Score: ' + pct + '%');
  }

})();

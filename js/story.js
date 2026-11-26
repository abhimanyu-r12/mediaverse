/* ══════════════════════════════════════════════════════════════
   story.js — Digital Story Section
   · Scene navigation (prev/next + dot click)
   · Progress bar sync
   · Ambient audio via Web Audio API (no file needed)
   · Wave animation in portfolio card (SVG)
══════════════════════════════════════════════════════════════ */

'use strict';

(function initStory() {
  /* ── State ── */
  let currentScene = 0;
  const totalScenes = 5;
  const scenes      = document.querySelectorAll('.scene');
  const prevBtn     = document.getElementById('storyPrev');
  const nextBtn     = document.getElementById('storyNext');
  const counter     = document.getElementById('sceneCounter');
  const progressBar = document.getElementById('storyProgressBar');
  const indicators  = document.getElementById('sceneIndicators');

  /* ── Build scene dots ── */
  const dots = [];
  for (let i = 0; i < totalScenes; i++) {
    const dot = document.createElement('div');
    dot.className = 'scene-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToScene(i));
    indicators.appendChild(dot);
    dots.push(dot);
  }

  /* ── Go to scene ── */
  function goToScene(index) {
    if (index < 0 || index >= totalScenes) return;

    // Exit current
    scenes[currentScene].classList.add('exit-left');
    setTimeout(() => scenes[currentScene].classList.remove('exit-left'), 600);
    scenes[currentScene].classList.remove('active');

    currentScene = index;

    // Enter new
    scenes[currentScene].classList.add('active');

    updateUI();
  }

  function updateUI() {
    counter.textContent = `Scene ${currentScene + 1} of ${totalScenes}`;
    prevBtn.disabled = currentScene === 0;
    nextBtn.innerHTML = currentScene === totalScenes - 1
      ? '<svg class="icon" viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg> Restart'
      : 'Next <svg class="icon" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';

    const pct = ((currentScene + 1) / totalScenes) * 100;
    progressBar.style.width = pct + '%';

    dots.forEach((d, i) => d.classList.toggle('active', i === currentScene));
  }

  prevBtn.addEventListener('click', () => goToScene(currentScene - 1));
  nextBtn.addEventListener('click', () => {
    if (currentScene === totalScenes - 1) goToScene(0);
    else goToScene(currentScene + 1);
  });

  updateUI();

  /* ══════════════════════════════════════════════
     AMBIENT AUDIO — Web Audio API Synthesiser
     (No audio file needed — generates tones)
  ══════════════════════════════════════════════ */
  let audioCtx = null;
  let masterGain = null;
  let isPlaying = false;
  let oscillators = [];

  const audioBtn = document.getElementById('storyAudioBtn');

  function createAmbience() {
    if (!audioCtx) {
      audioCtx  = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    }

    // Clear old oscillators
    oscillators.forEach(o => { try { o.stop(); } catch(e){} });
    oscillators = [];

    // Pads: 3 detuned sine waves for a lush drone
    const freqs = [55, 82.4, 110, 164.8];
    freqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const lfo  = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq + (i * 0.3), audioCtx.currentTime);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.08 + i * 0.03, audioCtx.currentTime);
      lfoGain.gain.setValueAtTime(freq * 0.005, audioCtx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.08 / freqs.length, audioCtx.currentTime);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      lfo.start();
      oscillators.push(osc, lfo);
    });

    // Add gentle high noise shimmer
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data   = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1);
    const noise  = audioCtx.createBufferSource();
    const noiseFilter = audioCtx.createBiquadFilter();
    const noiseGain   = audioCtx.createGain();

    noise.buffer = buffer;
    noise.loop = true;
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 2000;
    noiseFilter.Q.value = 1;
    noiseGain.gain.value = 0.015;

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noise.start();
    oscillators.push(noise);
  }

  const ICON_SOUND_ON  = '<svg class="icon" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
  const ICON_SOUND_OFF = '<svg class="icon" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  audioBtn.addEventListener('click', () => {
    if (!isPlaying) {
      createAmbience();
      masterGain.gain.linearRampToValueAtTime(1, audioCtx.currentTime + 1.5);
      isPlaying = true;
      audioBtn.innerHTML = `${ICON_SOUND_ON} Ambient Sound: On`;
      audioBtn.classList.add('playing');
      showToast('Ambient audio enabled');
    } else {
      masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
      setTimeout(() => {
        oscillators.forEach(o => { try { o.stop(); } catch(e){} });
        oscillators = [];
      }, 1200);
      isPlaying = false;
      audioBtn.innerHTML = `${ICON_SOUND_OFF} Ambient Sound: Off`;
      audioBtn.classList.remove('playing');
      showToast('Ambient audio muted');
    }
  });

})();

const DURATIONS = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

const MODE_LABELS = {
  focus: "Fokus",
  short: "Kurze Pause",
  long: "Lange Pause",
};

const CIRCUMFERENCE = 2 * Math.PI * 100;

const timeEl = document.getElementById("time");
const modeLabelEl = document.getElementById("mode-label");
const ringProgress = document.querySelector(".ring-progress");
const toggleBtn = document.getElementById("toggle");
const resetBtn = document.getElementById("reset");
const soundBtn = document.getElementById("sound");
const modeButtons = document.querySelectorAll(".mode");
const statSessionsEl = document.getElementById("stat-sessions");
const statMinutesEl = document.getElementById("stat-minutes");

ringProgress.style.strokeDasharray = CIRCUMFERENCE;

let mode = "focus";
let secondsLeft = DURATIONS[mode];
let running = false;
let intervalId = null;

function todayKey() {
  const d = new Date();
  return `focus-timer-stats-${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function loadStats() {
  const raw = localStorage.getItem(todayKey());
  return raw ? JSON.parse(raw) : { sessions: 0, minutes: 0 };
}

function saveStats(stats) {
  localStorage.setItem(todayKey(), JSON.stringify(stats));
}

function renderStats() {
  const stats = loadStats();
  statSessionsEl.textContent = stats.sessions;
  statMinutesEl.textContent = stats.minutes;
}

function formatTime(s) {
  const m = Math.floor(s / 60)
    .toString()
    .padStart(2, "0");
  const sec = (s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

function updateDisplay() {
  timeEl.textContent = formatTime(secondsLeft);
  modeLabelEl.textContent = MODE_LABELS[mode];
  const total = DURATIONS[mode];
  const fraction = secondsLeft / total;
  ringProgress.style.strokeDashoffset = CIRCUMFERENCE * (1 - fraction);
}

function setMode(newMode, resetTimer = true) {
  mode = newMode;
  document.body.className = mode === "focus" ? "" : `mode-${mode}`;
  modeButtons.forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.mode === mode)
  );
  if (resetTimer) {
    secondsLeft = DURATIONS[mode];
  }
  updateDisplay();
}

function tick() {
  secondsLeft -= 1;
  updateDisplay();
  if (secondsLeft <= 0) {
    completeSession();
  }
}

function completeSession() {
  pauseTimer();
  if (mode === "focus") {
    const stats = loadStats();
    stats.sessions += 1;
    stats.minutes += Math.round(DURATIONS.focus / 60);
    saveStats(stats);
    renderStats();
    setMode("short");
  } else {
    setMode("focus");
  }
  toggleBtn.textContent = "Start";
}

function startTimer() {
  if (running) return;
  running = true;
  toggleBtn.textContent = "Pause";
  intervalId = setInterval(tick, 1000);
}

function pauseTimer() {
  running = false;
  toggleBtn.textContent = "Start";
  clearInterval(intervalId);
}

toggleBtn.addEventListener("click", () => {
  if (running) {
    pauseTimer();
  } else {
    startTimer();
  }
});

resetBtn.addEventListener("click", () => {
  pauseTimer();
  secondsLeft = DURATIONS[mode];
  updateDisplay();
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    pauseTimer();
    setMode(btn.dataset.mode);
  });
});

// --- Ambient sound: procedurally generated soft pad, no external files ---
let audioCtx = null;
let ambientNodes = [];
let soundOn = false;

function startAmbient() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const masterGain = audioCtx.createGain();
  masterGain.gain.value = 0;
  masterGain.gain.linearRampToValueAtTime(0.05, audioCtx.currentTime + 1.5);
  masterGain.connect(audioCtx.destination);

  const freqs = [110, 165, 220];
  freqs.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;

    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = 0.1 + i * 0.03;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 4;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const gain = audioCtx.createGain();
    gain.gain.value = 1 / freqs.length;

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
    lfo.start();
    ambientNodes.push(osc, lfo, gain);
  });

  ambientNodes.push(masterGain);
}

function stopAmbient() {
  if (!audioCtx) return;
  const masterGain = ambientNodes[ambientNodes.length - 1];
  if (masterGain) {
    masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.8);
  }
  const nodesToStop = ambientNodes;
  ambientNodes = [];
  setTimeout(() => {
    nodesToStop.forEach((node) => {
      if (node.stop) node.stop();
      node.disconnect();
    });
  }, 900);
}

soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  soundBtn.classList.toggle("active", soundOn);
  if (soundOn) {
    startAmbient();
  } else {
    stopAmbient();
  }
});

setMode("focus");
renderStats();

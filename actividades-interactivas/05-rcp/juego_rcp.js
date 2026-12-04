const levels = [
  {
    title: "Alerta",
    scenario: "Encuentras a una persona adulta inconsciente en el suelo.",
    prompt: "¿Cuál es la primera acción que debes realizar?",
    options: ["Comenzar compresiones de inmediato", "Comprobar seguridad y respuesta", "Dar agua a la persona", "Moverla a una silla"],
    answer: 1,
    feedback: "Primero aseguras la escena y verificas si la persona responde."
  },
  {
    title: "Detecta el error",
    scenario: "La persona no respira normalmente, pero hay otras personas observando.",
    prompt: "¿Qué combinación corresponde a la ayuda inicial?",
    options: ["Esperar a que llegue el DEA", "Pedir ayuda y activar emergencias", "Dar golpes en la espalda", "Solo tomar el pulso"],
    answer: 1,
    feedback: "Activa el sistema de emergencias y solicita que traigan el DEA."
  },
  {
    title: "Ordena los pasos",
    scenario: "Debes establecer una secuencia segura y rápida.",
    prompt: "¿Qué secuencia es correcta al iniciar RCP adulta?",
    options: ["Compresiones, ventilaciones, DEA", "Ventilaciones, pulso, levantar brazos", "Masaje abdominal, pedir agua, esperar", "DEA, luego comprobar la escena"],
    answer: 0,
    feedback: "El adulto se colapsa: compresiones y ventilaciones con ritmo constante."
  },
  {
    title: "Ritmo cardíaco",
    scenario: "Estás realizando compresiones sobre el centro del pecho.",
    prompt: "¿Qué frecuencia y profundidad aproximadas debes usar?",
    options: ["60/min y 1 cm", "100–120/min y 5–6 cm", "150/min y 10 cm", "30/min y 2 cm"],
    answer: 1,
    feedback: "Mantén 100–120 compresiones por minuto y una profundidad de 5–6 cm."
  },
  {
    title: "¿Qué harías?",
    scenario: "Ya llegó un DEA y anuncia que analizará el ritmo.",
    prompt: "¿Cómo debes actuar al usar el DEA?",
    options: ["Seguir comprimiendo durante el análisis", "Encenderlo y seguir sus instrucciones", "Apagarlo si hace ruido", "Quitar todas las prendas mojadas solamente"],
    answer: 1,
    feedback: "Enciende el DEA, coloca los parches y sigue cada indicación sin dudar."
  },
  {
    title: "Salva al paciente",
    scenario: "La escena está segura y existe ayuda disponible.",
    prompt: "¿Qué relación de compresiones y ventilaciones se enseña en RCP adulta sin vía avanzada?",
    options: ["5 compresiones por 2 ventilaciones", "30 compresiones por 2 ventilaciones", "15 compresiones por 1 ventilación", "Solo ventilaciones"],
    answer: 1,
    feedback: "Realiza ciclos de 30 compresiones seguidas de 2 ventilaciones."
  }
];

const state = { level: 0, score: 0, lives: 3, answered: false, timer: null, timeLeft: 15, correctInLevel: false };

const el = (id) => document.getElementById(id);
const welcome = el("welcome-screen");
const challenge = el("challenge-screen");
const end = el("end-screen");

let audioContext = null;
let musicTimer = null;
let soundEnabled = true;

function startAudio() {
  if (!soundEnabled) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") audioContext.resume();
  if (musicTimer) return;

  let step = 0;
  const notes = [261.63, 329.63, 392, 329.63, 246.94, 293.66, 369.99, 293.66];
  musicTimer = setInterval(() => {
    if (!soundEnabled || !audioContext) return;
    const now = audioContext.currentTime;
    const bass = audioContext.createOscillator();
    const gain = audioContext.createGain();
    bass.type = "triangle";
    bass.frequency.value = notes[step++ % notes.length];
    gain.gain.setValueAtTime(.025, now);
    gain.gain.exponentialRampToValueAtTime(.001, now + .18);
    bass.connect(gain).connect(audioContext.destination);
    bass.start(now);
    bass.stop(now + .19);
  }, 300);
}

function stopAudio() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
  if (audioContext && audioContext.state === "running") audioContext.suspend();
}

function playEffect(correct) {
  if (!soundEnabled || !audioContext) return;
  const now = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(correct ? 520 : 150, now);
  if (correct) osc.frequency.exponentialRampToValueAtTime(780, now + .18);
  gain.gain.setValueAtTime(.07, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + .22);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(now);
  osc.stop(now + .23);
}

el("sound-toggle").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  el("sound-toggle").setAttribute("aria-pressed", String(soundEnabled));
  el("sound-label").textContent = soundEnabled ? "Música: sí" : "Música: no";
  soundEnabled ? startAudio() : stopAudio();
});

el("start-button").addEventListener("click", () => {
  startAudio();
  welcome.classList.add("hidden");
  challenge.classList.remove("hidden");
  state.level = 0;
  state.score = 0;
  state.lives = 3;
  updateLives();
  renderChallenge();
});

el("restart-button").addEventListener("click", () => {
  end.classList.add("hidden");
  welcome.classList.remove("hidden");
  el("score").textContent = "000";
  document.querySelectorAll(".level-item").forEach((item, index) => {
    item.classList.toggle("is-current", index === 0);
    item.classList.remove("is-done");
  });
});

function renderChallenge() {
  const item = levels[state.level];
  state.answered = false;
  state.correctInLevel = false;
  state.timeLeft = 15;
  el("level-label").textContent = `NIVEL ${state.level + 1} · ${item.title.toUpperCase()}`;
  el("progress-label").textContent = `${Math.round((state.level / levels.length) * 100)}% completado`;
  el("progress-fill").style.width = `${state.level / levels.length * 100}%`;
  el("challenge-title").textContent = item.title;
  el("scenario-label").textContent = `CASO ${state.level + 1} DE ${levels.length}`;
  el("scenario-text").textContent = item.scenario;
  el("prompt-text").textContent = item.prompt;
  el("question-counter").textContent = `RETO ${state.level + 1} DE ${levels.length}`;
  el("feedback").classList.add("hidden");
  el("feedback").classList.remove("wrong-feedback");
  el("continue-button").classList.add("hidden");

  document.querySelectorAll(".level-item").forEach((node, index) => {
    node.classList.toggle("is-current", index === state.level);
    node.classList.toggle("is-done", index < state.level);
  });

  const letters = ["A", "B", "C", "D"];
  el("answer-area").innerHTML = item.options.map((text, index) =>
    `<button class="answer-option" type="button" data-index="${index}"><span>${letters[index]}</span>${text}</button>`
  ).join("");
  el("answer-area").querySelectorAll("button").forEach((button) => button.addEventListener("click", () => answer(Number(button.dataset.index))));
  resetTimer();
  resetPlayer();
}

function resetTimer() {
  clearInterval(state.timer);
  el("timer").classList.remove("is-low");
  el("timer-value").textContent = "15";
  el("timer-circle").style.strokeDashoffset = "0";
  state.timer = setInterval(() => {
    if (state.answered) return;
    state.timeLeft -= 1;
    el("timer-value").textContent = String(state.timeLeft);
    el("timer-circle").style.strokeDashoffset = String(151 - (state.timeLeft / 15 * 151));
    if (state.timeLeft <= 5) el("timer").classList.add("is-low");
    if (state.timeLeft <= 0) {
      clearInterval(state.timer);
      timeoutAnswer();
    }
  }, 1000);
}

function answer(index) {
  if (state.answered) return;
  state.answered = true;
  clearInterval(state.timer);
  const item = levels[state.level];
  const correct = index === item.answer;
  el("answer-area").querySelectorAll("button").forEach((button, i) => {
    button.disabled = true;
    if (i === item.answer) button.classList.add("correct");
    if (i === index && !correct) button.classList.add("wrong");
  });
  showFeedback(correct, correct ? "¡Excelente decisión!" : "Esa opción no es segura", correct ? item.feedback : `Respuesta correcta: ${item.options[item.answer]}. ${item.feedback}`);
  if (correct) {
    state.correctInLevel = true;
    state.score += 10 + state.timeLeft;
  } else {
    state.lives -= 1;
  }
  el("score").textContent = String(state.score).padStart(3, "0");
  updateLives();
  el("continue-button").textContent = state.level === levels.length - 1 ? "Ver resultados →" : "Continuar →";
  el("continue-button").classList.remove("hidden");
  playEffect(correct);
  if (state.lives <= 0) setTimeout(endGame, 1100);
}

function timeoutAnswer() {
  state.answered = true;
  state.lives -= 1;
  updateLives();
  const item = levels[state.level];
  el("answer-area").querySelectorAll("button").forEach((button, i) => button.disabled = true);
  showFeedback(false, "Se acabó el tiempo", `Respuesta correcta: ${item.options[item.answer]}. ${item.feedback}`);
  el("continue-button").textContent = state.level === levels.length - 1 ? "Ver resultados →" : "Continuar →";
  el("continue-button").classList.remove("hidden");
  playEffect(false);
  if (state.lives <= 0) setTimeout(endGame, 1100);
}

function showFeedback(correct, title, text) {
  const feedback = el("feedback");
  feedback.classList.toggle("hidden", false);
  feedback.classList.toggle("wrong-feedback", !correct);
  el("feedback-icon").textContent = correct ? "✓" : "!";
  el("feedback-title").textContent = title;
  el("feedback-text").textContent = text;
}

function updateLives() {
  el("lives").innerHTML = [0,1,2].map((index) => `<span class="${index >= state.lives ? "lost" : ""}" aria-hidden="true">♥</span>`).join("");
  el("lives").setAttribute("aria-label", `${state.lives} vidas`);
}

el("continue-button").addEventListener("click", () => {
  if (state.lives <= 0) return endGame();
  if (state.level < levels.length - 1) {
    state.level += 1;
    renderChallenge();
  } else {
    endGame();
  }
});

function endGame() {
  clearInterval(state.timer);
  challenge.classList.add("hidden");
  end.classList.remove("hidden");
  const won = state.lives > 0 && state.score >= 80;
  el("end-medal").textContent = won ? "✦" : "♥";
  el("end-kicker").textContent = won ? "MISIÓN COMPLETADA" : "MISIÓN FINALIZADA";
  el("end-title").textContent = won ? "¡Vida salvada!" : "¡Sigue practicando!";
  el("end-copy").textContent = won
    ? "Reconociste la seguridad, activaste ayuda y aplicaste una secuencia básica de RCP adulta."
    : "Repasa la evaluación inicial, el ritmo de compresiones y el uso del DEA.";
  el("final-score").textContent = state.score;
  el("final-lives").textContent = state.lives;
  el("final-count").textContent = state.level + (state.answered && state.correctInLevel ? 1 : 0);
  el("progress-fill").style.width = "100%";
  el("progress-label").textContent = "100% completado";
  el("progress-fill").style.width = "100%";
}

const player = el("rescuer-player");
let playerX = 0;
let playerY = 0;
let dragStart = null;

function resetPlayer() {
  playerX = 0;
  playerY = 0;
  player.style.transform = "translate(0px, 0px)";
  el("movement-status").textContent = "Acércala al maniquí para iniciar la práctica.";
}

function movePlayer(dx, dy) {
  playerX = Math.max(-90, Math.min(70, playerX + dx));
  playerY = Math.max(-25, Math.min(25, playerY + dy));
  player.style.transform = `translate(${playerX}px, ${playerY}px)`;
  const near = playerX < -18 && playerX > -75 && playerY > -10;
  el("movement-status").textContent = near ? "¡Posición correcta! Puedes practicar RCP con R." : "Acércala al maniquí moviendo hacia la izquierda.";
}

document.querySelectorAll("[data-move]").forEach((button) => {
  const moves = { up: [0,-8], down: [0,8], left: [-8,0], right: [8,0] };
  button.addEventListener("click", () => movePlayer(...moves[button.dataset.move]));
});

const keyMoves = { ArrowUp: [0,-8], w: [0,-8], W: [0,-8], ArrowDown: [0,8], s: [0,8], S: [0,8], ArrowLeft: [-8,0], a: [-8,0], A: [-8,0], ArrowRight: [8,0], d: [8,0], D: [8,0] };
document.addEventListener("keydown", (event) => {
  if (keyMoves[event.key]) {
    event.preventDefault();
    movePlayer(...keyMoves[event.key]);
  }
  if (event.key.toLowerCase() === "r") practiceCompression();
});

player.addEventListener("pointerdown", (event) => {
  dragStart = { x: event.clientX, y: event.clientY, px: playerX, py: playerY };
  player.setPointerCapture(event.pointerId);
});
player.addEventListener("pointermove", (event) => {
  if (!dragStart) return;
  const dx = (event.clientX - dragStart.x) * 1.2;
  const dy = (event.clientY - dragStart.y) * 1.2;
  playerX = Math.max(-90, Math.min(70, dragStart.px + dx));
  playerY = Math.max(-25, Math.min(25, dragStart.py + dy));
  player.style.transform = `translate(${playerX}px, ${playerY}px)`;
  el("movement-status").textContent = playerX < -18 && playerX > -75 ? "¡Posición correcta! Puedes practicar RCP." : "Acércala al maniquí.";
});
player.addEventListener("pointerup", () => { dragStart = null; });

function practiceCompression() {
  player.classList.remove("is-compressing");
  const mark = document.querySelector(".compression-mark");
  mark.classList.remove("is-active");
  void player.offsetWidth;
  player.classList.add("is-compressing");
  mark.classList.add("is-active");
  playEffect(true);
  el("movement-status").textContent = "¡Compresión registrada! Mantén 100–120 por minuto.";
  setTimeout(() => player.classList.remove("is-compressing"), 750);
}

el("compression-button").addEventListener("click", practiceCompression);

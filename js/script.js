/* =========================================================
   LISTA DE EPISODIOS
   Para añadir uno nuevo, copia un bloque y cambia los datos.
   Los mp3 van en la carpeta /audio
   ========================================================= */
const episodes = [
  {
    title: "¿Qué es el ciclo de DAW?",
    description: "Visión general: duración, salidas profesionales y cómo está organizado el ciclo.",
    file: "audio/episodio-01.mp3",
    date: "2026-09-15"
  },
  {
    title: "Programación: la base de todo",
    description: "Lógica, POO y por qué conviene dominar bien esta asignatura desde el primer día.",
    file: "audio/episodio-02.mp3",
    date: "2026-09-29"
  },
  {
    title: "Lenguajes de marcas y sistemas de gestión",
    description: "HTML, XML, JSON y el primer contacto con la web.",
    file: "audio/episodio-03.mp3",
    date: "2026-10-13"
  },
  {
    title: "Bases de datos",
    description: "Modelo relacional, SQL y cuándo usar bases de datos NoSQL.",
    file: "audio/episodio-04.mp3",
    date: "2026-10-27"
  },
  {
    title: "Desarrollo web en entorno cliente",
    description: "JavaScript, el DOM, fetch y frameworks de frontend.",
    file: "audio/episodio-05.mp3",
    date: "2026-11-10"
  }
];

/* =========================================================
   LÓGICA
   ========================================================= */
const list = document.getElementById("episode-list");
const speeds = [1, 1.25, 1.5, 2, 0.75];

const formatTime = (s) => {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });

const setFill = (range) => {
  const max = Number(range.max) || 1;
  range.style.setProperty("--fill", `${(range.value / max) * 100}%`);
};

const audios = [];

function createEpisode(ep, index) {
  const article = document.createElement("article");
  article.className = "episode";
  article.innerHTML = `
    <div class="episode-meta">
      <span class="badge">EP ${String(index + 1).padStart(2, "0")}</span>
      <time datetime="${ep.date}">${formatDate(ep.date)}</time>
    </div>
    <h3>${ep.title}</h3>
    <p>${ep.description}</p>
    <div class="player">
      <button class="play-btn" aria-label="Reproducir ${ep.title}">
        <svg class="icon-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        <svg class="icon-pause" viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>
      </button>
      <div class="progress-wrap">
        <span class="current">0:00</span>
        <input type="range" class="progress" min="0" max="100" step="0.1" value="0" aria-label="Progreso">
        <span class="duration">0:00</span>
      </div>
      <div class="extras">
        <button class="speed-btn" aria-label="Velocidad de reproducción">1x</button>
        <input type="range" class="volume" min="0" max="1" step="0.05" value="1" aria-label="Volumen">
      </div>
    </div>
    <audio preload="metadata" src="${ep.file}"></audio>
  `;

  const audio = article.querySelector("audio");
  const playBtn = article.querySelector(".play-btn");
  const progress = article.querySelector(".progress");
  const current = article.querySelector(".current");
  const duration = article.querySelector(".duration");
  const speedBtn = article.querySelector(".speed-btn");
  const volume = article.querySelector(".volume");
  let speedIndex = 0;

  audios.push({ audio, article });

  playBtn.addEventListener("click", () => {
    if (audio.paused) {
      // Solo un audio a la vez
      audios.forEach((a) => { if (a.audio !== audio) a.audio.pause(); });
      audio.play().catch(() => {
        duration.textContent = "Error";
      });
    } else {
      audio.pause();
    }
  });

  audio.addEventListener("play", () => article.classList.add("playing"));
  audio.addEventListener("pause", () => article.classList.remove("playing"));

  audio.addEventListener("loadedmetadata", () => {
    progress.max = audio.duration;
    duration.textContent = formatTime(audio.duration);
    setFill(progress);
  });

  audio.addEventListener("timeupdate", () => {
    progress.value = audio.currentTime;
    current.textContent = formatTime(audio.currentTime);
    setFill(progress);
  });

  audio.addEventListener("ended", () => {
    article.classList.remove("playing");
    // Pasa automáticamente al siguiente episodio
    const next = audios[index + 1];
    if (next) next.audio.play().catch(() => {});
  });

  progress.addEventListener("input", () => {
    audio.currentTime = progress.value;
    setFill(progress);
  });

  speedBtn.addEventListener("click", () => {
    speedIndex = (speedIndex + 1) % speeds.length;
    audio.playbackRate = speeds[speedIndex];
    speedBtn.textContent = `${speeds[speedIndex]}x`;
  });

  volume.addEventListener("input", () => {
    audio.volume = volume.value;
    setFill(volume);
  });
  setFill(volume);

  return article;
}

episodes.forEach((ep, i) => list.appendChild(createEpisode(ep, i)));

document.getElementById("year").textContent = new Date().getFullYear();

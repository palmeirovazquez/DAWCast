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
   REPRODUCTOR DE EPISODIOS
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

/* =========================================================
   TEMA CLARO / OSCURO
   ========================================================= */
function initTheme() {
  const THEME_KEY = "dawcast-theme";
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const label = toggleBtn.querySelector(".theme-label");

  const applyTheme = (theme, persist = false) => {
    const isLight = theme === "light";
    root.setAttribute("data-theme", theme);
    toggleBtn.setAttribute("aria-pressed", String(isLight));
    toggleBtn.setAttribute(
      "aria-label",
      isLight ? "Cambiar a tema oscuro" : "Cambiar a tema claro"
    );
    label.textContent = isLight ? "Oscuro" : "Claro";

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {
        // Ignorar si el almacenamiento está bloqueado
      }
    }
  };

  const currentTheme = root.getAttribute("data-theme") || "dark";
  applyTheme(currentTheme, false);

  toggleBtn.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(nextTheme, true);
  });

  const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
  mediaQuery.addEventListener("change", (event) => {
    try {
      if (!localStorage.getItem(THEME_KEY)) {
        applyTheme(event.matches ? "light" : "dark", false);
      }
    } catch (e) {
      applyTheme(event.matches ? "light" : "dark", false);
    }
  });
}

/* =========================================================
   MONETIZACIÓN (MEMBRESÍAS, PROPINAS Y PATROCINIOS)
   ========================================================= */
function initMonetization() {
  let billing = "monthly";
  let selectedTip = 5;

  const billingButtons = document.querySelectorAll(".billing-btn");
  const priceAmounts = document.querySelectorAll(".price-amount");
  const pricePeriods = document.querySelectorAll(".price-period");

  billingButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      billing = btn.dataset.billing;
      billingButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });

      priceAmounts.forEach((el) => {
        el.textContent = `${el.dataset[billing]} €`;
      });
      pricePeriods.forEach((el) => {
        el.textContent = billing === "yearly" ? "/ año" : "/ mes";
      });
    });
  });

  // Propinas puntuales
  const tipButtons = document.querySelectorAll(".tip-btn");
  const customRow = document.getElementById("tip-custom-row");
  const customInput = document.getElementById("tip-custom-input");
  const tipLabel = document.getElementById("tip-selected-label");
  const sendTipBtn = document.getElementById("send-tip-btn");
  const tipFeedback = document.getElementById("tip-feedback");

  const updateTipLabel = (amount) => {
    const safeAmount = Math.max(1, Math.min(500, Number(amount) || 1));
    selectedTip = safeAmount;
    tipLabel.textContent = `${safeAmount} €`;
  };

  tipButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tipButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });

      tipFeedback.textContent = "";
      if (btn.dataset.amount === "custom") {
        customRow.hidden = false;
        updateTipLabel(customInput.value);
        customInput.focus();
      } else {
        customRow.hidden = true;
        updateTipLabel(btn.dataset.amount);
      }
    });
  });

  customInput.addEventListener("input", () => {
    updateTipLabel(customInput.value);
  });

  sendTipBtn.addEventListener("click", () => {
    tipFeedback.textContent = `¡Gracias! Has preparado una propina de ${selectedTip} € (simulación lista para conectar a Stripe/Ko-fi).`;
  });

  // Modal de membresías y patrocinios
  const modal = document.getElementById("support-modal");
  const modalClose = document.getElementById("modal-close");
  const modalEyebrow = document.getElementById("modal-eyebrow");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalForm = document.getElementById("modal-form");
  const sponsorWrap = document.getElementById("sponsor-message-wrap");
  const sponsorInput = document.getElementById("sponsor-message");
  const modalSubmit = document.getElementById("modal-submit");
  const modalFeedback = document.getElementById("modal-feedback");
  let modalMode = "plan";

  const openModal = ({ mode, eyebrow, title, summary, submitText }) => {
    modalMode = mode;
    modalEyebrow.textContent = eyebrow;
    modalTitle.textContent = title;
    modalSummary.textContent = summary;
    modalSubmit.textContent = submitText;
    modalFeedback.textContent = "";
    modalForm.reset();

    const isSponsor = mode === "sponsor";
    sponsorWrap.hidden = !isSponsor;
    sponsorInput.required = isSponsor;

    if (typeof modal.showModal === "function") {
      modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
  };

  const closeModal = () => {
    if (typeof modal.close === "function") {
      modal.close();
    } else {
      modal.removeAttribute("open");
    }
  };

  document.querySelectorAll(".tier-cta").forEach((btn) => {
    btn.addEventListener("click", () => {
      const plan = btn.dataset.plan;
      const priceText = btn.dataset[billing];
      openModal({
        mode: "plan",
        eyebrow: "Membresía DAW Cast",
        title: `Plan ${plan}`,
        summary: `Has seleccionado el plan ${plan} (${priceText}). Completa tus datos para simular el alta.`,
        submitText: `Confirmar ${priceText}`
      });
    });
  });

  document.getElementById("open-sponsor-btn").addEventListener("click", () => {
    openModal({
      mode: "sponsor",
      eyebrow: "Patrocinio",
      title: "Patrocina un episodio",
      summary: "Déjanos tu contacto y la idea de colaboración para enviarte el dosier de audiencia.",
      submitText: "Enviar solicitud"
    });
  });

  modalClose.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  modalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("supporter-name").value.trim();
    if (modalMode === "sponsor") {
      modalFeedback.textContent = `¡Solicitud recibida, ${name}! Te contactaremos pronto con el dosier de patrocinio.`;
    } else {
      modalFeedback.textContent = `¡Bienvenido a la comunidad, ${name}! Suscripción simulada correctamente.`;
    }
  });
}

initTheme();
initMonetization();
document.getElementById("year").textContent = new Date().getFullYear();

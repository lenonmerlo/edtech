const SESSION_KEYS = {
  discursive: "edtech:discursive",
  objective: "edtech:objective",
};

function createSlider() {
  const slider = document.querySelector("[data-slider]");
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll(".slide"));
  const prevButton = slider.querySelector("[data-prev]");
  const nextButton = slider.querySelector("[data-next]");
  const dotsContainer = slider.querySelector("[data-dots]");

  let index = 0;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot";
    dot.setAttribute("aria-label", `Ir para slide ${i + 1}`);
    dot.addEventListener("click", () => setSlide(i));
    dotsContainer.appendChild(dot);
  });

  const dots = Array.from(dotsContainer.querySelectorAll(".dot"));

  function updateControls() {
    prevButton.disabled = index === 0;
    nextButton.disabled = index === slides.length - 1;
  }

  function setSlide(nextIndex) {
    index = Math.max(0, Math.min(nextIndex, slides.length - 1));

    slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === index);
    });

    dots.forEach((dot, i) => {
      dot.setAttribute("aria-current", String(i === index));
    });

    updateControls();
  }

  prevButton.addEventListener("click", () => setSlide(index - 1));
  nextButton.addEventListener("click", () => setSlide(index + 1));

  setSlide(0);
}

function setupCards() {
  const cards = Array.from(document.querySelectorAll("[data-card]"));

  const syncButtonLabels = () => {
    cards.forEach(item => {
      const toggle = item.querySelector("[data-card-toggle]");
      toggle.textContent = item.classList.contains("is-open")
        ? "Fechar"
        : "Abrir";
    });
  };

  syncButtonLabels();

  cards.forEach(card => {
    const button = card.querySelector("[data-card-toggle]");

    button.addEventListener("click", () => {
      const isOpen = card.classList.contains("is-open");

      cards.forEach(item => item.classList.remove("is-open"));

      if (!isOpen) {
        card.classList.add("is-open");
      }

      syncButtonLabels();
    });
  });
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "00:00";
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
}

function setupAudioPlayer() {
  const audio = document.querySelector("[data-audio]");
  const toggle = document.querySelector("[data-audio-toggle]");
  const icon = document.querySelector("[data-play-icon]");
  const progress = document.querySelector("[data-audio-progress]");
  const time = document.querySelector("[data-audio-time]");
  const volume = document.querySelector("[data-audio-volume]");
  const mute = document.querySelector("[data-audio-mute]");

  if (!audio || !toggle || !icon || !progress || !time || !volume || !mute)
    return;

  const updateProgressFill = () => {
    progress.style.setProperty("--fill", `${progress.value}%`);
  };

  const syncMuteIcon = () => {
    mute.textContent = audio.muted || audio.volume === 0 ? "🔇" : "🔊";
  };

  audio.volume = Number(volume.value) / 100;
  syncMuteIcon();
  updateProgressFill();

  toggle.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        return;
      }
    } else {
      audio.pause();
    }
  });

  audio.addEventListener("play", () => {
    icon.textContent = "❚❚";
    toggle.setAttribute("aria-label", "Pausar audio");
  });

  audio.addEventListener("pause", () => {
    icon.textContent = "▶";
    toggle.setAttribute("aria-label", "Reproduzir audio");
  });

  audio.addEventListener("timeupdate", () => {
    const value = audio.duration
      ? (audio.currentTime / audio.duration) * 100
      : 0;
    progress.value = String(value);
    updateProgressFill();
    time.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(audio.duration)) {
      time.textContent = formatTime(audio.duration);
    }
  });

  progress.addEventListener("input", () => {
    if (!audio.duration) return;
    audio.currentTime = (Number(progress.value) / 100) * audio.duration;
    updateProgressFill();
  });

  volume.addEventListener("input", () => {
    audio.volume = Number(volume.value) / 100;
    audio.muted = audio.volume === 0;
    syncMuteIcon();
  });

  mute.addEventListener("click", () => {
    audio.muted = !audio.muted;
    syncMuteIcon();
  });

  audio.addEventListener("ended", () => {
    progress.value = "0";
    updateProgressFill();
    time.textContent = Number.isFinite(audio.duration)
      ? formatTime(audio.duration)
      : "00:00";
  });
}

function saveDiscursiveState(state) {
  sessionStorage.setItem(SESSION_KEYS.discursive, JSON.stringify(state));
}

function getDiscursiveState() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEYS.discursive)) || null;
  } catch {
    return null;
  }
}

function setupDiscursiveActivity() {
  const section = document.querySelector("[data-discursive]");
  if (!section) return;

  const input = section.querySelector("[data-discursive-input]");
  const submit = section.querySelector("[data-discursive-submit]");
  const edit = section.querySelector("[data-discursive-edit]");
  const feedback = section.querySelector("[data-discursive-feedback]");
  const closeFeedback = section.querySelector("[data-feedback-close]");

  const applyState = state => {
    input.value = state.text;
    input.disabled = state.locked;
    submit.disabled = state.locked || !state.text.trim();
    edit.disabled = !state.locked;
    feedback.hidden = !state.feedbackVisible;
  };

  const readState = () => ({
    text: input.value,
    locked: input.disabled,
    feedbackVisible: !feedback.hidden,
  });

  const stored = getDiscursiveState();
  if (stored) {
    applyState(stored);
  }

  input.addEventListener("input", () => {
    submit.disabled = !input.value.trim() || input.disabled;
    saveDiscursiveState(readState());
  });

  submit.addEventListener("click", () => {
    if (!input.value.trim()) return;

    input.disabled = true;
    submit.disabled = true;
    edit.disabled = false;
    feedback.hidden = false;

    saveDiscursiveState(readState());
  });

  edit.addEventListener("click", () => {
    input.disabled = false;
    submit.disabled = !input.value.trim();
    edit.disabled = true;
    feedback.hidden = true;
    input.focus();

    saveDiscursiveState(readState());
  });

  closeFeedback.addEventListener("click", () => {
    feedback.hidden = true;
    saveDiscursiveState(readState());
  });
}

function saveObjectiveState(state) {
  sessionStorage.setItem(SESSION_KEYS.objective, JSON.stringify(state));
}

function getObjectiveState() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEYS.objective)) || null;
  } catch {
    return null;
  }
}

function setupObjectiveActivity() {
  const section = document.querySelector("[data-objective]");
  if (!section) return;

  const options = Array.from(
    section.querySelectorAll("input[type='checkbox']")
  );
  const submit = section.querySelector("[data-objective-submit]");
  const edit = section.querySelector("[data-objective-edit]");
  const feedback = section.querySelector("[data-objective-feedback]");
  const feedbackMessage = section.querySelector("[data-feedback-message]");
  const closeFeedback = section.querySelector("[data-feedback-close]");

  const setVisualSelected = () => {
    options.forEach(option => {
      option
        .closest(".option-item")
        .classList.toggle("is-selected", option.checked);
    });
  };

  const readState = () => ({
    selected: options
      .filter(option => option.checked)
      .map(option => option.value),
    locked: submit.disabled && !edit.disabled,
    feedbackVisible: !feedback.hidden,
    feedbackText: feedbackMessage.textContent,
  });

  const applyState = state => {
    options.forEach(option => {
      option.checked = state.selected.includes(option.value);
      option.disabled = state.locked;
    });

    setVisualSelected();

    submit.disabled = state.locked || state.selected.length === 0;
    edit.disabled = !state.locked;
    feedback.hidden = !state.feedbackVisible;
    feedbackMessage.textContent = state.feedbackText || "";
    feedback.classList.toggle(
      "is-success",
      /correta/i.test(state.feedbackText || "")
    );
  };

  const stored = getObjectiveState();
  if (stored) {
    applyState(stored);
  }

  options.forEach(option => {
    option.addEventListener("change", () => {
      setVisualSelected();
      const hasSelection = options.some(item => item.checked);
      submit.disabled = !hasSelection;

      saveObjectiveState(readState());
    });
  });

  submit.addEventListener("click", () => {
    const selected = options
      .filter(option => option.checked)
      .map(option => option.value);
    if (!selected.length) return;

    options.forEach(option => {
      option.disabled = true;
    });

    const isCorrect = selected.length === 1 && selected[0] === "A";

    feedback.hidden = false;
    feedbackMessage.textContent = isCorrect
      ? "Resposta correta! Excelente trabalho, siga para a proxima atividade."
      : "Tente novamente! Revise o conteudo e tente outra vez.";
    feedback.classList.toggle("is-success", isCorrect);

    submit.disabled = true;
    edit.disabled = false;

    saveObjectiveState(readState());
  });

  edit.addEventListener("click", () => {
    options.forEach(option => {
      option.disabled = false;
      option.checked = false;
    });

    setVisualSelected();
    feedback.hidden = true;
    feedbackMessage.textContent = "";
    feedback.classList.remove("is-success");
    submit.disabled = true;
    edit.disabled = true;

    saveObjectiveState(readState());
  });

  closeFeedback.addEventListener("click", () => {
    feedback.hidden = true;
    saveObjectiveState(readState());
  });
}

function setupFaq() {
  const faqItems = Array.from(document.querySelectorAll(".faq-list details"));
  if (!faqItems.length) return;

  const syncFaqItem = item => {
    item.classList.toggle("is-open", item.open);
  };

  faqItems.forEach(item => {
    const summary = item.querySelector("summary");
    if (!summary || summary.querySelector(".faq-arrow")) {
      syncFaqItem(item);
      return;
    }

    const arrow = document.createElement("span");
    arrow.className = "faq-arrow";

    const icon = document.createElement("img");
    icon.src = "assets/Container (3).png";
    icon.alt = "";
    icon.setAttribute("aria-hidden", "true");

    arrow.appendChild(icon);
    summary.appendChild(arrow);

    syncFaqItem(item);
  });

  faqItems.forEach(item => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        faqItems.forEach(other => {
          if (other !== item) other.open = false;
        });
      }

      faqItems.forEach(syncFaqItem);
    });
  });
}

function setupReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries, current) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        current.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach(element => observer.observe(element));
}

document.addEventListener("DOMContentLoaded", () => {
  createSlider();
  setupCards();
  setupAudioPlayer();
  setupDiscursiveActivity();
  setupObjectiveActivity();
  setupFaq();
  setupReveal();
});

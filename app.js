/* ============================================================
   PEPOCHI · APP INTERACTIVA
   - Navegación fluida (Bienvenida -> Explorador -> Ruleta -> Ganador)
   - Carrusel con flechas + swipe táctil 1:1 con rubber-banding
   - Ruleta editorial High-DPI con ticks de audio y háptica
   - Revelación de ganador con link directo a WhatsApp
============================================================ */

(function () {
  "use strict";

  const config = window.PEPOCHI_CONFIG || {};
  const restaurants = Array.isArray(window.PEPOCHI_RESTAURANTS)
    ? window.PEPOCHI_RESTAURANTS
    : [];

  const STORAGE_KEY = "pepochi_selected_ids_v1";
  const WHEEL_PALETTE = [
    "#7A2838", // Vino borgoña
    "#C46A4A", // Terracota cálido
    "#5E6B52", // Oliva editorial
    "#B67E52", // Ocre caramelo
    "#7D4B5E", // Ciruela suave
    "#9E4244", // Rojo ladrillo
    "#687882", // Pizarra cálida
    "#A68557", // Bronce dorado
    "#854836", // Sienas
    "#5C3A47", // Borgoña profundo
  ];

  // Estado de la aplicación
  const state = {
    currentScreen: "welcome",
    selectedIds: loadSavedSelection(),
    carouselIndexById: {},
    isSpinning: false,
    wheelRotation: 0, // radianes
    soundEnabled: true,
    winner: null,
    winnerPhotoIndex: 0,
  };

  // Referencias del DOM
  const els = {
    // Bienvenida
    screenWelcome: document.getElementById("screen-welcome"),
    welcomeEyebrow: document.getElementById("welcome-eyebrow"),
    recipientName: document.getElementById("recipient-name"),
    welcomeTitle: document.getElementById("welcome-title"),
    welcomeSubtitle: document.getElementById("welcome-subtitle"),
    welcomeCountHint: document.getElementById("welcome-count-hint"),
    btnStart: document.getElementById("btn-start"),

    // Explorador
    screenExplore: document.getElementById("screen-explore"),
    btnBackWelcome: document.getElementById("btn-back-welcome"),
    topbarSubtitle: document.getElementById("topbar-subtitle"),
    btnOpenPicks: document.getElementById("btn-open-picks"),
    topbarPicksCount: document.getElementById("topbar-picks-count"),
    restaurantList: document.getElementById("restaurant-list"),

    // Dock inferior
    bottomDockWrap: document.getElementById("bottom-dock-wrap"),
    btnDockSummary: document.getElementById("btn-dock-summary"),
    dockThumbs: document.getElementById("dock-thumbs"),
    dockCountLabel: document.getElementById("dock-count-label"),
    dockSubLabel: document.getElementById("dock-sub-label"),
    btnGoRoulette: document.getElementById("btn-go-roulette"),
    btnGoRouletteLabel: document.getElementById("btn-go-roulette-label"),

    // Ruleta
    screenRoulette: document.getElementById("screen-roulette"),
    btnBackExplore: document.getElementById("btn-back-explore"),
    rouletteCountMeta: document.getElementById("roulette-count-meta"),
    btnToggleSound: document.getElementById("btn-toggle-sound"),
    iconSoundOn: document.getElementById("icon-sound-on"),
    iconSoundOff: document.getElementById("icon-sound-off"),
    wheelPointer: document.getElementById("wheel-pointer"),
    wheelCanvas: document.getElementById("roulette-canvas"),
    btnWheelHub: document.getElementById("btn-wheel-hub"),
    rouletteTicker: document.getElementById("roulette-live-ticker"),
    rouletteChips: document.getElementById("roulette-chips"),
    btnSpin: document.getElementById("btn-spin"),

    // Sheet de elegidos
    sheetPicks: document.getElementById("sheet-picks"),
    btnClosePicks: document.getElementById("btn-close-picks"),
    sheetPicksList: document.getElementById("sheet-picks-list"),
    btnClearPicks: document.getElementById("btn-clear-picks"),
    btnSheetGoRoulette: document.getElementById("btn-sheet-go-roulette"),

    // Modal ganador
    modalWinner: document.getElementById("modal-winner"),
    confettiCanvas: document.getElementById("confetti-canvas"),
    winnerPhoto: document.getElementById("winner-photo"),
    winnerPhotoNav: document.getElementById("winner-photo-nav"),
    winnerPrevPhoto: document.getElementById("winner-prev-photo"),
    winnerNextPhoto: document.getElementById("winner-next-photo"),
    winnerPhotoCounter: document.getElementById("winner-photo-counter"),
    winnerMeta: document.getElementById("winner-meta"),
    winnerName: document.getElementById("winner-name"),
    winnerDesc: document.getElementById("winner-desc"),
    winnerHighlight: document.getElementById("winner-highlight"),
    btnWhatsapp: document.getElementById("btn-whatsapp"),
    btnSpinAgain: document.getElementById("btn-spin-again"),
    btnChangePicks: document.getElementById("btn-change-picks"),
  };

  // ============================================================
  // AUDIO SINTETIZADO SUTIL (Web Audio API, sin archivos mp3)
  // ============================================================
  let audioCtx = null;

  function ensureAudioContext() {
    if (!state.soundEnabled) return null;
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTickSound(intensity = 1) {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640 + intensity * 180, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.032);

      gain.gain.setValueAtTime(0.065 * intensity, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // Ignorar si el navegador bloquea audio
    }
  }

  function playWinChime() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // Do5, Mi5, Sol5, Do6
      notes.forEach((freq, idx) => {
        const now = ctx.currentTime + idx * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.68);
      });
    } catch {
      // Ignorar errores de audio
    }
  }

  function triggerHaptic(pattern) {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Algunos navegadores bloquean vibrate
      }
    }
  }

  // ============================================================
  // PERSISTENCIA EN SESIÓN
  // ============================================================
  function loadSavedSelection() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const validIds = new Set(restaurants.map((r) => r.id));
      return parsed.filter((id) => validIds.has(id));
    } catch {
      return [];
    }
  }

  function saveSelection() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state.selectedIds));
    } catch {
      // Ignorar en modo privado estricto
    }
  }

  function getSelectedRestaurants() {
    return state.selectedIds
      .map((id) => restaurants.find((r) => r.id === id))
      .filter(Boolean);
  }

  // ============================================================
  // INICIALIZACIÓN DE TEXTOS DESDE CONFIG
  // ============================================================
  function applyConfig() {
    if (config.welcomeEyebrow) els.welcomeEyebrow.textContent = config.welcomeEyebrow;
    if (config.recipientName) els.recipientName.textContent = config.recipientName;
    if (config.welcomeTitle) els.welcomeTitle.textContent = config.welcomeTitle;
    if (config.welcomeSubtitle) els.welcomeSubtitle.textContent = config.welcomeSubtitle;

    const total = restaurants.length;
    els.welcomeCountHint.textContent = `${total} ${
      total === 1 ? "lugar curado" : "lugares curados"
    } para esta noche`;
    els.topbarSubtitle.textContent = `${total} ${
      total === 1 ? "propuesta" : "propuestas"
    }`;
  }

  // ============================================================
  // NAVEGACIÓN ENTRE PANTALLAS
  // ============================================================
  function switchScreen(targetName) {
    if (state.isSpinning) return;

    const map = {
      welcome: els.screenWelcome,
      explore: els.screenExplore,
      roulette: els.screenRoulette,
    };

    Object.entries(map).forEach(([name, section]) => {
      if (name === targetName) {
        section.hidden = false;
        // Forzar reflow para disparar transición CSS suave
        void section.offsetWidth;
        section.classList.add("is-active");
      } else {
        section.classList.remove("is-active");
        section.hidden = true;
      }
    });

    state.currentScreen = targetName;
    if (els.bottomDockWrap) {
      els.bottomDockWrap.hidden = targetName !== "explore";
    }
    window.scrollTo({ top: 0, behavior: "instant" });

    if (targetName === "roulette") {
      prepareRouletteScreen();
    }
  }

  // ============================================================
  // RENDERIZADO DEL EXPLORADOR DE RESTAURANTES
  // ============================================================
  function renderRestaurants() {
    els.restaurantList.innerHTML = "";
    const fragment = document.createDocumentFragment();

    restaurants.forEach((place, idx) => {
      state.carouselIndexById[place.id] = 0;
      const isSelected = state.selectedIds.includes(place.id);
      const photos = Array.isArray(place.photos) && place.photos.length > 0
        ? place.photos
        : [{ url: "", caption: place.name }];

      const card = document.createElement("article");
      card.className = `restaurant-card reveal-pending${isSelected ? " is-selected" : ""}`;
      card.dataset.id = place.id;
      card.setAttribute("role", "listitem");

      const indexLabel = String(idx + 1).padStart(2, "0");
      const hasMultiplePhotos = photos.length > 1;

      card.innerHTML = `
        <div class="card-media" data-carousel-id="${place.id}">
          <div class="carousel-track">
            ${photos
              .map(
                (photo, pIdx) => `
              <div class="carousel-slide">
                <img
                  class="carousel-img"
                  src="${escapeHtml(photo.url)}"
                  alt="${escapeHtml(place.name)} — ${escapeHtml(photo.caption || `Foto ${pIdx + 1}`)}"
                  loading="${idx < 2 && pIdx === 0 ? "eager" : "lazy"}"
                  decoding="async"
                />
              </div>
            `
              )
              .join("")}
          </div>

          <div class="carousel-scrim-top" aria-hidden="true"></div>
          <div class="carousel-scrim-bottom" aria-hidden="true"></div>

          <span class="card-index-badge">${indexLabel}</span>
          <span class="card-selected-badge" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M3 8.5 6.3 12 13 4.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            Elegido
          </span>

          ${
            hasMultiplePhotos
              ? `
            <button class="carousel-arrow carousel-arrow--prev" type="button" aria-label="Ver foto anterior de ${escapeHtml(place.name)}">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                <path d="M12.5 5 7.5 10l5 5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
            <button class="carousel-arrow carousel-arrow--next" type="button" aria-label="Ver foto siguiente de ${escapeHtml(place.name)}">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                <path d="M7.5 5 12.5 10l-5 5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          `
              : ""
          }

          <div class="carousel-footer">
            <p class="carousel-caption">${escapeHtml(photos[0].caption || "")}</p>
            ${
              hasMultiplePhotos
                ? `
              <div class="carousel-indicators">
                <span class="photo-badge">1 / ${photos.length}</span>
                <div class="carousel-dots" role="tablist" aria-label="Fotos de ${escapeHtml(place.name)}">
                  ${photos
                    .map(
                      (_, pIdx) => `
                    <button
                      class="carousel-dot${pIdx === 0 ? " is-active" : ""}"
                      type="button"
                      data-dot-index="${pIdx}"
                      aria-label="Ir a foto ${pIdx + 1}"
                    ></button>
                  `
                    )
                    .join("")}
                </div>
              </div>
            `
                : ""
            }
          </div>
        </div>

        <div class="card-body">
          <p class="card-meta">${escapeHtml(place.cuisine)} · ${escapeHtml(place.neighborhood)}${
        place.price ? ` · ${escapeHtml(place.price)}` : ""
      }</p>

          <div class="card-title-row">
            <h3 class="card-name">${escapeHtml(place.name)}</h3>
            ${place.vibe ? `<span class="card-vibe">${escapeHtml(place.vibe)}</span>` : ""}
          </div>

          <p class="card-desc">${escapeHtml(place.description)}</p>

          ${
            place.highlight
              ? `<p class="card-highlight"><strong>Imperdible:</strong> ${escapeHtml(place.highlight)}</p>`
              : ""
          }

          <button
            class="btn-select"
            type="button"
            data-toggle-id="${place.id}"
            aria-pressed="${isSelected ? "true" : "false"}"
          >
            ${getSelectButtonMarkup(isSelected)}
          </button>
        </div>
      `;

      setupCarousel(card, place, photos);
      setupSelectButton(card, place.id);
      fragment.appendChild(card);
    });

    els.restaurantList.appendChild(fragment);
    setupScrollReveal();
  }

  function getSelectButtonMarkup(isSelected) {
    if (isSelected) {
      return `
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M4.5 10.5 8.2 14.2 15.8 6.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span>En mi lista para la ruleta</span>
      `;
    }
    return `
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <path d="M10 16.5s-6.2-3.9-6.2-8.4A3.7 3.7 0 0 1 10 5.4a3.7 3.7 0 0 1 6.2 2.7c0 4.5-6.2 8.4-6.2 8.4Z" stroke-linejoin="round" />
      </svg>
      <span>Me tienta · Sumar</span>
    `;
  }

  // ============================================================
  // CARRUSEL DE FOTOS: FLECHAS + SWIPE 1:1 CON RUBBER-BANDING
  // ============================================================
  function setupCarousel(card, place, photos) {
    const media = card.querySelector(".card-media");
    const track = card.querySelector(".carousel-track");
    const captionEl = card.querySelector(".carousel-caption");
    const badgeEl = card.querySelector(".photo-badge");
    const dots = Array.from(card.querySelectorAll(".carousel-dot"));
    const prevBtn = card.querySelector(".carousel-arrow--prev");
    const nextBtn = card.querySelector(".carousel-arrow--next");

    if (photos.length <= 1) return;

    function goToSlide(newIndex, wrap = true) {
      let idx = newIndex;
      if (wrap) {
        idx = (newIndex + photos.length) % photos.length;
      } else {
        idx = Math.max(0, Math.min(photos.length - 1, newIndex));
      }

      state.carouselIndexById[place.id] = idx;
      track.classList.remove("is-dragging");
      track.style.transform = `translate3d(${-idx * 100}%, 0, 0)`;

      if (captionEl) captionEl.textContent = photos[idx].caption || "";
      if (badgeEl) badgeEl.textContent = `${idx + 1} / ${photos.length}`;
      dots.forEach((dot, dIdx) => dot.classList.toggle("is-active", dIdx === idx));
    }

    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerHaptic(6);
      goToSlide(state.carouselIndexById[place.id] - 1, true);
    });

    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerHaptic(6);
      goToSlide(state.carouselIndexById[place.id] + 1, true);
    });

    dots.forEach((dot) => {
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        const target = Number(dot.dataset.dotIndex);
        goToSlide(target, false);
      });
    });

    // Swipe horizontal 1:1 con umbral direccional (sin robar scroll vertical)
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let deltaX = 0;
    let gestureLock = null; // "horizontal" | "vertical" | null

    function rubberband(overshoot, dim) {
      const c = 0.45;
      return (overshoot * dim * c) / (dim + c * Math.abs(overshoot));
    }

    media.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      if (pointerId !== null) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startTime = performance.now();
      deltaX = 0;
      gestureLock = null;
    });

    media.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!gestureLock) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        gestureLock = Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
        if (gestureLock === "horizontal") {
          media.setPointerCapture(pointerId);
          track.classList.add("is-dragging");
        }
      }

      if (gestureLock !== "horizontal") return;

      const currentIdx = state.carouselIndexById[place.id];
      const width = media.clientWidth || 340;
      let effectiveDx = dx;

      // Rubber-banding suave en los extremos
      if ((currentIdx === 0 && dx > 0) || (currentIdx === photos.length - 1 && dx < 0)) {
        effectiveDx = rubberband(dx, width);
      }

      deltaX = dx;
      const basePx = -currentIdx * width;
      track.style.transform = `translate3d(${basePx + effectiveDx}px, 0, 0)`;
    });

    function finishDrag(e) {
      if (e.pointerId !== pointerId) return;
      const wasHorizontal = gestureLock === "horizontal";
      pointerId = null;
      gestureLock = null;

      if (!wasHorizontal) return;

      const currentIdx = state.carouselIndexById[place.id];
      const width = media.clientWidth || 340;
      const elapsed = Math.max(1, performance.now() - startTime);
      const velocity = Math.abs(deltaX) / elapsed; // px/ms

      if (Math.abs(deltaX) > width * 0.22 || velocity > 0.35) {
        if (deltaX < 0 && currentIdx < photos.length - 1) {
          goToSlide(currentIdx + 1, false);
        } else if (deltaX > 0 && currentIdx > 0) {
          goToSlide(currentIdx - 1, false);
        } else {
          goToSlide(currentIdx, false);
        }
      } else {
        goToSlide(currentIdx, false);
      }
    }

    media.addEventListener("pointerup", finishDrag);
    media.addEventListener("pointercancel", finishDrag);
  }

  function setupSelectButton(card, placeId) {
    const btn = card.querySelector(".btn-select");
    btn.addEventListener("click", () => {
      toggleSelection(placeId);
    });
  }

  function setupScrollReveal() {
    const cards = Array.from(document.querySelectorAll(".restaurant-card"));
    if (!("IntersectionObserver" in window)) {
      cards.forEach((c) => {
        c.classList.remove("reveal-pending");
        c.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-pending");
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.05 }
    );

    cards.forEach((c) => observer.observe(c));
  }

  // ============================================================
  // SELECCIÓN DE FAVORITOS Y DOCK INFERIOR
  // ============================================================
  function toggleSelection(placeId) {
    const idx = state.selectedIds.indexOf(placeId);
    const adding = idx === -1;
    if (adding) {
      state.selectedIds.push(placeId);
      triggerHaptic(12);
    } else {
      state.selectedIds.splice(idx, 1);
      triggerHaptic(6);
    }

    saveSelection();
    syncSelectionUI(adding);
  }

  function syncSelectionUI(pulseCounter = false) {
    const selected = getSelectedRestaurants();
    const count = selected.length;

    // 1. Actualizar tarjetas
    document.querySelectorAll(".restaurant-card").forEach((card) => {
      const id = card.dataset.id;
      const isSelected = state.selectedIds.includes(id);
      card.classList.toggle("is-selected", isSelected);
      const btn = card.querySelector(".btn-select");
      if (btn) {
        btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
        btn.innerHTML = getSelectButtonMarkup(isSelected);
      }
    });

    // 2. Actualizar píldora superior
    els.topbarPicksCount.textContent = String(count);
    els.btnOpenPicks.classList.toggle("has-picks", count > 0);
    if (pulseCounter) {
      els.btnOpenPicks.classList.add("is-bumping");
      setTimeout(() => els.btnOpenPicks.classList.remove("is-bumping"), 220);
    }

    // 3. Actualizar dock inferior
    els.dockThumbs.innerHTML = selected
      .slice(0, 3)
      .map((place) => {
        const thumbUrl = place.photos && place.photos[0] ? place.photos[0].url : "";
        return `<img class="dock-thumb" src="${escapeHtml(thumbUrl)}" alt="" />`;
      })
      .join("");

    if (count === 0) {
      els.dockCountLabel.textContent = "Ninguno elegido";
      els.dockSubLabel.textContent = "Elegí tus favoritos";
      els.btnGoRoulette.disabled = true;
      els.btnGoRouletteLabel.textContent = "Ruleta";
    } else if (count === 1) {
      els.dockCountLabel.textContent = "1 elegido";
      els.dockSubLabel.textContent = "Sumá otro o confirmá";
      els.btnGoRoulette.disabled = false;
      els.btnGoRouletteLabel.textContent = "Elegir este";
    } else {
      els.dockCountLabel.textContent = `${count} elegidos`;
      els.dockSubLabel.textContent = "Listos para girar";
      els.btnGoRoulette.disabled = false;
      els.btnGoRouletteLabel.textContent = `Ruleta (${count})`;
    }

    // 4. Si el sheet está abierto, actualizar su lista
    if (!els.sheetPicks.hidden) {
      renderPicksSheet();
    }
  }

  function handleProceedFromSelection() {
    const selected = getSelectedRestaurants();
    if (selected.length === 0) return;

    closePicksSheet();

    // Si eligió un único restaurante, confirmarlo directo en la tarjeta ganadora
    if (selected.length === 1) {
      openWinnerModal(selected[0], true);
      return;
    }

    switchScreen("roulette");
  }

  // ============================================================
  // BOTTOM SHEET DE MIS ELEGIDOS
  // ============================================================
  function openPicksSheet() {
    renderPicksSheet();
    els.sheetPicks.hidden = false;
    void els.sheetPicks.offsetWidth;
    els.sheetPicks.classList.add("is-open");
  }

  function closePicksSheet() {
    if (els.sheetPicks.hidden) return;
    els.sheetPicks.classList.remove("is-open");
    setTimeout(() => {
      if (!els.sheetPicks.classList.contains("is-open")) {
        els.sheetPicks.hidden = true;
      }
    }, 300);
  }

  function renderPicksSheet() {
    const selected = getSelectedRestaurants();
    els.btnClearPicks.disabled = selected.length === 0;
    els.btnSheetGoRoulette.disabled = selected.length === 0;
    els.btnSheetGoRoulette.textContent =
      selected.length === 1
        ? "Ir con este lugar"
        : selected.length > 1
        ? `Ir a la ruleta (${selected.length})`
        : "Ir a la ruleta";

    if (selected.length === 0) {
      els.sheetPicksList.innerHTML =
        '<p class="sheet-empty">Todavía no elegiste ningún lugar. Recorré las tarjetas y tocá “Me tienta” en los que quieras sumar.</p>';
      return;
    }

    els.sheetPicksList.innerHTML = selected
      .map((place) => {
        const thumb = place.photos && place.photos[0] ? place.photos[0].url : "";
        return `
          <div class="sheet-row">
            <img class="sheet-row-img" src="${escapeHtml(thumb)}" alt="${escapeHtml(place.name)}" />
            <div class="sheet-row-info">
              <strong>${escapeHtml(place.name)}</strong>
              <span>${escapeHtml(place.cuisine)} · ${escapeHtml(place.neighborhood)}</span>
            </div>
            <button class="sheet-remove-btn" type="button" data-remove-id="${place.id}" aria-label="Quitar ${escapeHtml(place.name)}">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <path d="m5.5 5.5 9 9m0-9-9 9" stroke-linecap="round" />
              </svg>
            </button>
          </div>
        `;
      })
      .join("");

    els.sheetPicksList.querySelectorAll("[data-remove-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleSelection(btn.dataset.removeId);
      });
    });
  }

  // ============================================================
  // RULETA CANVAS HIGH-DPI CON FÍSICA REALISTA
  // ============================================================
  function prepareRouletteScreen() {
    const selected = getSelectedRestaurants();
    els.rouletteCountMeta.textContent = `${selected.length} finalistas`;
    els.rouletteTicker.textContent = "Tocá girar para descubrir el lugar";

    els.rouletteChips.innerHTML = selected
      .map(
        (place, idx) => `
        <span class="roulette-chip">
          <span class="roulette-chip-dot" style="background:${WHEEL_PALETTE[idx % WHEEL_PALETTE.length]}"></span>
          <span>${escapeHtml(place.name)}</span>
        </span>
      `
      )
      .join("");

    drawWheel(selected, state.wheelRotation);
  }

  function drawWheel(items, rotationRad) {
    const canvas = els.wheelCanvas;
    if (!canvas || items.length === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const displaySize = canvas.clientWidth || 318;
    const pixelSize = Math.round(displaySize * dpr);

    if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
      canvas.width = pixelSize;
      canvas.height = pixelSize;
    }

    const ctx = canvas.getContext("2d");
    const cx = pixelSize / 2;
    const cy = pixelSize / 2;
    const radius = pixelSize / 2 - 4 * dpr;
    const count = items.length;
    const arc = (Math.PI * 2) / count;

    ctx.clearRect(0, 0, pixelSize, pixelSize);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotationRad);

    for (let i = 0; i < count; i++) {
      // El índice 0 arranca centrado hacia arriba (-PI/2 - arc/2)
      const startAngle = i * arc - Math.PI / 2 - arc / 2;
      const endAngle = startAngle + arc;
      const fillColor = WHEEL_PALETTE[i % WHEEL_PALETTE.length];

      // Porción
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();

      // Separador dorado fino
      ctx.strokeStyle = "rgba(255, 248, 236, 0.55)";
      ctx.lineWidth = 1.6 * dpr;
      ctx.stroke();

      // Etiqueta radial del restaurante
      ctx.save();
      ctx.rotate(startAngle + arc / 2);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#FFFBF5";

      const fontSize = Math.max(11.5, Math.min(14.5, 16 - count * 0.5)) * dpr;
      ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;

      const outerPad = 18 * dpr;
      const hubClearance = 48 * dpr;
      const maxLabelWidth = Math.max(40 * dpr, radius - outerPad - hubClearance);
      const label = truncateLabel(items[i].name, count > 6 ? 13 : 16);
      ctx.shadowColor = "rgba(24, 12, 8, 0.35)";
      ctx.shadowBlur = 4 * dpr;
      ctx.fillText(label, radius - outerPad, 0, maxLabelWidth);
      ctx.restore();
    }

    // Aro interior decorativo
    ctx.beginPath();
    ctx.arc(0, 0, radius - 2 * dpr, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 248, 236, 0.35)";
    ctx.lineWidth = 2 * dpr;
    ctx.stroke();

    // Pines metálicos alrededor del borde
    for (let i = 0; i < count; i++) {
      const pinAngle = i * arc - Math.PI / 2 - arc / 2;
      const px = Math.cos(pinAngle) * (radius - 7 * dpr);
      const py = Math.sin(pinAngle) * (radius - 7 * dpr);
      ctx.beginPath();
      ctx.arc(px, py, 3.2 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = "#F5DFB5";
      ctx.fill();
      ctx.strokeStyle = "rgba(70, 42, 20, 0.45)";
      ctx.lineWidth = 1 * dpr;
      ctx.stroke();
    }

    ctx.restore();
  }

  function truncateLabel(text, maxLen) {
    if (text.length <= maxLen) return text;
    return `${text.slice(0, maxLen - 1).trim()}…`;
  }

  function getActiveSegmentIndex(rotationRad, count) {
    const arc = (Math.PI * 2) / count;
    // Ángulo bajo el puntero superior (-PI/2) en coordenadas de la rueda
    const normalized = ((-rotationRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(((normalized + arc / 2) % (Math.PI * 2)) / arc) % count;
  }

  function spinRoulette() {
    const selected = getSelectedRestaurants();
    if (state.isSpinning || selected.length < 2) return;

    ensureAudioContext();
    state.isSpinning = true;
    els.btnSpin.disabled = true;
    els.btnWheelHub.disabled = true;
    els.btnBackExplore.disabled = true;

    const count = selected.length;
    const arc = (Math.PI * 2) / count;

    // Selección uniforme y justa del ganador
    const winnerIndex = Math.floor(Math.random() * count);
    const winnerPlace = selected[winnerIndex];

    // Pequeño offset aleatorio dentro del segmento (para que no caiga siempre exacto al centro)
    const randomOffsetWithinWedge = (Math.random() - 0.5) * arc * 0.58;

    // Queremos que al final: (-targetRotation) mod 2PI === winnerIndex * arc + randomOffset
    const desiredFinalMod =
      ((-(winnerIndex * arc + randomOffsetWithinWedge) % (Math.PI * 2)) + Math.PI * 2) %
      (Math.PI * 2);
    const currentMod =
      ((state.wheelRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let deltaToTarget = desiredFinalMod - currentMod;
    if (deltaToTarget <= 0) deltaToTarget += Math.PI * 2;

    const extraTurns = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
    const startRotation = state.wheelRotation;
    const totalDelta = extraTurns + deltaToTarget;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion ? 700 : 4900;
    const startTime = performance.now();

    let lastSegment = getActiveSegmentIndex(startRotation, count);
    let pointerTimeout = null;

    function tickPointer(speedRatio) {
      els.wheelPointer.classList.add("is-ticking");
      clearTimeout(pointerTimeout);
      pointerTimeout = setTimeout(() => {
        els.wheelPointer.classList.remove("is-ticking");
      }, 70);

      playTickSound(0.45 + speedRatio * 0.55);
      triggerHaptic(7);
    }

    function frame(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Curva de desaceleración realista y suspensiva
      const eased = 1 - Math.pow(1 - t, 4.15);
      const currentRotation = startRotation + totalDelta * eased;

      state.wheelRotation = currentRotation;
      drawWheel(selected, currentRotation);

      const segIdx = getActiveSegmentIndex(currentRotation, count);
      if (segIdx !== lastSegment) {
        lastSegment = segIdx;
        els.rouletteTicker.textContent = selected[segIdx].name;
        if (!prefersReducedMotion) {
          tickPointer(1 - t);
        }
      }

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        // Fin del giro
        state.wheelRotation = startRotation + totalDelta;
        drawWheel(selected, state.wheelRotation);
        els.rouletteTicker.textContent = `✦ ${winnerPlace.name} ✦`;

        setTimeout(() => {
          state.isSpinning = false;
          els.btnSpin.disabled = false;
          els.btnWheelHub.disabled = false;
          els.btnBackExplore.disabled = false;
          openWinnerModal(winnerPlace, false);
        }, 420);
      }
    }

    requestAnimationFrame(frame);
  }

  // ============================================================
  // MODAL DE REVELACIÓN DEL GANADOR + WHATSAPP + CONFETI SUTIL
  // ============================================================
  function openWinnerModal(place, isDirectPick) {
    state.winner = place;
    state.winnerPhotoIndex = 0;

    const photos = place.photos && place.photos.length > 0 ? place.photos : [{ url: "" }];
    updateWinnerPhoto();
    els.winnerPhotoNav.hidden = photos.length <= 1;

    els.winnerMeta.textContent = `${place.cuisine} · ${place.neighborhood}${
      place.price ? ` · ${place.price}` : ""
    }`;
    els.winnerName.textContent = place.name;
    els.winnerDesc.textContent = place.description;

    if (place.highlight) {
      els.winnerHighlight.hidden = false;
      els.winnerHighlight.innerHTML = `<strong>Imperdible:</strong> ${escapeHtml(place.highlight)}`;
    } else {
      els.winnerHighlight.hidden = true;
    }

    // Si vino directo de 1 solo elegido, ajustar el botón secundario
    const hasMultipleSelected = state.selectedIds.length > 1;
    els.btnSpinAgain.hidden = isDirectPick || !hasMultipleSelected;
    els.btnSpinAgain.parentElement.style.gridTemplateColumns =
      els.btnSpinAgain.hidden ? "1fr" : "1fr 1fr";

    // Construir link de WhatsApp
    const template =
      config.whatsappMessage ||
      "¡Ya giré la ruleta! ✨ Salió *{nombre}* ({barrio}). ¡Vamos a comer acá! 🍷🍽️";
    const text = template
      .replace(/\{nombre\}/gi, place.name)
      .replace(/\{barrio\}/gi, place.neighborhood || "");

    const cleanPhone = String(config.whatsappPhone || "").replace(/[^\d]/g, "");
    const baseWa = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=`
      : "https://wa.me/?text=";
    els.btnWhatsapp.href = `${baseWa}${encodeURIComponent(text)}`;

    els.modalWinner.hidden = false;
    void els.modalWinner.offsetWidth;
    els.modalWinner.classList.add("is-open");

    playWinChime();
    triggerHaptic([18, 45, 28]);
    launchEditorialConfetti();
  }

  function updateWinnerPhoto() {
    if (!state.winner) return;
    const photos = state.winner.photos || [];
    if (photos.length === 0) return;

    const current = photos[state.winnerPhotoIndex];
    els.winnerPhoto.src = current.url;
    els.winnerPhoto.alt = `${state.winner.name} — ${current.caption || ""}`;
    els.winnerPhotoCounter.textContent = `${state.winnerPhotoIndex + 1} / ${photos.length}`;
  }

  function closeWinnerModal() {
    if (els.modalWinner.hidden) return;
    els.modalWinner.classList.remove("is-open");
    setTimeout(() => {
      if (!els.modalWinner.classList.contains("is-open")) {
        els.modalWinner.hidden = true;
      }
    }, 260);
  }

  function launchEditorialConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = els.confettiCanvas;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;

    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const colors = ["#7A2838", "#C46A4A", "#D4AE6E", "#FAF6F0", "#E8C9A0"];
    const particles = Array.from({ length: 48 }, () => ({
      x: w * 0.5 + (Math.random() - 0.5) * 90,
      y: h * 0.35 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 7.5,
      vy: -Math.random() * 7.5 - 2.5,
      size: 5 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
    }));

    const start = performance.now();
    function step(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, w, h);

      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.17;
        p.vx *= 0.99;
        p.rot += p.vRot;
        if (elapsed > 1500) {
          p.alpha = Math.max(0, p.alpha - 0.025);
        }

        if (p.alpha > 0.01 && p.y < h + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
          ctx.restore();
        }
      });

      if (alive && elapsed < 3200 && !els.modalWinner.hidden) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    }

    requestAnimationFrame(step);
  }

  // ============================================================
  // EVENTOS GLOBALES
  // ============================================================
  function bindEvents() {
    els.btnStart.addEventListener("click", () => {
      triggerHaptic(10);
      switchScreen("explore");
    });

    els.btnBackWelcome.addEventListener("click", () => {
      switchScreen("welcome");
    });

    els.btnOpenPicks.addEventListener("click", openPicksSheet);
    els.btnDockSummary.addEventListener("click", openPicksSheet);
    els.btnClosePicks.addEventListener("click", closePicksSheet);

    els.sheetPicks.addEventListener("click", (e) => {
      if (e.target === els.sheetPicks) closePicksSheet();
    });

    els.btnClearPicks.addEventListener("click", () => {
      state.selectedIds = [];
      saveSelection();
      syncSelectionUI(false);
    });

    els.btnGoRoulette.addEventListener("click", handleProceedFromSelection);
    els.btnSheetGoRoulette.addEventListener("click", handleProceedFromSelection);

    els.btnBackExplore.addEventListener("click", () => {
      switchScreen("explore");
    });

    els.btnToggleSound.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      els.btnToggleSound.setAttribute("aria-pressed", String(!state.soundEnabled));
      els.btnToggleSound.setAttribute(
        "aria-label",
        state.soundEnabled ? "Silenciar sonido" : "Activar sonido"
      );
      els.iconSoundOn.hidden = !state.soundEnabled;
      els.iconSoundOff.hidden = state.soundEnabled;
    });

    els.btnSpin.addEventListener("click", spinRoulette);
    els.btnWheelHub.addEventListener("click", spinRoulette);

    els.winnerPrevPhoto.addEventListener("click", () => {
      if (!state.winner || !state.winner.photos) return;
      const len = state.winner.photos.length;
      state.winnerPhotoIndex = (state.winnerPhotoIndex - 1 + len) % len;
      updateWinnerPhoto();
    });

    els.winnerNextPhoto.addEventListener("click", () => {
      if (!state.winner || !state.winner.photos) return;
      const len = state.winner.photos.length;
      state.winnerPhotoIndex = (state.winnerPhotoIndex + 1) % len;
      updateWinnerPhoto();
    });

    els.btnSpinAgain.addEventListener("click", () => {
      closeWinnerModal();
      setTimeout(() => {
        if (state.currentScreen !== "roulette") {
          switchScreen("roulette");
        }
        spinRoulette();
      }, 280);
    });

    els.btnChangePicks.addEventListener("click", () => {
      closeWinnerModal();
      switchScreen("explore");
    });

    els.modalWinner.addEventListener("click", (e) => {
      if (e.target === els.modalWinner) {
        closeWinnerModal();
      }
    });

    // Cerrar overlays con Escape (desktop)
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closePicksSheet();
        closeWinnerModal();
      }
    });

    // Redibujar ruleta si cambia tamaño de ventana / orientación
    window.addEventListener("resize", () => {
      if (state.currentScreen === "roulette") {
        drawWheel(getSelectedRestaurants(), state.wheelRotation);
      }
    });
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Arranque
  applyConfig();
  renderRestaurants();
  syncSelectionUI(false);
  bindEvents();
})();

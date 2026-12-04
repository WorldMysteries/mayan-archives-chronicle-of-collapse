/**
 * Интерактивная прокручиваемая таймлайна и всплывающие окна (досье событий).
 * Исключительно чистый Vanilla JS без сторонних библиотек.
 */
(function () {
  const { TIMELINE_EVENTS } = window.MAYA_ARCHIVE;
  const { el, createResilientMedia, ModalController } = window.MAYA_UI;

  let activeCategory = "all";
  let filteredEvents = TIMELINE_EVENTS.slice();
  let currentModalIndex = 0;

  const trackEl = document.getElementById("timeline-track");
  const axisBarEl = document.getElementById("timeline-axis-bar");
  const progressFillEl = document.getElementById("timeline-progress-fill");
  const counterEl = document.getElementById("timeline-counter");
  const prevBtn = document.getElementById("timeline-prev-btn");
  const nextBtn = document.getElementById("timeline-next-btn");
  const filterTabs = document.querySelectorAll("[data-filter-cat]");
  const heroOpenFirstBtn = document.getElementById("hero-open-dossier-btn");
  const headerCtaBtn = document.getElementById("header-open-dossier-btn");

  const modal = ModalController("event-modal-backdrop");
  const modalMetaEl = document.getElementById("modal-header-meta");
  const modalBodyEl = document.getElementById("modal-body-content");
  const modalPrevBtn = document.getElementById("modal-prev-event");
  const modalNextBtn = document.getElementById("modal-next-event");

  if (!trackEl || !modal) return;

  function renderAxisJumpBar() {
    if (!axisBarEl) return;
    axisBarEl.innerHTML = "";
    filteredEvents.forEach(function (ev, idx) {
      const btn = el("button", "axis-jump-btn tabular-nums", ev.yearLabel);
      btn.type = "button";
      btn.dataset.index = String(idx);
      if (idx === 0) btn.classList.add("is-current");
      btn.addEventListener("click", function () {
        scrollToCardIndex(idx);
      });
      axisBarEl.appendChild(btn);
    });
  }

  function renderTimelineCards() {
    trackEl.innerHTML = "";

    if (filteredEvents.length === 0) {
      const empty = el("div", "empty-state");
      empty.textContent = "В выбранной категории нет событий.";
      trackEl.appendChild(empty);
      updateScrollUI();
      return;
    }

    filteredEvents.forEach(function (ev, idx) {
      const card = el("article", "event-card");
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", "Открыть досье: " + ev.yearLabel + " — " + ev.title);

      const mediaBox = el("div", "event-card-media");
      mediaBox.appendChild(
        createResilientMedia(ev.image, ev.caption, ev.glyphCode, ev.site)
      );
      card.appendChild(mediaBox);

      const body = el("div", "event-card-body");

      const metaLine = el("div", "card-meta-line");
      metaLine.appendChild(el("span", "card-year-mono tabular-nums", ev.yearLabel));
      metaLine.appendChild(el("span", "", "·"));
      metaLine.appendChild(el("span", "", ev.categoryLabel));
      body.appendChild(metaLine);

      body.appendChild(el("h3", "event-card-title", ev.title));
      body.appendChild(el("p", "event-card-summary", ev.summary));

      const footer = el("div", "event-card-footer");
      footer.appendChild(el("span", "event-longcount tabular-nums", ev.longCount));

      const openBtn = el("button", "card-open-btn", "Открыть досье →");
      openBtn.type = "button";
      openBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        openEventModal(idx);
      });
      footer.appendChild(openBtn);

      body.appendChild(footer);
      card.appendChild(body);

      card.addEventListener("click", function () {
        openEventModal(idx);
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openEventModal(idx);
        }
      });

      trackEl.appendChild(card);
    });

    trackEl.scrollTo({ left: 0, behavior: "auto" });
    renderAxisJumpBar();
    updateScrollUI();
  }

  function scrollToCardIndex(index) {
    const cards = trackEl.querySelectorAll(".event-card");
    const target = cards[index];
    if (!target) return;
    trackEl.scrollTo({
      left: Math.max(0, target.offsetLeft - 8),
      behavior: "smooth"
    });
  }

  function updateScrollUI() {
    const maxScroll = trackEl.scrollWidth - trackEl.clientWidth;
    const currentScroll = trackEl.scrollLeft;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, currentScroll / maxScroll)) : 1;

    if (progressFillEl) {
      progressFillEl.style.width = Math.round(ratio * 100) + "%";
    }

    if (prevBtn) prevBtn.disabled = currentScroll <= 4;
    if (nextBtn) nextBtn.disabled = maxScroll <= 4 || currentScroll >= maxScroll - 4;

    const cards = Array.from(trackEl.querySelectorAll(".event-card"));
    let activeIdx = 0;
    if (cards.length > 0) {
      let bestDist = Infinity;
      cards.forEach(function (card, i) {
        const dist = Math.abs(card.offsetLeft - currentScroll);
        if (dist < bestDist) {
          bestDist = dist;
          activeIdx = i;
        }
      });
    }

    if (counterEl) {
      counterEl.textContent = filteredEvents.length
        ? (activeIdx + 1) + " / " + filteredEvents.length
        : "0 / 0";
    }

    if (axisBarEl) {
      const jumpBtns = axisBarEl.querySelectorAll(".axis-jump-btn");
      jumpBtns.forEach(function (btn, i) {
        btn.classList.toggle("is-current", i === activeIdx);
      });
    }
  }

  function populateModal(index) {
    currentModalIndex = index;
    const ev = filteredEvents[index];
    if (!ev) return;

    modalMetaEl.textContent = ev.yearLabel + " · Длинный счёт " + ev.longCount + " · " + ev.era;
    modalBodyEl.innerHTML = "";

    const figure = el("figure", "modal-figure");
    const frame = el("div", "modal-figure-frame");
    frame.appendChild(createResilientMedia(ev.image, ev.caption, ev.glyphCode, ev.site));
    figure.appendChild(frame);
    figure.appendChild(el("figcaption", "", ev.caption));
    modalBodyEl.appendChild(figure);

    modalBodyEl.appendChild(el("h2", "modal-title", ev.title));
    modalBodyEl.appendChild(el("p", "modal-narrative", ev.narrative));

    const grid = el("div", "modal-dossier-grid");

    const fields = [
      { label: "Ключевой памятник", value: ev.site },
      { label: "Категория кризиса", value: ev.categoryLabel },
      { label: "Археологическое свидетельство", value: ev.evidence },
      { label: "Механизм влияния на крах", value: ev.mechanism }
    ];

    fields.forEach(function (item) {
      const box = el("div", "dossier-field");
      box.appendChild(el("p", "dossier-field-label", item.label));
      box.appendChild(el("p", "dossier-field-val", item.value));
      grid.appendChild(box);
    });

    modalBodyEl.appendChild(grid);

    const srcNote = el("p", "section-subcopy");
    srcNote.textContent = "Научные источники: " + ev.source;
    modalBodyEl.appendChild(srcNote);

    if (modalPrevBtn) modalPrevBtn.disabled = index <= 0;
    if (modalNextBtn) modalNextBtn.disabled = index >= filteredEvents.length - 1;
  }

  function openEventModal(index) {
    populateModal(index);
    modal.open();
  }

  // Фильтрация событий
  filterTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activeCategory = tab.dataset.filterCat || "all";
      filterTabs.forEach(function (t) {
        t.classList.toggle("is-active", t === tab);
      });
      filteredEvents =
        activeCategory === "all"
          ? TIMELINE_EVENTS.slice()
          : TIMELINE_EVENTS.filter(function (ev) {
              return ev.category === activeCategory;
            });
      renderTimelineCards();
    });
  });

  // Кнопки горизонтальной прокрутки
  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      trackEl.scrollBy({ left: -392, behavior: "smooth" });
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      trackEl.scrollBy({ left: 392, behavior: "smooth" });
    });
  }

  // Кнопки переключения событий внутри модального окна
  if (modalPrevBtn) {
    modalPrevBtn.addEventListener("click", function () {
      if (currentModalIndex > 0) {
        populateModal(currentModalIndex - 1);
      }
    });
  }
  if (modalNextBtn) {
    modalNextBtn.addEventListener("click", function () {
      if (currentModalIndex < filteredEvents.length - 1) {
        populateModal(currentModalIndex + 1);
      }
    });
  }

  // Быстрый вызов ключевого досье (первая мегазасуха 820 г.) с кнопки в шапке / hero
  function openKeyCollapseDossier() {
    const droughtIdx = filteredEvents.findIndex(function (ev) {
      return ev.id === "first-megadrought-820";
    });
    if (droughtIdx >= 0) {
      openEventModal(droughtIdx);
    } else if (filteredEvents.length > 0) {
      openEventModal(0);
    }
  }

  if (heroOpenFirstBtn) {
    heroOpenFirstBtn.addEventListener("click", openKeyCollapseDossier);
  }
  if (headerCtaBtn) {
    headerCtaBtn.addEventListener("click", openKeyCollapseDossier);
  }

  // Прокрутка перетаскиванием мышью (Drag-to-scroll)
  let isDown = false;
  let startX = 0;
  let scrollLeftStart = 0;
  let movedDistance = 0;

  trackEl.addEventListener("mousedown", function (e) {
    if (e.target.closest("button")) return;
    isDown = true;
    movedDistance = 0;
    startX = e.pageX - trackEl.offsetLeft;
    scrollLeftStart = trackEl.scrollLeft;
    trackEl.classList.add("is-dragging");
  });

  window.addEventListener("mouseup", function () {
    if (!isDown) return;
    isDown = false;
    trackEl.classList.remove("is-dragging");
  });

  trackEl.addEventListener("mousemove", function (e) {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - trackEl.offsetLeft;
    const walk = x - startX;
    movedDistance = Math.abs(walk);
    trackEl.scrollLeft = scrollLeftStart - walk * 1.2;
  });

  // Предотвращаем случайный клик по карточке после протяжки мышью
  trackEl.addEventListener(
    "click",
    function (e) {
      if (movedDistance > 8) {
        e.stopPropagation();
        movedDistance = 0;
      }
    },
    true
  );

  // Горизонтальная прокрутка колесом мыши с сохранением вертикального скролла на границах
  trackEl.addEventListener(
    "wheel",
    function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const atStart = trackEl.scrollLeft <= 0 && e.deltaY < 0;
        const atEnd =
          trackEl.scrollLeft + trackEl.clientWidth >= trackEl.scrollWidth - 2 &&
          e.deltaY > 0;
        if (!atStart && !atEnd) {
          e.preventDefault();
          trackEl.scrollLeft += e.deltaY;
        }
      }
    },
    { passive: false }
  );

  trackEl.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI);

  renderTimelineCards();
})();

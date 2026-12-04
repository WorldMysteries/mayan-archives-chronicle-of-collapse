/**
 * Динамическое отображение карточек гипотез, интерактивного симулятора
 * каскадного эффекта и всплывающего окна деталей на theories.html.
 */
(function () {
  const { THEORIES } = window.MAYA_ARCHIVE;
  const { el, ModalController } = window.MAYA_UI;

  const gridEl = document.getElementById("theories-grid");
  const filterBtns = document.querySelectorAll("[data-theory-filter]");
  const cascadeListEl = document.getElementById("cascade-factor-list");
  const cascadeSeverityEl = document.getElementById("cascade-severity");
  const cascadeDescEl = document.getElementById("cascade-description");

  const modal = ModalController("theory-modal-backdrop");
  const modalMetaEl = document.getElementById("theory-modal-meta");
  const modalBodyEl = document.getElementById("theory-modal-body");

  if (!gridEl) return;

  let activeFilter = "all";
  const selectedFactors = new Set(["megadrought", "warfare"]);

  function renderTheories() {
    gridEl.innerHTML = "";
    const list =
      activeFilter === "all"
        ? THEORIES
        : THEORIES.filter(function (t) {
            return t.category === activeFilter;
          });

    list.forEach(function (theory) {
      const card = el("article", "dossier-card");

      const meta = el("div", "card-meta-line");
      meta.appendChild(el("span", "kicker-accent", theory.categoryLabel));
      meta.appendChild(el("span", "", "·"));
      meta.appendChild(el("span", "tabular-nums", theory.weightLabel));
      card.appendChild(meta);

      card.appendChild(el("h3", "dossier-card-title", theory.title));
      card.appendChild(el("p", "dossier-card-text", theory.lead));

      const meter = el("div", "evidence-meter");
      const meterHead = el("div", "evidence-meter-head");
      meterHead.appendChild(el("span", "", "Уровень доказательности в археологии"));
      meterHead.appendChild(el("span", "tabular-nums", theory.weight + "%"));
      meter.appendChild(meterHead);

      const track = el("div", "evidence-meter-track");
      const fill = el("div", "evidence-meter-fill");
      fill.style.width = theory.weight + "%";
      track.appendChild(fill);
      meter.appendChild(track);
      card.appendChild(meter);

      const footer = el("div", "event-card-footer");
      footer.appendChild(el("span", "event-longcount", theory.researchers));

      const btn = el("button", "card-open-btn", "Доказательства и критика →");
      btn.type = "button";
      btn.addEventListener("click", function () {
        openTheoryModal(theory);
      });
      footer.appendChild(btn);

      card.appendChild(footer);
      gridEl.appendChild(card);
    });
  }

  function openTheoryModal(theory) {
    if (!modal) return;
    modalMetaEl.textContent = theory.categoryLabel + " · " + theory.weightLabel;
    modalBodyEl.innerHTML = "";

    modalBodyEl.appendChild(el("h2", "modal-title", theory.title));
    modalBodyEl.appendChild(el("p", "modal-narrative", theory.lead));

    const grid = el("div", "modal-dossier-grid");
    [
      { label: "Физические и архивные доказательства", value: theory.evidence },
      { label: "Контраргументы и ограничения", value: theory.counter },
      { label: "Ключевые исследователи", value: theory.researchers },
      { label: "Вклад в системный коллапс", value: theory.weightLabel }
    ].forEach(function (row) {
      const box = el("div", "dossier-field");
      box.appendChild(el("p", "dossier-field-label", row.label));
      box.appendChild(el("p", "dossier-field-val", row.value));
      grid.appendChild(box);
    });

    modalBodyEl.appendChild(grid);
    modal.open();
  }

  function renderCascadeModel() {
    if (!cascadeListEl) return;
    cascadeListEl.innerHTML = "";

    const factorChoices = THEORIES.slice(0, 4);
    factorChoices.forEach(function (factor) {
      const isSelected = selectedFactors.has(factor.id);
      const btn = el(
        "button",
        "factor-toggle-btn" + (isSelected ? " is-selected" : "")
      );
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(isSelected));

      const left = el("div", "");
      left.appendChild(el("span", "factor-toggle-title", factor.title));
      left.appendChild(el("span", "factor-toggle-sub", factor.categoryLabel));

      const right = el(
        "span",
        "factor-state-label",
        isSelected ? "Активен" : "Выключен"
      );

      btn.appendChild(left);
      btn.appendChild(right);

      btn.addEventListener("click", function () {
        if (selectedFactors.has(factor.id)) {
          selectedFactors.delete(factor.id);
        } else {
          selectedFactors.add(factor.id);
        }
        renderCascadeModel();
      });

      cascadeListEl.appendChild(btn);
    });

    updateCascadeDiagnosis();
  }

  function updateCascadeDiagnosis() {
    if (!cascadeSeverityEl || !cascadeDescEl) return;
    const count = selectedFactors.size;
    const hasDrought = selectedFactors.has("megadrought");
    const hasWar = selectedFactors.has("warfare");
    const hasDeforest = selectedFactors.has("deforestation");
    const hasLegit = selectedFactors.has("legitimacy");

    if (count === 0) {
      cascadeSeverityEl.textContent = "Факторы не выбраны";
      cascadeDescEl.textContent =
        "Включите один или несколько факторов слева, чтобы увидеть, как они взаимодействовали в VIII–IX веках.";
    } else if (count === 1) {
      cascadeSeverityEl.textContent = "Локальный кризис (высокая выживаемость)";
      cascadeDescEl.textContent =
        "Одиночный стресс — будь то засуха или локальная война — города майя переживали на протяжении классики (например, в VI веке), восстанавливаясь за 1–2 поколения.";
    } else if (hasDrought && hasWar && hasDeforest && hasLegit) {
      cascadeSeverityEl.textContent = "Полный каскадный коллапс (80–90% оттока)";
      cascadeDescEl.textContent =
        "Именно сочетание всех четырёх факторов объясняет масштаб IX века: обезлесение усилило засуху, голод спровоцировал тотальные войны за поля и воду, а бессилие царей перед голодом разрушило государство изнутри.";
    } else if (hasDrought && (hasWar || hasLegit)) {
      cascadeSeverityEl.textContent = "Системный перелом (острый кризис)";
      cascadeDescEl.textContent =
        "Многолетняя засуха на фоне войн или кризиса доверия к элитам лишала города резерва продовольствия и делала невозможным восстановление водохранилищ.";
    } else {
      cascadeSeverityEl.textContent = "Региональная дестабилизация";
      cascadeDescEl.textContent =
        "Комбинация выбранных факторов создавала тяжёлую нагрузку на экономику Петена, снижая устойчивость городов к внешним шокам.";
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFilter = btn.dataset.theoryFilter || "all";
      filterBtns.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      renderTheories();
    });
  });

  renderTheories();
  renderCascadeModel();
})();

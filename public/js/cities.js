/**
 * Динамическое отображение каталога городов майя и модальных досье на cities.html.
 */
(function () {
  const { CITIES } = window.MAYA_ARCHIVE;
  const { el, createResilientMedia, ModalController } = window.MAYA_UI;

  const gridEl = document.getElementById("cities-grid");
  const filterBtns = document.querySelectorAll("[data-region-filter]");
  const modal = ModalController("city-modal-backdrop");
  const modalMetaEl = document.getElementById("city-modal-meta");
  const modalBodyEl = document.getElementById("city-modal-body");

  if (!gridEl) return;

  let activeRegion = "all";

  function renderCities() {
    gridEl.innerHTML = "";
    const list =
      activeRegion === "all"
        ? CITIES
        : CITIES.filter(function (c) {
            return c.region === activeRegion;
          });

    list.forEach(function (city) {
      const card = el("article", "dossier-card");
      card.style.padding = "0";
      card.style.overflow = "hidden";

      const media = el("div", "event-card-media");
      media.appendChild(
        createResilientMedia(city.image, city.name, city.lastStela.slice(0, 4), city.regionLabel)
      );
      card.appendChild(media);

      const body = el("div", "event-card-body");

      const meta = el("div", "card-meta-line");
      meta.appendChild(el("span", "kicker-accent", city.regionLabel));
      meta.appendChild(el("span", "", "·"));
      meta.appendChild(el("span", "tabular-nums", city.lastStela));
      body.appendChild(meta);

      body.appendChild(el("h3", "dossier-card-title", city.name));
      body.appendChild(el("p", "dossier-card-text", city.summary));

      const dl = el("dl", "accession-dl");
      [
        { k: "Пик населения", v: city.peakPop },
        { k: "Ключевой фактор", v: city.collapseCause }
      ].forEach(function (item) {
        const row = el("div", "accession-row");
        row.appendChild(el("dt", "", item.k));
        row.appendChild(el("dd", "tabular-nums", item.v));
        dl.appendChild(row);
      });
      body.appendChild(dl);

      const footer = el("div", "event-card-footer");
      footer.appendChild(el("span", "event-longcount", "Археологический памятник"));

      const btn = el("button", "card-open-btn", "Открыть досье →");
      btn.type = "button";
      btn.addEventListener("click", function () {
        openCityModal(city);
      });
      footer.appendChild(btn);

      body.appendChild(footer);
      card.appendChild(body);
      gridEl.appendChild(card);
    });
  }

  function openCityModal(city) {
    if (!modal) return;
    modalMetaEl.textContent = city.regionLabel + " · Последняя дата: " + city.lastStela;
    modalBodyEl.innerHTML = "";

    const figure = el("figure", "modal-figure");
    const frame = el("div", "modal-figure-frame");
    frame.appendChild(
      createResilientMedia(city.image, city.name, city.lastStela.slice(0, 4), city.name)
    );
    figure.appendChild(frame);
    figure.appendChild(el("figcaption", "", city.name + " — " + city.regionLabel));
    modalBodyEl.appendChild(figure);

    modalBodyEl.appendChild(el("h2", "modal-title", city.name));
    modalBodyEl.appendChild(el("p", "modal-narrative", city.details));

    const grid = el("div", "modal-dossier-grid");
    [
      { label: "Последняя датированная стела", value: city.lastStela },
      { label: "Оценка пикового населения", value: city.peakPop + " человек" },
      { label: "Региональная зона", value: city.regionLabel },
      { label: "Ведущая причина упадка", value: city.collapseCause }
    ].forEach(function (item) {
      const box = el("div", "dossier-field");
      box.appendChild(el("p", "dossier-field-label", item.label));
      box.appendChild(el("p", "dossier-field-val", item.value));
      grid.appendChild(box);
    });

    modalBodyEl.appendChild(grid);
    modal.open();
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeRegion = btn.dataset.regionFilter || "all";
      filterBtns.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      renderCities();
    });
  });

  renderCities();
})();

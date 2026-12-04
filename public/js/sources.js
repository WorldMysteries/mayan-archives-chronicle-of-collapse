/**
 * График угасания датированных стел, конвертер Длинного счёта майя (GMT 584283)
 * и список научных публикаций на sources.html.
 */
(function () {
  const { STELAE_CURVE, SOURCES } = window.MAYA_ARCHIVE;
  const { el } = window.MAYA_UI;

  const chartEl = document.getElementById("stelae-chart");
  const sourcesGridEl = document.getElementById("sources-grid");

  const lcInputs = {
    baktun: document.getElementById("lc-baktun"),
    katun: document.getElementById("lc-katun"),
    tun: document.getElementById("lc-tun"),
    uinal: document.getElementById("lc-uinal"),
    kin: document.getElementById("lc-kin")
  };
  const lcOutputEl = document.getElementById("lc-result-date");
  const lcNoteEl = document.getElementById("lc-result-note");
  const presetBtns = document.querySelectorAll("[data-lc-preset]");

  function renderStelaeChart() {
    if (!chartEl) return;
    chartEl.innerHTML = "";
    const maxCount = Math.max.apply(
      null,
      STELAE_CURVE.map(function (d) {
        return d.count;
      })
    );

    STELAE_CURVE.forEach(function (point) {
      const col = el("div", "stelae-bar-col");

      col.appendChild(el("span", "stelae-bar-count tabular-nums", String(point.count)));

      const bar = el("div", "stelae-bar" + (point.collapse ? " is-collapse" : ""));
      const pct = Math.max(4, Math.round((point.count / maxCount) * 148));
      bar.style.height = pct + "px";
      bar.title = point.katun + " г. н.э. (" + point.longCount + "): " + point.count + " стел";
      col.appendChild(bar);

      col.appendChild(el("span", "stelae-bar-year tabular-nums", point.katun));
      chartEl.appendChild(col);
    });
  }

  function renderSources() {
    if (!sourcesGridEl) return;
    sourcesGridEl.innerHTML = "";

    SOURCES.forEach(function (src) {
      const card = el("article", "dossier-card");

      const meta = el("div", "card-meta-line");
      meta.appendChild(el("span", "kicker-accent tabular-nums", src.year));
      meta.appendChild(el("span", "", "·"));
      meta.appendChild(el("span", "", src.journal));
      card.appendChild(meta);

      card.appendChild(el("h3", "dossier-card-title", src.title));
      card.appendChild(el("p", "dossier-card-text", src.note));

      const footer = el("div", "event-card-footer");
      footer.appendChild(el("span", "event-longcount", src.author));
      card.appendChild(footer);

      sourcesGridEl.appendChild(card);
    });
  }

  // Перевод Длинного счёта майя в григорианский/юлианский календарь по корреляции GMT (584283)
  function jdnToGregorian(jdn) {
    const a = jdn + 32044;
    const b = Math.floor((4 * a + 3) / 146097);
    const c = a - Math.floor((146097 * b) / 4);
    const d = Math.floor((4 * c + 3) / 1461);
    const e = c - Math.floor((1461 * d) / 4);
    const m = Math.floor((5 * e + 2) / 153);

    const day = e - Math.floor((153 * m + 2) / 5) + 1;
    const month = m + 3 - 12 * Math.floor(m / 10);
    const year = 100 * b + d - 4800 + Math.floor(m / 10);

    return { year: year, month: month, day: day };
  }

  const MONTH_NAMES = [
    "января",
    "февраля",
    "марта",
    "апреля",
    "мая",
    "июня",
    "июля",
    "августа",
    "сентября",
    "октября",
    "ноября",
    "декабря"
  ];

  function updateConverter() {
    if (!lcInputs.baktun || !lcOutputEl) return;
    const b = parseInt(lcInputs.baktun.value, 10) || 0;
    const k = parseInt(lcInputs.katun.value, 10) || 0;
    const t = parseInt(lcInputs.tun.value, 10) || 0;
    const u = parseInt(lcInputs.uinal.value, 10) || 0;
    const ki = parseInt(lcInputs.kin.value, 10) || 0;

    const totalDays = b * 144000 + k * 7200 + t * 360 + u * 20 + ki;
    const jdn = 584283 + totalDays;
    const date = jdnToGregorian(jdn);

    const yearLabel = date.year <= 0 ? Math.abs(date.year - 1) + " до н.э." : date.year + " н.э.";
    lcOutputEl.textContent =
      date.day + " " + MONTH_NAMES[date.month - 1] + " " + yearLabel;

    if (lcNoteEl) {
      if (date.year >= 790 && date.year <= 910) {
        lcNoteEl.textContent =
          "Эпоха коллапса классических городов-государств (резкое сокращение числа монументов).";
      } else if (date.year > 910) {
        lcNoteEl.textContent =
          "Постклассический период: традиция Длинного счёта в южных низменностях угасла.";
      } else {
        lcNoteEl.textContent =
          "Классическая эпоха расцвета царских династий и строительства стел.";
      }
    }
  }

  Object.keys(lcInputs).forEach(function (key) {
    if (lcInputs[key]) {
      lcInputs[key].addEventListener("input", updateConverter);
    }
  });

  presetBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const parts = (btn.dataset.lcPreset || "").split(".");
      if (parts.length !== 5) return;
      lcInputs.baktun.value = parts[0];
      lcInputs.katun.value = parts[1];
      lcInputs.tun.value = parts[2];
      lcInputs.uinal.value = parts[3];
      lcInputs.kin.value = parts[4];
      updateConverter();
    });
  });

  renderStelaeChart();
  renderSources();
  updateConverter();
})();

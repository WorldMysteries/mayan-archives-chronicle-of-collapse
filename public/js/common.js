/**
 * Общие утилиты навигации, доступного модального окна и безопасного создания DOM-элементов.
 */
window.MAYA_UI = (function () {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function createArchivalPlate(glyphCode, siteName) {
    const plate = el("div", "archival-plate");

    const top = el("div", "archival-plate-top");
    top.appendChild(el("span", "", "ДЛИННЫЙ СЧЁТ"));
    top.appendChild(el("span", "tabular-nums", glyphCode || "9.18"));
    plate.appendChild(top);

    const glyphWrap = el("div", "archival-plate-glyph");
    glyphWrap.setAttribute("aria-hidden", "true");
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "76");
    svg.setAttribute("height", "76");
    svg.setAttribute("viewBox", "0 0 80 80");
    svg.setAttribute("fill", "none");

    const outer = document.createElementNS(svgNS, "rect");
    outer.setAttribute("x", "8");
    outer.setAttribute("y", "8");
    outer.setAttribute("width", "64");
    outer.setAttribute("height", "64");
    outer.setAttribute("rx", "10");
    outer.setAttribute("stroke", "currentColor");
    outer.setAttribute("stroke-width", "2");

    const inner = document.createElementNS(svgNS, "rect");
    inner.setAttribute("x", "18");
    inner.setAttribute("y", "18");
    inner.setAttribute("width", "44");
    inner.setAttribute("height", "44");
    inner.setAttribute("rx", "6");
    inner.setAttribute("stroke", "currentColor");
    inner.setAttribute("stroke-width", "1.5");

    const bar = document.createElementNS(svgNS, "line");
    bar.setAttribute("x1", "26");
    bar.setAttribute("y1", "48");
    bar.setAttribute("x2", "54");
    bar.setAttribute("y2", "48");
    bar.setAttribute("stroke", "currentColor");
    bar.setAttribute("stroke-width", "3.5");
    bar.setAttribute("stroke-linecap", "round");

    [30, 40, 50].forEach(function (cx) {
      const dot = document.createElementNS(svgNS, "circle");
      dot.setAttribute("cx", String(cx));
      dot.setAttribute("cy", "34");
      dot.setAttribute("r", "3");
      dot.setAttribute("fill", "currentColor");
      svg.appendChild(dot);
    });

    svg.appendChild(outer);
    svg.appendChild(inner);
    svg.appendChild(bar);
    glyphWrap.appendChild(svg);
    plate.appendChild(glyphWrap);

    const bottom = el("div", "archival-plate-bottom", siteName || "Архивный фрагмент");
    plate.appendChild(bottom);

    return plate;
  }

  function createResilientMedia(imageSrc, altText, glyphCode, siteName) {
    if (!imageSrc) {
      return createArchivalPlate(glyphCode, siteName);
    }
    const img = document.createElement("img");
    img.src = imageSrc;
    img.alt = altText;
    img.loading = "lazy";
    img.setAttribute("referrerpolicy", "no-referrer");
    img.addEventListener("error", function () {
      const parent = img.parentNode;
      if (parent) {
        parent.replaceChild(createArchivalPlate(glyphCode, siteName), img);
      }
    });
    return img;
  }

  function initMobileNav() {
    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!toggleBtn || !drawer) return;

    toggleBtn.addEventListener("click", function () {
      const isOpen = drawer.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  function ModalController(backdropId) {
    const backdrop = document.getElementById(backdropId);
    if (!backdrop) return null;

    const closeBtn = backdrop.querySelector("[data-modal-close]");
    let lastFocused = null;

    function open() {
      lastFocused = document.activeElement;
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", close);
    }

    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) {
        close();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && backdrop.classList.contains("is-open")) {
        close();
      }
    });

    return {
      backdrop: backdrop,
      open: open,
      close: close
    };
  }

  document.addEventListener("DOMContentLoaded", initMobileNav);

  return {
    el: el,
    createArchivalPlate: createArchivalPlate,
    createResilientMedia: createResilientMedia,
    ModalController: ModalController
  };
})();

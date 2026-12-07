(function () {
  "use strict";

  var STORAGE_KEY = "srstudio_lang";

  function detectInitialLang() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "ko" || saved === "en") {
        return saved;
      }
    } catch (_) {
      // Ignore storage access errors in restricted environments
    }

    var navLang = (
      navigator.language ||
      (navigator.languages && navigator.languages[0]) ||
      "ko"
    ).toLowerCase();

    return navLang.indexOf("en") === 0 ? "en" : "ko";
  }

  function applyLang(lang, persist) {
    var normalized = lang === "en" ? "en" : "ko";
    document.documentElement.lang = normalized;

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, normalized);
      } catch (_) {
        // Ignore storage access errors
      }
    }

    var buttons = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var isMatch = btn.getAttribute("data-set-lang") === normalized;
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    }

    var titleEl = document.querySelector("title[data-title-ko][data-title-en]");
    if (titleEl) {
      document.title =
        normalized === "en"
          ? titleEl.getAttribute("data-title-en")
          : titleEl.getAttribute("data-title-ko");
    }
  }

  // Apply immediately in <head> to prevent flash of unstyled/wrong language
  var initialLang = detectInitialLang();
  document.documentElement.lang = initialLang;

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(document.documentElement.lang || initialLang, false);

    var buttons = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        var targetLang = this.getAttribute("data-set-lang");
        applyLang(targetLang, true);
      });
    }
  });
})();

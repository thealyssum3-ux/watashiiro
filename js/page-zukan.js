/* 数字図鑑（numbers.html）・色図鑑（colors.html）・トップの色見本 の表示 */
(function () {
  "use strict";
  var C = window.WatashiiroContent, UI = window.WatashiiroUI;

  function init() {
    var numbers = document.getElementById("number-list");
    if (numbers) {
      var all = C.listAll();
      var jump = document.getElementById("number-jump");
      if (jump) {
        jump.innerHTML = all.map(function (f) {
          return '<li><a href="#n' + f.number + '" aria-label="数字 ' + f.number + "（" + UI.esc(f.color) + '）">' + UI.numBadge(f, "num-badge--sm") + "</a></li>";
        }).join("");
      }
      numbers.innerHTML = all.map(UI.numberCard).join("");
    }

    var colors = document.getElementById("color-list");
    if (colors) {
      colors.innerHTML = C.listByColor().map(function (g) {
        return '<article class="color-card">' +
          '<div class="color-card__chip" style="background:' + g.hex + ";color:" + UI.textColorFor(g.hex) + '"><span>' + UI.esc(g.color) + "</span></div>" +
          '<div class="color-card__body"><h2>' + UI.esc(g.color) + "</h2>" +
          '<ul class="color-card__nums">' + g.numbers.map(function (f) {
            return "<li>" + UI.numBadge(f, "num-badge--sm") +
              '<div><a href="numbers.html#n' + f.number + '">数字 ' + f.number + "</a>" +
              (f.strength ? '<span class="color-card__kw">強み：' + UI.esc(f.strength) + "</span>" : "") +
              UI.draftBadge(f) + "</div></li>";
          }).join("") + "</ul></div></article>";
      }).join("");
    }

    var palette = document.getElementById("top-palette");
    if (palette) {
      palette.innerHTML = C.listAll().map(function (f) {
        return '<li><a href="numbers.html#n' + f.number + '">' + UI.numBadge(f) + '<span class="palette__name">' + UI.esc(f.color) + "</span></a></li>";
      }).join("");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

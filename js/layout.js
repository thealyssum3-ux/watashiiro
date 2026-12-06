/* ============================================================
   わたしいろ ― 全ページ共通のヘッダー・メニュー・フッター
   メニューの項目を増やす／名前を変えるときは NAV を書き換えます。
   ============================================================ */
(function () {
  "use strict";
  var CONFIG = window.WATASHIIRO_CONFIG || {};

  var NAV = [
    { href: "index.html", label: "トップ", page: "top" },
    { href: "diagnosis.html", label: "総合診断", page: "diagnosis" },
    { href: "birthday.html", label: "誕生日だけで診断", page: "birthday" },
    { href: "numbers.html", label: "数字図鑑", page: "numbers" },
    { href: "colors.html", label: "色図鑑", page: "colors" },
    { href: "about.html", label: "このサイトについて", page: "about" },
    { href: "privacy.html", label: "プライバシー", page: "privacy" }
  ];

  /* オリジナルの装飾（小さな星と花） */
  window.WATASHIIRO_ORNAMENTS = {
    berry: '<svg viewBox="0 0 60 66" aria-hidden="true" focusable="false"><path d="M30 62 C17 56 6 44 7 30 C8 19 18 15 30 18 C42 15 52 19 53 30 C54 44 43 56 30 62 Z" fill="#E9908D" stroke="#8C7A72" stroke-width="2"/><path d="M30 21 C26 15 19 13 14 16 C19 17 22 19 24 21 C20 22 17 26 17 29 C22 26 26 24 30 23 C34 24 38 26 43 29 C43 26 40 22 36 21 C38 19 41 17 46 16 C41 13 34 15 30 21 Z" fill="#B9CBA3" stroke="#8C7A72" stroke-width="1.6"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 1.5c.6 4.9 2.6 8.3 10.5 10.5-7.9 2.2-9.9 5.6-10.5 10.5-.6-4.9-2.6-8.3-10.5-10.5C9.4 9.8 11.4 6.4 12 1.5z" fill="currentColor"/></svg>',
    flower: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g fill="currentColor" opacity=".9"><ellipse cx="20" cy="10" rx="5.5" ry="8.5"/><ellipse cx="20" cy="10" rx="5.5" ry="8.5" transform="rotate(72 20 20)"/><ellipse cx="20" cy="10" rx="5.5" ry="8.5" transform="rotate(144 20 20)"/><ellipse cx="20" cy="10" rx="5.5" ry="8.5" transform="rotate(216 20 20)"/><ellipse cx="20" cy="10" rx="5.5" ry="8.5" transform="rotate(288 20 20)"/></g><circle cx="20" cy="20" r="4" fill="#FFF9F6"/></svg>'
  };

  /* 手書き風ロゴ：1文字ずつ少しだけ傾き・高さ・大きさを変える */
  var LOGO_TILT = [["-6deg", "1px", "1"], ["3deg", "-2px", ".92"], ["-2deg", "1px", ".97"], ["5deg", "-1px", ".9"], ["-4deg", "2px", "1.04"]];
  function handLogo(text) {
    return '<span class="logo__hand" aria-label="' + text + '">' + text.split("").map(function (ch, i) {
      var t = LOGO_TILT[i % LOGO_TILT.length];
      return '<span aria-hidden="true" style="display:inline-block;transform:translateY(' + t[1] + ') rotate(' + t[0] + ');font-size:' + t[2] + 'em">' + ch + "</span>";
    }).join("") + "</span>";
  }

  function buildHeader(current) {
    var links = NAV.map(function (n) {
      var cur = n.page === current ? ' aria-current="page"' : "";
      return '<li><a href="' + n.href + '"' + cur + ">" + n.label + "</a></li>";
    }).join("");
    var notice = CONFIG.showPrototypeNotice
      ? '<p class="proto-notice">試作版です。鑑定文は教材との照合前の内容を含みます。</p>'
      : "";
    return notice +
      '<header class="site-header">' +
        '<div class="site-header__inner">' +
          '<a class="logo" href="index.html"><span class="logo__mark">' + window.WATASHIIRO_ORNAMENTS.berry + "</span>" + handLogo(CONFIG.siteName || "わたしいろ") + "</a>" +
          '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">' +
            '<span class="menu-btn__bars" aria-hidden="true"><span></span><span></span><span></span></span>' +
            '<span class="menu-btn__label">メニュー</span>' +
          "</button>" +
        "</div>" +
        '<nav id="site-nav" class="site-nav" aria-label="サイト内メニュー"><ul>' + links + "</ul></nav>" +
      "</header>";
  }

  function buildFooter() {
    var links = NAV.map(function (n) { return '<li><a href="' + n.href + '">' + n.label + "</a></li>"; }).join("");
    return '<footer class="site-footer">' +
      '<div class="site-footer__orn" aria-hidden="true">' + window.WATASHIIRO_ORNAMENTS.flower + window.WATASHIIRO_ORNAMENTS.star + window.WATASHIIRO_ORNAMENTS.flower + "</div>" +
      '<p class="site-footer__logo">' + handLogo(CONFIG.siteName || "わたしいろ") + "</p>" +
      '<ul class="site-footer__nav">' + links + "</ul>" +
      '<p class="site-footer__note">占いは自己理解・娯楽の参考としてお楽しみください。科学的な性格診断や職業適性検査ではありません。</p>' +
      '<p class="site-footer__note">入力された名前・生年月日はお使いのブラウザの中だけで計算し、保存・送信しません。</p>' +
    "</footer>";
  }

  function init() {
    var current = document.body.getAttribute("data-page");
    var h = document.getElementById("site-header");
    var f = document.getElementById("site-footer");
    if (h) h.outerHTML = buildHeader(current);
    if (f) f.outerHTML = buildFooter();

    var btn = document.querySelector(".menu-btn");
    var nav = document.getElementById("site-nav");
    if (btn && nav) {
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        nav.classList.toggle("is-open", !open);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) {
          btn.setAttribute("aria-expanded", "false");
          nav.classList.remove("is-open");
          btn.focus();
        }
      });
    }

    /* data-orn="star" などの場所に装飾を入れる */
    Array.prototype.forEach.call(document.querySelectorAll("[data-orn]"), function (el) {
      el.innerHTML = window.WATASHIIRO_ORNAMENTS[el.getAttribute("data-orn")] || "";
      el.setAttribute("aria-hidden", "true");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

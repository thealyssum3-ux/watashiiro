/* ============================================================
   わたしいろ ― 数秘の計算ルール
   出典：資料/numerology-rules.md（教材 p7–9, 11）
   ※ このファイルは「計算」だけを担当します。
     文章や色のデータは data/numerology-data.js にあります。
   ※ ルールを変更すると診断結果が変わります。変更後は必ず
     tests/test.html を開いてテストがすべて合格か確認してください。
   ============================================================ */
(function (global) {
  "use strict";

  /* カリオストロ換算法：1=AIQJY, 2=BKR, 3=CGLS, 4=DMT, 5=EHN, 6=UVWX, 7=OZ, 8=FP */
  var CAGLIOSTRO_GROUPS = {
    1: "AIQJY",
    2: "BKR",
    3: "CGLS",
    4: "DMT",
    5: "EHN",
    6: "UVWX",
    7: "OZ",
    8: "FP"
  };

  var LETTER_VALUES = {};
  Object.keys(CAGLIOSTRO_GROUPS).forEach(function (value) {
    CAGLIOSTRO_GROUPS[value].split("").forEach(function (letter) {
      LETTER_VALUES[letter] = Number(value);
    });
  });

  /* 縮約：1〜9、11、22なら終了。それ以外は各桁を加算して繰り返す。
     ※ 33は特別扱いしない（33 → 6）。 */
  function isFinal(n) {
    return (n >= 1 && n <= 9) || n === 11 || n === 22;
  }

  function reduce(n) {
    if (typeof n !== "number" || !isFinite(n) || n < 1 || Math.floor(n) !== n) {
      throw new NumerologyError("縮約できない数値です：" + n);
    }
    while (!isFinal(n)) {
      n = String(n).split("").reduce(function (sum, d) { return sum + Number(d); }, 0);
    }
    return n;
  }

  /* エラー（入力ミスなど）を表す専用の型 */
  function NumerologyError(message) {
    this.name = "NumerologyError";
    this.message = message;
  }
  NumerologyError.prototype = Object.create(Error.prototype);
  NumerologyError.prototype.constructor = NumerologyError;

  /* 名前の整形と確認
     - 前後の空白は取り除く
     - 全角英字は半角に直す（例：ＭＩＨＯ → MIHO）
     - 大文字小文字は同一扱い（すべて大文字にそろえる）
     - 英字以外（空白・記号・数字・かななど）が含まれていればエラー */
  function normalizeName(raw, label) {
    label = label || "名前";
    if (raw === null || raw === undefined) raw = "";
    var s = String(raw);
    if (s.normalize) s = s.normalize("NFKC");
    s = s.trim().toUpperCase();
    if (s === "") {
      throw new NumerologyError(label + "を入力してください。");
    }
    if (!/^[A-Z]+$/.test(s)) {
      throw new NumerologyError(label + "はローマ字（英字）のみで入力してください。空白・記号・数字・かなは使えません。");
    }
    return s;
  }

  function letterSum(name) {
    return name.split("").reduce(function (sum, ch) { return sum + LETTER_VALUES[ch]; }, 0);
  }

  /* A 姓名数：姓と名をそれぞれ換算・合計・縮約してから、両者を加算・縮約する */
  function calcA(surname, given) {
    var s = normalizeName(surname, "姓");
    var g = normalizeName(given, "名");
    return reduce(reduce(letterSum(s)) + reduce(letterSum(g)));
  }

  /* B イニシャル数：姓と名の先頭文字の換算値を加算・縮約する */
  function calcB(surname, given) {
    var s = normalizeName(surname, "姓");
    var g = normalizeName(given, "名");
    return reduce(LETTER_VALUES[s[0]] + LETTER_VALUES[g[0]]);
  }

  /* 生年月日の確認：存在しない日付・空欄はエラー */
  function parseBirth(year, month, day) {
    // "1975-10-06" のような1つの文字列でも受け付ける
    if (typeof year === "string" && month === undefined && day === undefined) {
      var m = /^\s*(\d{1,4})-(\d{1,2})-(\d{1,2})\s*$/.exec(year);
      if (!m) throw new NumerologyError("生年月日を正しく入力してください。");
      year = m[1]; month = m[2]; day = m[3];
    }
    if (year === "" || month === "" || day === "" ||
        year == null || month == null || day == null) {
      throw new NumerologyError("生年月日（年・月・日）をすべて選んでください。");
    }
    var y = Number(year), mo = Number(month), d = Number(day);
    if (!isInt(y) || !isInt(mo) || !isInt(d) || y < 1) {
      throw new NumerologyError("生年月日を正しく入力してください。");
    }
    var date = new Date(Date.UTC(2000, 0, 1));
    date.setUTCFullYear(y, mo - 1, d);
    if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) {
      throw new NumerologyError(y + "年" + mo + "月" + d + "日は存在しない日付です。");
    }
    return { year: y, month: mo, day: d };
  }

  function isInt(n) { return typeof n === "number" && isFinite(n) && Math.floor(n) === n; }

  /* C バースデーカラーナンバー：西暦年、月、日をそれぞれ縮約し、その3値を加算・縮約する */
  function calcC(year, month, day) {
    var b = parseBirth(year, month, day);
    return reduce(reduce(b.year) + reduce(b.month) + reduce(b.day));
  }

  /* まとめて計算（総合診断用） */
  function calcAll(input) {
    return {
      A: calcA(input.surname, input.given),
      B: calcB(input.surname, input.given),
      C: calcC(input.year, input.month, input.day)
    };
  }

  var api = {
    LETTER_VALUES: LETTER_VALUES,
    reduce: reduce,
    normalizeName: normalizeName,
    letterSum: letterSum,
    parseBirth: parseBirth,
    calcA: calcA,
    calcB: calcB,
    calcC: calcC,
    calcAll: calcAll,
    NumerologyError: NumerologyError
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    global.Numerology = api;
  }
})(typeof window !== "undefined" ? window : this);

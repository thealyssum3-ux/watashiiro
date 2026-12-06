/* テストの中身（ブラウザ用 test.html と、コマンド用 run-tests.js の両方から使います） */
(function (global) {
  "use strict";

  function runAll(N, cases, data) {
    var results = [];
    function check(name, fn) {
      try {
        var r = fn();
        results.push({ name: name, ok: r.ok, detail: r.detail });
      } catch (e) {
        results.push({ name: name, ok: false, detail: "予期しないエラー：" + e.message });
      }
    }
    function eq(actual, expected) {
      return { ok: actual === expected, detail: "期待値 " + expected + " ／ 結果 " + actual };
    }
    function expectError(fn) {
      try { var v = fn(); return { ok: false, detail: "エラーになるべきところ、結果 " + JSON.stringify(v) }; }
      catch (e) {
        var ok = e instanceof N.NumerologyError;
        return { ok: ok, detail: ok ? "正しくエラー：" + e.message : "別の種類のエラー：" + e.message };
      }
    }

    function runCase(group, c) {
      var label = c.surname !== undefined ? c.surname + " " + c.given : c.birth;
      if (c.expectedError) {
        check(group + "：" + label + " はエラー", function () {
          return expectError(function () {
            return c.birth !== undefined ? N.calcC(c.birth) : N.calcA(c.surname, c.given);
          });
        });
        return;
      }
      Object.keys(c.expected).forEach(function (key) {
        check(group + "：" + label + " の " + key, function () {
          var v = key === "A" ? N.calcA(c.surname, c.given)
                : key === "B" ? N.calcB(c.surname, c.given)
                : N.calcC(c.birth);
          return eq(v, c.expected[key]);
        });
      });
    }

    cases.sourceExamples.forEach(function (c) { runCase("教材の例", c); });
    cases.additionalTests.forEach(function (c) { runCase("追加テスト", c); });
    cases.reduction.forEach(function (c) {
      check("縮約：" + c.input + " → " + c.expected, function () { return eq(N.reduce(c.input), c.expected); });
    });

    /* 資料の仕様から追加した確認 */
    check("仕様：大文字小文字は同一扱い（horiguchi miho）", function () {
      return eq(N.calcA("horiguchi", "miho") + "/" + N.calcB("Horiguchi", "Miho"), "5/9");
    });
    check("仕様：全角英字も英字として扱う（ＭＩＨＯ）", function () {
      return eq(N.calcA("ＨＯＲＩＧＵＣＨＩ", "ＭＩＨＯ"), 5);
    });
    [["", "MIHO", "姓が空欄"], ["HORIGUCHI", "", "名が空欄"], ["HORI GUCHI", "MIHO", "空白入り"],
     ["ほりぐち", "MIHO", "かな"], ["O'NEIL", "MIHO", "記号入り"], ["HORI1", "MIHO", "数字入り"]]
      .forEach(function (t) {
        check("仕様：" + t[2] + "はエラー", function () { return expectError(function () { return N.calcA(t[0], t[1]); }); });
      });
    [["1975", "", "6", "月が空欄"], ["1990", "4", "31", "4月31日"], ["1990", "13", "1", "13月"], ["1990", "2", "30", "2月30日"]]
      .forEach(function (t) {
        check("仕様：" + t[3] + "はエラー", function () { return expectError(function () { return N.calcC(t[0], t[1], t[2]); }); });
      });
    check("仕様：年・月・日を別々に渡しても同じ（1975/10/6 → 11）", function () { return eq(N.calcC("1975", "10", "6"), 11); });
    check("仕様：カリオストロ表に26文字すべてがある", function () {
      return eq(Object.keys(N.LETTER_VALUES).length, 26);
    });

    /* データの確認 */
    if (data) {
      check("データ：数字 1〜9・11・22 がそろっている", function () {
        return eq(data.map(function (d) { return d.number; }).join(","), "1,2,3,4,5,6,7,8,9,11,22");
      });
      check("データ：すべての数字に色名と色コードがある", function () {
        var bad = data.filter(function (d) { return !d.color || !/^#[0-9A-Fa-f]{6}$/.test(d.hex); });
        return { ok: bad.length === 0, detail: bad.length ? "不足：" + bad.map(function (d) { return d.number; }).join(",") : "OK" };
      });
      check("データ：status は draft か confirmed", function () {
        var bad = data.filter(function (d) { return d.status !== "draft" && d.status !== "confirmed"; });
        return { ok: bad.length === 0, detail: bad.length ? "不正：" + bad.map(function (d) { return d.number; }).join(",") : "OK" };
      });
    }
    return results;
  }

  var api = { runAll: runAll };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.WatashiiroTests = api;
})(typeof window !== "undefined" ? window : this);

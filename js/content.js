/* ============================================================
   わたしいろ ― 鑑定内容の出し分け（無料／将来の有料）
   画面はこのファイルを通してだけデータを受け取ります。
   こうしておくと、将来「無料の概要」と「有料の詳細」を
   分けるときに、このファイルだけを直せば済みます。
   ============================================================ */
(function (global) {
  "use strict";

  var CONFIG = global.WATASHIIRO_CONFIG || {};
  var DATA = global.WATASHIIRO_DATA || [];

  /* A/B/C の意味（資料/numerology-rules.md より） */
  var POSITIONS = {
    A: { key: "A", name: "姓名数", layer: "顕在意識", desc: "社会的な自分・今の自分。どう見られたいか。", tier: "上段" },
    B: { key: "B", name: "イニシャル数", layer: "潜在意識", desc: "ふだんの考え方。", tier: "中段" },
    C: { key: "C", name: "バースデーカラーナンバー", layer: "深層意識", desc: "本心・本質。", tier: "下段" }
  };

  function find(number) {
    for (var i = 0; i < DATA.length; i++) if (DATA[i].number === number) return DATA[i];
    return null;
  }

  function isConfirmed(d) { return d && d.status === "confirmed"; }

  /* 無料で表示してよい内容だけを返す。
     paidDetail（有料の詳細）はここでは絶対に返さない。 */
  function getFree(number) {
    var d = find(number);
    if (!d) return null;
    var visible = isConfirmed(d) || CONFIG.showDraftContent;
    return {
      number: d.number,
      color: d.color,
      hex: d.hex,
      status: d.status,
      isDraft: !isConfirmed(d),
      type: visible ? (d.type || null) : null,
      strength: visible ? (d.strength || null) : null,
      caution: visible ? (d.caution || null) : null,
      summary: visible ? (d.freeSummary || null) : null,
      /* 適職は「確認済み」のデータだけ（サイト仕様） */
      careers: isConfirmed(d) && d.careers && d.careers.length ? d.careers.slice() : null
    };
  }

  function listAll() {
    return DATA.map(function (d) { return getFree(d.number); });
  }

  /* 色ごとにまとめる（色図鑑用） */
  function listByColor() {
    var groups = [];
    var byName = {};
    DATA.forEach(function (d) {
      if (!byName[d.color]) {
        byName[d.color] = { color: d.color, hex: d.hex, numbers: [] };
        groups.push(byName[d.color]);
      }
      byName[d.color].numbers.push(getFree(d.number));
    });
    return groups;
  }

  /* 将来の有料詳細。
     ・有料の文章はこのサイトのファイルには入れず、サーバーに置きます。
     ・決済が確認できたときだけ、サーバーが詳細を返す仕組みにします。
     ・今は準備していないので、常に「利用できない」を返します。 */
  function getPaid(numbers) {
    if (!CONFIG.paidEnabled || !CONFIG.paidApiUrl) {
      return Promise.resolve({ available: false });
    }
    /* 例（将来の実装イメージ。サーバー側で決済確認をしてから返す）：
       return fetch(CONFIG.paidApiUrl, {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         credentials: "include",
         body: JSON.stringify({ numbers: numbers })   // 名前・生年月日は送らない
       }).then(function (r) { return r.json(); });
    */
    return Promise.resolve({ available: false });
  }

  global.WatashiiroContent = {
    POSITIONS: POSITIONS,
    getFree: getFree,
    listAll: listAll,
    listByColor: listByColor,
    getPaid: getPaid
  };
})(window);

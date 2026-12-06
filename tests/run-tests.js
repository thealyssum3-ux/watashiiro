/* コマンドでテストを実行する場合：  node tests/run-tests.js
   （ブラウザで tests/test.html を開いても同じテストができます） */
var path = require("path");
var N = require(path.join(__dirname, "..", "js", "numerology.js"));
var data = require(path.join(__dirname, "..", "data", "numerology-data.js"));
var cases = require(path.join(__dirname, "test-cases.js"));
var runner = require(path.join(__dirname, "test-runner.js"));

var results = runner.runAll(N, cases, data);
var failed = results.filter(function (r) { return !r.ok; });
results.forEach(function (r) {
  console.log((r.ok ? "✔ 合格  " : "✘ 不合格 ") + r.name + "  （" + r.detail + "）");
});
console.log("\n" + results.length + "件中 " + (results.length - failed.length) + "件合格、" + failed.length + "件不合格");
process.exit(failed.length ? 1 : 0);

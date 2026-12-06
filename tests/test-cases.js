/* テストケース（資料/test-cases.json と同じ内容）。ブラウザでも読めるようJS形式にしています。 */
var WATASHIIRO_TEST_CASES = {
  "sourceExamples": [
    {
      "surname": "HORIGUCHI",
      "given": "MIHO",
      "expected": {
        "A": 5,
        "B": 9
      }
    },
    {
      "birth": "1975-10-06",
      "expected": {
        "C": 11
      }
    }
  ],
  "additionalTests": [
    {
      "birth": "2000-02-29",
      "expected": {
        "C": 6
      }
    },
    {
      "birth": "2001-02-29",
      "expectedError": true
    },
    {
      "surname": "K",
      "given": "R",
      "expected": {
        "A": 4,
        "B": 4
      }
    }
  ],
  "reduction": [
    {
      "input": 33,
      "expected": 6
    },
    {
      "input": 22,
      "expected": 22
    },
    {
      "input": 29,
      "expected": 11
    }
  ]
};
if (typeof module !== "undefined" && module.exports) { module.exports = WATASHIIRO_TEST_CASES; }

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  dataset,
  parseCSV,
  order,
  ballot,
  join,
  summary,
  agreement,
  pairMR,
  rates,
  csvCell,
} = require("./core");
const d = dataset("test", ["A", "B"], [["q", "a", "b", "hint"]]);
const p = ballot(d, "1", [1]);
p.votes[0] = {
  win: 0,
  ratings: [
    [2, 0, 1, 2],
    [-1, -1, -1, -1],
  ],
  note: "",
};
test("balance both layouts even with odd lengths", () => {
  for (let n = 1; n < 200; n++) {
    const f = order(n);
    assert.ok(Math.abs(f.filter(Boolean).length - n / 2) <= 0.5);
  }
});
test("quoted newlines, delimiters and quotes", () => {
  assert.deepEqual(parseCSV('q,a,b\r\n"x, y","a\nb","hi""!"'), [
    { q: "x, y", a: "a\nb", b: 'hi"!' },
  ]);
  assert.throws(() => parseCSV("q,a,b\nx,y"));
  assert.throws(() => parseCSV('q,a,b\n"x,y,z'));
  assert.ok(csvCell(" =1").startsWith("\"'"));
});
test("reject duplicate ids and blank content", () => {
  const r = { id: "1", q: "q", a: "a", b: "b" };
  assert.throws(() => dataset("d", ["a", "b"], [r, r]));
  assert.throws(() => dataset("d", ["a", "b"], [{ ...r, q: " " }]));
});
test("reject duplicates, incompatible inputs and invalid labels", () => {
  assert.throws(() => join([p], p));
  assert.throws(() =>
    join([p], { ...p, user: "2", data: { ...d, name: "other" } }),
  );
  assert.throws(() =>
    join([p], { ...p, user: "2", votes: [{ ...p.votes[0], win: -1 }] }),
  );
});
test("reviewer pair denominators exclude missing judgments", () => {
  const panel = join([p], { ...p, user: "2", flip: [0] });
  panel.push(
    { ...p, user: "3", votes: [{ ...p.votes[0], win: 2 }] },
    ballot(d, "4"),
  );
  assert.deepEqual(agreement(panel), { same: 1, pairs: 3, conflicts: [0] });
});
test("Wilson interval excludes ties and rejects", () => {
  assert.equal(summary([{ win: 2 }, { win: 3 }]).interval, null);
  const s = summary([{ win: 0 }, { win: 1 }, { win: 2 }]);
  assert.equal(s.n, 2);
  assert.ok(Math.abs(s.interval[0] - 0.0945) < 0.001);
});
test("MRBench joins only shared items and maps labels", () => {
  const annotation = {
    Mistake_Identification: "Yes",
    Mistake_Location: "To some extent",
    Providing_Guidance: "No",
    Actionability: "Yes",
  };
  const t = { annotation, response: "x" };
  const r = pairMR(
    [
      {
        conversation_history: "q",
        conversation_id: "1",
        tutor_responses: { A: t, B: t },
      },
      { tutor_responses: { A: t } },
    ],
    "A",
    "B",
  );
  assert.equal(r.items.length, 1);
  assert.deepEqual(r.items[0].gold[0], [2, 1, 0, 2]);
  assert.deepEqual(rates([p.votes[0].ratings])[1][0], { yes: 0, n: 0 });
});
test("pair by ID, reject missing records and changed prompts", () => {
  const pair = require("./pair");
  const r = (id, q = id) => JSON.stringify({ id, q, response: "reply " + id });
  const left = r("a") + "\n" + r("b");
  assert.equal(
    pair(left, r("b") + "\n" + r("a"), ["a", "b"]).items[0].b,
    "reply a",
  );
  assert.throws(() => pair(left, r("a"), ["a", "b"]));
  assert.throws(() => pair(left, r("a") + "\n" + r("b", "x"), ["a", "b"]));
  assert.throws(() => pair(left, r("a") + "\n" + r("a"), ["a", "b"]));
});

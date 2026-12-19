const dims = [
  "Mistake_Identification",
  "Mistake_Location",
  "Providing_Guidance",
  "Actionability",
];
const labels = ["No", "To some extent", "Yes"];
const source =
  "https://raw.githubusercontent.com/kaushal0494/UnifyingAITutorEvaluation/12c258f397d6df5892c773349499f5c36b7f567c/BEA_Shared_Task_2025_Datasets/mrbench_v3_devset.json";
function check(ok, msg) {
  if (!ok) throw Error(msg);
}
const string = (x) => typeof x === "string" && x.trim().length > 0;
function dataset(name, names, rows) {
  check(
    string(name) &&
      Array.isArray(names) &&
      names.length === 2 &&
      names.every(string) &&
      names[0] !== names[1],
    "请填写不同的版本名",
  );
  check(
    Array.isArray(rows) && rows.length && rows.length <= 1000,
    "需要 1 至 1000 道配对题",
  );
  const ids = new Set();
  const items = rows.map((r, i) => {
    if (Array.isArray(r)) r = { q: r[0], a: r[1], b: r[2], ref: r[3] };
    const {
      q,
      a,
      b,
      id = String(i + 1),
      tag = "通用",
      ref = "",
      gold = null,
    } = r;
    check(
      [q, a, b, tag, id].every(string) && typeof ref === "string",
      "第 " + (i + 1) + " 行缺少文本或 ID 格式错误",
    );
    check(!ids.has(id), "重复 ID " + id);
    ids.add(id);
    if (gold !== null)
      check(
        Array.isArray(gold) &&
          gold.length === 2 &&
          gold.every(
            (g) =>
              Array.isArray(g) &&
              g.length === 4 &&
              g.every((x) => [0, 1, 2].includes(x)),
          ),
        "标注格式错误",
      );
    return { id, q, a, b, tag, ref, gold };
  });
  return { name, names, items };
}
function pairMR(data, a, b) {
  const rows = [];
  for (const {
    conversation_id: id,
    conversation_history: q,
    tutor_responses: t,
  } of data) {
    if (!t[a]?.response || !t[b]?.response) continue;
    const gold = [a, b].map((key) =>
      dims.map((d) => labels.indexOf(t[key].annotation[d])),
    );
    rows.push({ q, id, a: t[a].response, b: t[b].response, gold, tag: "数学" });
  }
  return dataset("MRBench · BEA 2025", [a, b], rows);
}
function parseCSV(s) {
  const rows = [];
  let row = [],
    cell = "",
    quoted = false;
  for (let i = 0; i <= s.length; i++) {
    const c = s[i] ?? "\n";
    if (c === '"') {
      if (quoted && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (c === "," || c === "\n" || c === "\r")) {
      row.push(cell);
      cell = "";
      if (c !== ",") {
        if (row.some(string)) rows.push(row);
        row = [];
      }
    } else cell += c;
  }
  check(!quoted && rows.length > 1, "请检查 CSV 引号或表头");
  const header = rows.shift().map((x) => x.trim());
  check(
    ["q", "a", "b"].every((x) => header.includes(x)) &&
      new Set(header).size === header.length,
    "表头至少需要 q,a,b",
  );
  return rows.map((r, i) => {
    check(r.length === header.length, "CSV 第 " + (i + 2) + " 行列数错误");
    return Object.fromEntries(header.map((h, i) => [h, r[i]]));
  });
}
const csvCell = (v) =>
  '"' +
  String(v)
    .replace(/^[\s]*[=+@-]/, "'$&")
    .replaceAll('"', '""') +
  '"';
function order(n, rng = Math.random) {
  const flags = Array.from({ length: n }, (_, i) => i % 2);
  if (n % 2) flags[n - 1] = Number(rng() < 0.5);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [flags[i], flags[j]] = [flags[j], flags[i]];
  }
  return flags;
}
function ballot(data, user, flip = order(data.items.length)) {
  return { version: 2, data, user, flip, votes: data.items.map(() => null) };
}
function validate(file, data) {
  check(
    file.version === 2 &&
      string(file.user) &&
      JSON.stringify(file.data) === JSON.stringify(data),
    "评审包版本、题目或模型不一致",
  );
  const n = data.items.length;
  check(
    Array.isArray(file.flip) &&
      file.flip.length === n &&
      file.flip.every((x) => x === 0 || x === 1) &&
      Array.isArray(file.votes) &&
      file.votes.length === n,
    "评审包长度错误",
  );
  for (const v of file.votes)
    if (v !== null) {
      check(
        [0, 1, 2, 3].includes(v.win) &&
          typeof v.note === "string" &&
          Array.isArray(v.ratings) &&
          v.ratings.length === 2 &&
          v.ratings.every(
            (row) =>
              Array.isArray(row) &&
              row.length === 4 &&
              row.every((x) => [-1, 0, 1, 2].includes(x)),
          ),
        "无效评分",
      );
    }
  return file;
}
function join(panel, file) {
  validate(file, panel[0].data);
  check(!panel.some((p) => p.user === file.user), "评审编号重复，请勿重复计票");
  check(file.votes.some(Boolean), "评审包为空");
  return [...panel, file];
}
function summary(votes) {
  const counts = [0, 0, 0, 0];
  votes.forEach((v) => counts[v.win]++);
  const n = counts[0] + counts[1],
    p = counts[0] / n,
    z = 1.96;
  const center = (p + (z * z) / (2 * n)) / (1 + (z * z) / n);
  const delta =
    (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) /
    (1 + (z * z) / n);
  return {
    counts,
    n,
    interval: n
      ? [Math.max(0, center - delta), Math.min(1, center + delta)]
      : null,
  };
}
function agreement(panel) {
  let pairs = 0,
    same = 0,
    conflicts = [];
  panel[0].votes.forEach((_, i) => {
    const votes = panel
      .map((p) => p.votes[i]?.win)
      .filter((x) => x !== undefined);
    if (new Set(votes).size > 1) conflicts.push(i);
    votes.forEach((x, j) =>
      votes.slice(j + 1).forEach((y) => {
        pairs++;
        same += Number(x === y);
      }),
    );
  });
  return { same, pairs, conflicts };
}
function rates(arr) {
  return [0, 1].map((k) =>
    dims.map((_, d) => {
      const xs = arr.map((g) => g[k][d]).filter((x) => x >= 0);
      return { yes: xs.filter((x) => x === 2).length, n: xs.length };
    }),
  );
}
if (typeof module !== "undefined")
  module.exports = {
    dataset,
    pairMR,
    parseCSV,
    csvCell,
    order,
    ballot,
    validate,
    join,
    summary,
    agreement,
    rates,
    source,
  };

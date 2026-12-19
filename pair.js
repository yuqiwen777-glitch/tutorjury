// Join two JSONL runs by stable item ID, never by line number.
const fs = require("node:fs");
const { dataset } = require("./core");
function index(text) {
  const result = new Map();
  for (const line of text.split(/\r?\n/).filter((x) => x.trim())) {
    const row = JSON.parse(line);
    if (typeof row.id !== "string" || !row.id.trim() || result.has(row.id))
      throw Error("Missing or duplicate id: " + row.id);
    result.set(row.id, row);
  }
  return result;
}
function pair(left, right, names) {
  const a = index(left),
    b = index(right);
  if (a.size !== b.size) throw Error("Run sizes differ");
  const items = Array.from(a, ([id, r]) => {
    const s = b.get(id);
    if (!s || s.q !== r.q) throw Error("Missing id or prompt mismatch: " + id);
    return { id, q: r.q, a: r.response, b: s.response, tag: r.tag, ref: r.ref };
  });
  return dataset("Paired runs", names, items);
}
if (require.main === module) {
  const [a, b, x = "Baseline", y = "Candidate"] = process.argv.slice(2);
  if (!a || !b)
    throw Error("node pair.js old.jsonl new.jsonl [oldName newName]");
  const result = pair(fs.readFileSync(a, "utf8"), fs.readFileSync(b, "utf8"), [
    x,
    y,
  ]);
  console.log(JSON.stringify(result, null, 2));
}
module.exports = pair;

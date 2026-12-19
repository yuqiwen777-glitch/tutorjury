// Node 20+. Use an upstream file without redistributing the conversations.
const fs = require("node:fs");
const { source, pairMR, rates } = require("./core");
async function main() {
  const raw = process.argv[2]
    ? fs.readFileSync(process.argv[2])
    : Buffer.from(await (await fetch(source)).arrayBuffer());
  const original = JSON.parse(raw);
  const data = pairMR(
    original,
    process.argv[3] || "Expert",
    process.argv[4] || "GPT4",
  );
  const scores = rates(data.items.map((x) => x.gold));
  const dimensions = [
    "Mistake identification",
    "Mistake location",
    "Guidance",
    "Actionability",
  ];
  const results = dimensions.map((dimension, i) => {
    const pairs = data.items.map((x) => x.gold.map((g) => g[i] === 2));
    return {
      dimension,
      firstYes: scores[0][i].yes,
      secondYes: scores[1][i].yes,
      firstOnly: pairs.filter(([a, b]) => a && !b).length,
      secondOnly: pairs.filter(([a, b]) => !a && b).length,
    };
  });
  console.log(
    JSON.stringify(
      {
        source,
        sha256: require("node:crypto")
          .createHash("sha256")
          .update(raw)
          .digest("hex"),
        names: data.names,
        matched: data.items.length,
        total: original.length,
        results,
      },
      null,
      2,
    ),
  );
}
main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});

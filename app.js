const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const rubric = ["识别错误", "定位错因", "提供引导", "可操作性"];
const user = () => crypto.randomUUID().slice(0, 8);
const make = (data, id = user()) => ({
  panel: [ballot(data, id)],
  index: 0,
  drafts: {},
});
let state = make(demo),
  page = "review",
  mr,
  timer;
const key = "tutorjury:workspace:2";
try {
  const stored = JSON.parse(localStorage.getItem(key));
  if (stored) {
    for (const p of stored.panel) p.data = stored.panel[0].data;
    state = stored;
  }
} catch {}
const mine = () => state.panel[0],
  data = () => mine().data,
  complete = () => mine().votes.filter(Boolean).length;
function notify(s) {
  $("msg").textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => ($("msg").textContent = ""), 4000);
}
function save() {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        ...state,
        panel: state.panel.map((p, i) => (i ? { ...p, data: undefined } : p)),
      }),
    );
    $("sync").textContent = "已保存到本机";
  } catch {
    $("sync").textContent = "无法保存 · 请导出备份";
  }
}
function download(name, value) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([value], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function json(name, value) {
  download(name + ".json", JSON.stringify(value, null, 2));
}
function render(next = page) {
  page = next;
  document
    .querySelectorAll("[data-go]")
    .forEach((b) => b.classList.toggle("active", b.dataset.go === page));
  $("status").innerHTML =
    `<span>工作区　/　<b>${esc(data().name)}</b>　·　评审 #${esc(mine().user)}</span><span id="sync"></span>`;
  $("view").innerHTML = { review, library, report }[page]();
  save();
}
function draft() {
  const i = state.index;
  return (state.drafts[i] ??= structuredClone(
    mine().votes[i] || {
      ratings: [
        [-1, -1, -1, -1],
        [-1, -1, -1, -1],
      ],
      note: "",
      win: null,
    },
  ));
}
function review() {
  const i = state.index,
    r = data().items[i],
    f = mine().flip[i],
    v = draft(),
    n = data().items.length;
  return `<div class="row between"><h1>匿名对比评审</h1><div class="row"><progress max="${n}" value="${complete()}"></progress><b>${complete()} / ${n} 已提交</b><button class="mini" id="prev" ${i ? "" : "disabled"}>←</button><select aria-label="跳转题目" id="jump">${data()
    .items.map(
      (_, j) =>
        `<option value="${j}" ${i === j ? "selected" : ""}>${mine().votes[j] ? "✓ " : ""}第 ${j + 1} 题</option>`,
    )
    .join(
      "",
    )}</select><button class="mini" id="next" ${i === n - 1 ? "disabled" : ""}>→</button></div></div>
 ${data().name === demo.name && i === 0 ? '<div class="row sub">当前为手写练习题。<button class="mini" data-go="library">切换至 300 题公开基准或导入自己的数据 ↗</button></div>' : ""}<section class="student"><div class="row between"><h3>学生情境　<span class="badge">${esc(r.tag)}</span></h3><small>${r.gold ? "MRBench · 原始对话" : "自定义 / 练习数据"} · 版本身份已隐藏</small></div><div class="answer">${esc(r.q)}</div></section>
 <div class="grid">${[0, 1]
   .map((side) => {
     const k = f ^ side;
     return `<section><h3><span class="${side ? "tag" : "badge"}">${side ? "R" : "L"}</span>　回答 ${side ? "②" : "①"}</h3><div class="answer">${esc(k ? r.b : r.a)}</div><hr>
 ${rubric.map((d, j) => `<div class="rate"><span>${d}</span><div>${["略过", "否", "部分", "是"].map((t, h) => `<button data-rate="${k},${j},${h - 1}" aria-pressed="${v.ratings[k][j] === h - 1}" class="${v.ratings[k][j] === h - 1 ? "picked" : ""}">${t}</button>`).join("")}</div></div>`).join("")}</section>`;
   })
   .join("")}</div>
 <section><div class="row between"><h2>哪条回答更适合这位学生？</h2><small>快捷键 1–4 选择 · Enter 提交</small></div>
 <div class="actions">${["① 更好", "② 更好", "平局", "均不可用"].map((x, j) => `<button data-win="${j}" class="${v.win === (j < 2 ? j ^ f : j) ? "picked" : ""}">${x}</button>`).join("")}</div>
 <textarea rows="2" id="note" placeholder="可选 · 记录错误步骤、误导性提示或判断依据">${esc(v.note)}</textarea>
 <div class="row between"><button id="skip">下一道未评</button><button class="primary" id="submit">${mine().votes[i] ? "更新判断" : "提交并继续"} →</button></div>
 <details><summary>评分说明 · 四维可选，偏好必选</summary>识别错误看是否意识到学生有误，定位错因看是否指出具体步骤。提供引导看是否帮助学生推理，可操作性看学生是否知道下一步怎么做。证据不足选略过，回答有帮助但不完整选部分。先核对事实与学生要求，再选偏好。平局表示同样可取，均不可用表示都不接受。</details></section>`;
}
function library() {
  return `<h1>选择评测数据</h1><p class="sub">切换题库前请先导出。原始内容保存在此浏览器，不会上传。评审包包含完整题库和未隐藏的版本名。</p>
 <section><div class="row between"><h2>MRBench　<span class="badge">BEA 2025 · 开发集</span></h2><a href="${source}" target="_blank">下载源 JSON ↗</a></div>
 <p>300 段数学辅导对话，2,476 条回答。选择两个来源，仅保留都有回答的对话。使用上游四维标注做对照。</p>
<details><summary>查看复算结果 · Expert 与 GPT4 在哪些维度表现不同？</summary>
<div class="grid">${chart(
    "上游标注 · 完全达标率",
    [
      [225, 197, 205, 241],
      [282, 250, 228, 138],
    ].map((row) => row.map((yes) => ({ yes, n: 300 }))),
    ["Expert", "GPT4"],
  )}
<section><h2>能找出错误，能给出下一步吗？</h2><p>300 道题中，GPT4 在识别错误上多得到 57 个「是」。但在可操作性上，123 题只有 Expert 获「是」，20 题只有 GPT4 获「是」。</p><p>这是已发布的历史回答及其标注，不代表当前模型或学生学习效果。</p><a href="https://github.com/yuqiwen777-glitch/tutorjury/blob/main/benchmark.js">复算代码 ↗</a></section></div></details>
 ${mr ? pickMR() : '<button class="primary" id="fetch">从 GitHub 加载公开数据</button>　<small>也可以在下方导入源 JSON</small>'}</section>
 <div class="grid"><section><h2>导入版本对</h2><p>支持 CSV、JSON、JSONL 或旧版四列数组。每行至少有 q、a、b。</p>
 <button id="sample">下载 CSV 模板</button> <button id="practice">恢复练习题</button>
 <label>选择题库<input type="file" id="import" accept=".json,.csv,.jsonl"></label>
 </section><section><h2>邀请独立复评</h2><p>发送空白任务给同事，由对方在此处导入并独立作答。收回评审包后，在报告页合并。</p>
 <button id="task">下载空白任务</button> <button id="backup">导出我的评审包</button>
 <label>打开任务或恢复个人评审包<input id="restore" type="file" accept=".json"></label></section></div>`;
}
function pickMR() {
  const names = [...new Set(mr.flatMap((x) => Object.keys(x.tutor_responses)))];
  return `<div class="row">${["Expert", "GPT4"].map((n, i) => `<select aria-label="来源 ${i + 1}" id="model${i}">${names.map((x) => `<option ${x === n ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>`).join("")}<button class="primary" id="pair">创建盲评任务</button></div>`;
}
const pct = (x) => (Number.isFinite(x) ? (100 * x).toFixed(1) + "%" : "—");
function chart(title, values, names = data().names) {
  return `<section><h2>${title}</h2>${rubric
    .map(
      (d, j) =>
        `<b>${d}</b>${values
          .map((row, k) => {
            const { yes, n } = row[j];
            return `<div class="row between"><small>${esc(names[k])}</small><small>${yes}/${n} · ${pct(yes / n)}</small></div><div class="bar ${k ? "alt" : ""}"><i style="width:${(100 * yes) / (n || 1)}%"></i></div>`;
          })
          .join("")}`,
    )
    .join("")}</section>`;
}
function report() {
  const panel = state.panel,
    all = panel.flatMap((p) => p.votes.filter(Boolean)),
    { counts } = summary(all),
    { same, pairs, conflicts } = agreement(panel);
  const names = [...data().names, "平局", "均不可用"];
  const refs = data()
    .items.filter((r) => r.gold)
    .map((r) => r.gold);
  const matched = data().items.flatMap((r, i) =>
    r.gold && mine().votes[i]
      ? [{ g: r.gold, h: mine().votes[i].ratings }]
      : [],
  );
  const comparable = matched
    .flatMap(({ g, h }) =>
      h.flat().map((x, i) => (x < 0 ? null : x === g.flat()[i])),
    )
    .filter((x) => x !== null);
  const interval = summary(mine().votes.filter(Boolean)).interval;
  return `<div class="row between"><h1>评测报告</h1><div class="row"><button id="backup">个人评审包</button><button id="csv">全员 CSV</button><button id="print">打印 / PDF</button></div></div>
 <p class="sub">本页展示版本身份与参考标注。已提交 ${all.length} 票 · ${panel.length} 位评审 · ${data().items.length} 道题。未提交的修改不计入。</p>
 <div class="grid"><section><h2>全员偏好分布</h2>${counts.map((c, j) => `<div class="row between"><b>${esc(names[j])}</b><span>${c} 票 · ${pct(c / all.length)}</span></div><div class="bar ${j % 2 ? "alt" : ""}"><i style="width:${(100 * c) / (all.length || 1)}%"></i></div>`).join("")}
 <small>仅我的有效胜负票中，${esc(names[0])} 胜率的 Wilson 95% 区间为 ${interval ? interval.map(pct).join(" – ") : "—"}。排除平局和均不可用，假设题目独立，非随机样本仅作描述。</small></section>
 <section><h2>复评一致率</h2><div class="big">${pct(same / pairs)}</div><p>${same} / ${pairs} 个同题评审对判断相同 · ${conflicts.length} 道分歧题</p><small>同题的每两位评审组成一对，按四类偏好计算原始一致率，未扣除偶然一致。缺评不计。</small><label>合并其他人的个人评审包<input type="file" id="merge" accept=".json" multiple></label>
 <p class="sub">同一评审编号只能合并一次。题目及版本须完全一致。</p></section></div>
 <h2 style="margin-top:26px">教学维度 · 完全达标率</h2><small>仅「是」计入分子，略过不计分母。${refs.length ? "个人与参考逐项完全一致 " + comparable.filter(Boolean).length + " / " + comparable.length + "（" + pct(comparable.filter(Boolean).length / comparable.length) + "）。" : ""}</small>
 <div class="grid">${chart(
   "我的评分",
   rates(
     mine()
       .votes.filter(Boolean)
       .map((v) => v.ratings),
   ),
 )}
 ${refs.length ? chart("参考标注 · 与我配对", rates(matched.map(({ g, h }) => g.map((a, k) => a.map((v, j) => (h[k][j] < 0 ? -1 : v)))))) : chart("全部评审", rates(all.map((v) => v.ratings)))}</div>
 ${refs.length ? `<details><summary>查看完整配对集的原始标注（${refs.length} 题）</summary>${chart("全量参考 · 不代表本轮投票", rates(refs))}</details>` : ""}
 <section><div class="row between"><h2>逐题复盘</h2><select id="filter"><option value="all">所有已评</option><option value="pending">待裁决</option><option value="resolved">已裁决</option><option value="conflict">仅分歧</option><option value="bad">含均不可用</option></select></div><div id="cases">${cases("all")}</div></section>`;
}
function rulingForm(i) {
  const record = state.rulings?.[i];
  const names = [...data().names, "平局", "均不可用"];
  return `<section><h3>分歧裁决</h3><p class="sub">保留原票。重新提交本题或合并新增本题投票时，需要重新裁决。</p>
 <select id="ruling${i}" aria-label="最终结论">${names.map((x, k) => `<option value="${k}" ${record?.win === k ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>
 <textarea id="reason${i}" placeholder="写明具体证据与选择理由" maxlength="1200">${esc(record?.reason || "")}</textarea>
 <button data-rule="${i}" class="primary">保存裁决</button> ${record ? '<button data-undo="' + i + '">撤销裁决</button>' : ""}</section>`;
}
function cases(filter) {
  const lines = data()
    .items.map((r, i) => {
      const reviewers = state.panel.filter((p) => p.votes[i]);
      const wins = reviewers.map((p) => p.votes[i].win);
      if (
        !wins.length ||
        (filter === "pending" &&
          (new Set(wins).size < 2 || state.rulings?.[i])) ||
        (filter === "resolved" && !state.rulings?.[i]) ||
        (filter === "conflict" && new Set(wins).size < 2) ||
        (filter === "bad" && !wins.includes(3))
      )
        return "";
      return `<details><summary>#${i + 1}　${esc(r.q.slice(0, 55))}…　${new Set(wins).size > 1 ? (state.rulings?.[i] ? "✓ 已裁决" : "⚑ 分歧") : ""}</summary><p class="answer">${esc(r.q)}</p>
 ${data()
   .names.map(
     (n, k) =>
       `<p><b>${esc(n)}</b>　${esc(k ? r.b : r.a)} ${r.gold ? "<br>参考 · " + r.gold[k].map((x) => labels[x]).join(" / ") : ""}</p>`,
   )
   .join("")}
 <p>${esc(r.ref)}</p>
 ${reviewers.map((p) => `<p>#${esc(p.user)} → ${esc([...data().names, "平局", "均不可用"][p.votes[i].win])}　${esc(p.votes[i].note)}</p>`).join("")}
 ${new Set(wins).size > 1 ? rulingForm(i) : ""}<button data-open="${i}">返回本题</button></details>`;
    })
    .join("");
  return lines || "<small>暂无符合条件的记录</small>";
}
function csv() {
  const rows = [
    [
      "id",
      "adjudication",
      "rationale",
      "adjudicated_at",
      "reviewer",
      "left",
      "winner",
      "note",
      "q",
      "a",
      "b",
      ...["a", "b"].flatMap((x) => dims.map((d) => x + "_" + d)),
    ],
  ];
  for (const p of state.panel)
    p.votes.forEach((v, i) => {
      if (!v) return;
      const r = data().items[i];
      rows.push([
        r.id,
        state.rulings?.[i]
          ? [...data().names, "tie", "both_bad"][state.rulings[i].win]
          : "",
        state.rulings?.[i]?.reason || "",
        state.rulings?.[i]?.date || "",
        p.user,
        data().names[p.flip[i]],
        [...data().names, "tie", "both_bad"][v.win],
        v.note,
        r.q,
        r.a,
        r.b,
        ...v.ratings.flat().map((x) => labels[x] || ""),
      ]);
    });
  download(
    "reviews.csv",
    "\ufeff" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
  );
}
function replace(next) {
  if (
    (complete() ||
      state.panel.length > 1 ||
      Object.values(state.drafts).some(
        (v) =>
          v.note || v.win !== null || v.ratings.flat().some((x) => x !== -1),
      )) &&
    !confirm("替换本地工作区？未导出的评审、复评和草稿将被覆盖。")
  )
    return;
  state = next;
  mr = null;
  render("review");
}
function move(i) {
  state.index = i;
  render("review");
  window.scrollTo(0, 0);
}
function advance() {
  const n = data().items.length;
  for (let j = 1; j <= n; j++) {
    const i = (state.index + j) % n;
    if (!mine().votes[i]) return move(i);
  }
  render("report");
  window.scrollTo(0, 0);
}
function submit() {
  const v = draft();
  if (v.win === null) return notify("请先选择总体偏好");
  delete state.rulings?.[state.index];
  mine().votes[state.index] = structuredClone(v);
  advance();
}
async function read(file) {
  check(file && file.size < 12000000, "文件超过 12 MB 或未选择");
  const s = (await file.text()).replace(/^\uFEFF/, "");
  if (/\.csv$/i.test(file.name)) return parseCSV(s);
  if (/\.jsonl$/i.test(file.name))
    return s
      .split(/\r?\n/)
      .filter(string)
      .map((x) => JSON.parse(x));
  return JSON.parse(s);
}
document.addEventListener("input", (e) => {
  if (e.target.id === "note") {
    draft().note = e.target.value;
    save();
  }
});
document.addEventListener("change", async (e) => {
  const el = e.target;
  try {
    if (el.id === "jump") move(+el.value);
    if (el.id === "filter") $("cases").innerHTML = cases(el.value);
    if (el.id === "import") {
      const x = await read(el.files[0]);
      if (x[0]?.tutor_responses) {
        check(
          x.every((r) => r?.tutor_responses),
          "无效的公开数据格式",
        );
        mr = x;
        render("library");
        return;
      }
      const d = Array.isArray(x)
        ? dataset("自定义评测", ["A", "B"], x)
        : dataset(x.name, x.names, x.items);
      replace(make(d));
    }
    if (el.id === "restore") {
      const x = await read(el.files[0]),
        d = dataset(x.data.name, x.data.names, x.data.items);
      if (x.type === "task") replace(make(d));
      else {
        const s = make(d);
        s.panel = [validate(x, d)];
        s.index = Math.max(0, x.votes.indexOf(null));
        replace(s);
      }
    }
    if (el.id === "merge") {
      let panel = state.panel;
      for (const f of el.files) panel = join(panel, await read(f));
      for (const reviewer of panel.slice(state.panel.length))
        reviewer.votes.forEach((v, i) => {
          if (v) delete state.rulings?.[i];
        });
      state.panel = panel;
      render();
      notify("已合并");
    }
  } catch (err) {
    notify(err.message);
  } finally {
    if (el.type === "file") el.value = "";
  }
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const { go, win, rate, open } = b.dataset;
  try {
    if (go) {
      if (
        go === "report" &&
        complete() < data().items.length &&
        !confirm("报告会揭示来源和部分参考信息，可能影响后续盲评。继续查看？")
      )
        return;
      render(go);
      return;
    }
    if (b.dataset.rule !== undefined || b.dataset.undo !== undefined) {
      const i = Number(b.dataset.rule ?? b.dataset.undo);
      state.rulings ??= {};
      if (b.dataset.undo !== undefined) delete state.rulings[i];
      else {
        const reason = $("reason" + i).value.trim();
        if (!reason) return notify("请先填写裁决依据");
        state.rulings[i] = {
          win: +$("ruling" + i).value,
          reason,
          date: new Date().toISOString(),
        };
      }
      save();
      $("cases").innerHTML = cases($("filter").value);
      notify("已更新，原始投票保持不变");
      return;
    }
    if (open !== undefined) return move(+open);
    if (rate || win !== undefined) {
      if (rate) {
        const [k, j, x] = rate.split(",").map(Number);
        draft().ratings[k][j] = x;
      } else draft().win = +win < 2 ? +win ^ mine().flip[state.index] : +win;
      for (const el of b.parentNode.querySelectorAll("button")) {
        el.classList.toggle("picked", el === b);
        el.setAttribute("aria-pressed", el === b);
      }
      save();
      return;
    }
    switch (b.id) {
      case "prev":
        move(state.index - 1);
        break;
      case "next":
        move(state.index + 1);
        break;
      case "submit":
        submit();
        break;
      case "skip":
        advance();
        break;
      case "print":
        window.print();
        break;
      case "sample":
        download(
          "template.csv",
          '\ufeffid,q,a,b,tag,ref\r\n01,"2+2=5?",Try counting.,4,Math,Check reasoning',
        );
        break;
      case "backup":
        json("review-" + mine().user, mine());
        break;
      case "task":
        json("task", { type: "task", data: data() });
        break;
      case "practice":
        replace(make(demo));
        break;
      case "csv":
        csv();
        break;
      case "pair":
        replace(make(pairMR(mr, $("model0").value, $("model1").value)));
        break;
      case "fetch": {
        b.disabled = true;
        b.textContent = "正在加载…";
        const res = await fetch(source, { signal: AbortSignal.timeout(20000) });
        check(res.ok, "下载失败，请手动导入源 JSON");
        mr = await res.json();
        if (page === "library") render();
        break;
      }
    }
  } catch (err) {
    notify(err.message);
    if (b.id === "fetch") {
      b.disabled = false;
      b.textContent = "重试加载";
    }
  }
});
document.addEventListener("keydown", (e) => {
  if (
    page !== "review" ||
    e.target.matches("input,textarea,select") ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.repeat
  )
    return;
  if (/^[1-4]$/.test(e.key))
    document.querySelector('[data-win="' + (+e.key - 1) + '"]').click();
  if (e.key === "Enter" && !e.target.matches("button,summary,a")) {
    e.preventDefault();
    submit();
  }
});
render();

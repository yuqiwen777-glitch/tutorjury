# TutorJury · AI 教学评测工作台

**[Open the workbench / 在线试用](https://yuqiwen777-glitch.github.io/tutorjury/)** · [复算结果](results.json) · [分析代码](benchmark.js) · [浏览器测试](browser.test.cjs)

Blind pairwise review for tutoring systems. Compare two prompt versions on matched conversations, collect independent offline judgments and inspect disagreements against published rubric labels. Runs in the browser without API keys.

## 一个能复算的问题

**更擅长发现错误的回答，也更容易让学生知道下一步做什么吗？**

在 [MRBench 的 BEA 2025 开发集](https://github.com/kaushal0494/UnifyingAITutorEvaluation/tree/12c258f397d6df5892c773349499f5c36b7f567c/BEA_Shared_Task_2025_Datasets) 中，Expert 和 GPT4 在相同的 300 段数学对话中各有一条回答。统计各项被原数据标为 Yes 的比例，最后两列表示同题中只有一方获 Yes 的题数。

| 维度 | Expert | GPT4 | 仅 Expert | 仅 GPT4 |
| --- | ---: | ---: | ---: | ---: |
| 识别错误 | 225 / 300 (75.0%) | 282 / 300 (94.0%) | 9 | 66 |
| 定位错因 | 197 / 300 (65.7%) | 250 / 300 (83.3%) | 19 | 72 |
| 提供引导 | 205 / 300 (68.3%) | 228 / 300 (76.0%) | 47 | 70 |
| 可操作性 | 241 / 300 (80.3%) | 138 / 300 (46.0%) | 123 | 20 |

在这个切片上，两项排序相反。若产品目标是让学生能继续独立作答，值得优先复核那 123 道仅 Expert 达标的题。统计单位是历史回复，不能推断当前产品能力、学生成绩增益或因果关系。此表复算上游标注，未调用模型，也没有将偏好票伪装成参考答案。

**体验路径**　数据集 → 从 GitHub 加载公开数据 → Expert / GPT4 → 创建盲评任务 → 评一题 → 分析报告 → 完整配对集。离线可手动导入同一份 JSON。首次打开提供 8 道原创练习，方便熟悉界面。

## 用自己的版本做一次迭代验收

1. 固定一组脱敏的学生问题，在相同条件下分别运行旧版与新版。保存提示词版本、采样参数及模型版本，避免混淆变量。提供 UTF-8 CSV、JSON 数组或 JSONL，每条至少包含 q、a、b。可选字符串 id、tag、ref。ref 在复盘时显示。旧版四列数组仍可导入。
2. 在「数据集」导入并下载空白任务。两位评审分别导入任务，各自完成后导出个人评审包。不要直接复制带身份编号的个人包派发。
3. 负责人在同一任务的「分析报告」合并个人包。先查看均不可用与分歧题，再看各维度。对误导、直接泄题等问题记录具体证据，将失败案例纳入下轮回归集。
4. 导出全员 CSV 供表格分析，或打印报告。报告按已提交票计算。切换工作区前备份各自的评审包，草稿仅保存在浏览器。

```json
[{"id":"m01","q":"我把 3(x+2) 写成了 3x+2。","a":"先展开括号。","b":"3 乘到了 x，也乘到 2 了吗？","tag":"代数","ref":"检查分配律"}]
```

两次推理的文件顺序不同也可以配对。每个 JSONL 文件每行形如 `{"id":"m01","q":"…","response":"…"}`。脚本按字符串 ID 连接，遇到重复、漏题、空回答或题干不一致会报错。生成的 JSON 可直接导入。

```sh
node pair.js baseline.jsonl candidate.jsonl v1 v2 > task.json
```

## 评测约定

- 对每位评审随机、近似等量地交换左右位置。顺序随个人包保存。界面隐藏来源，内容风格、源文件或提前打开报告可能泄露身份。
- 四维分别选择 No、To some extent、Yes 或略过。完全达标率只计 Yes，略过排除。对照标注按同题、同来源、同维度精确匹配。多项来自同一题，不能视为独立样本。
- 偏好包含两方、平局、均不可用。仅个人明确分出胜负的题计入 Wilson 95% 区间。总体分布按票汇总，重复评审的题权重更高。复评一致率按同题所有评审对计，非机会校正，无法证明教学有效性。
- 评审包以编号去重并检查题库内容，未验证身份。没有在线同步、权限管理或评审防作弊机制。适合可信小团队。单任务最多 1000 题，文件小于 12 MB，本地保存受浏览器配额限制。仅使用可授权的脱敏内容，任务和导出包包含原文。
- 静态页面无第三方分析脚本。仅主动加载公开数据时请求上游文件。真实学生材料请放在独立、可信的本地源上，避免共享浏览器配置。

## Reproduce · Node 20+

```sh
node --test test.js
node benchmark.js
# Or use a local copy and any two source labels
node benchmark.js mrbench_v3_devset.json Expert GPT4
# Serve the static UI
python -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080. For an optional end-to-end smoke test, install playwright-core with npm and run `node browser.test.cjs` with Microsoft Edge installed. Set MR_FILE to a local dev-set path for offline testing. The default test serves local assets via intercepted requests. SITE selects a deployed URL.

[Core logic](core.js) · [Interface](app.js) · [Unit tests](test.js) · [Paired-run importer](pair.js)

## Sources & scope

Inspired by [LangSmith pairwise evaluation](https://docs.langchain.com/langsmith/evaluation-types) and the [NAACL 2025 pedagogical taxonomy](https://aclanthology.org/2025.naacl-long.57/). This project uses four fields from the **BEA 2025 development file**, separate from the original paper’s eight-dimensional experiment. Source labels are preserved as published. See [results.json](results.json) for the pinned source and checksum. Upstream data remains subject to its own terms and is not bundled. Built with AI coding assistance.
 
## 分歧裁决

合并独立评审包后，在分析报告选择「待裁决」，展开题目并记录最终选择和证据。裁决与原票分开保存，不改变偏好统计。全员 CSV 的 adjudication、rationale、adjudicated_at 按题重复，汇总时按 ID 去重。个人包不含裁决，请另存 CSV。该题有新投票或重新提交后，需要重新裁决。
